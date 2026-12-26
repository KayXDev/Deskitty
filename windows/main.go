//go:build windows

// Deskitty para Windows: una ventana transparente sobre el escritorio con el gato dentro.
package main

import (
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"syscall"
	"time"
	"unsafe"

	"github.com/KayXDev/deskitty/web"
)

type gatito struct {
	ajustes
	carpeta, antes, vecinas   string
	ventana, instancia, icono uintptr
	panel                     uintptr
	panelNav                  *navegador
	entorno                   entorno
	nav                       navegador
	cargado, enMenu           bool
	oculto, apagada           bool
	escondido                 bool // lo has ocultado tú, desde el menú o la ventana
	barraNueva                uint32
	zona                      rect
	repaso, repasoLento       time.Time
	arranque                  time.Time
	prueba, examinando        bool
}

func main() {
	runtime.LockOSThread()
	g := &gatito{arranque: time.Now()}
	reabre := false
	for _, a := range os.Args[1:] {
		g.prueba = g.prueba || a == "--autoprueba"
		reabre = reabre || a == "--reabre"
	}
	if !unica(reabre) {
		return
	}
	llama(user32, "SetProcessDpiAwarenessContext", ^uintptr(3)) // por monitor, v2
	llama(ole32, "CoInitializeEx", 0, 2)
	iniciaManejadores()

	g.carpeta = filepath.Join(os.Getenv("LOCALAPPDATA"), "Deskitty")
	_ = os.MkdirAll(g.carpeta, 0o755)
	g.ajustes = leeAjustes(g.carpeta)
	// el gato siempre está a la vista: que el navegador no lo pare por creerlo tapado
	_ = os.Setenv("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--disable-features=CalculateNativeWinOcclusion --autoplay-policy=no-user-gesture-required")

	g.creaVentana()
	go vigilaRaton(g.ventana)
	g.ponIcono(0)
	g.nav.respuesta, g.nav.mensaje, g.nav.transparente = g.responde, g.delPanel, true
	g.entorno.fallo, g.entorno.caido = g.fallo, g.reabre
	g.entorno.arrancar(g.carpeta, func() { g.nav.abrir(&g.entorno, g.ventana, web.Pagina("gato"), g.listo) })
	if g.prueba {
		time.AfterFunc(60*time.Second, func() { g.resultado("FALLO: el gato no ha cargado a tiempo", 1) })
	}

	var m mensaje
	for {
		if int32(llama(user32, "GetMessageW", uintptr(unsafe.Pointer(&m)), 0, 0, 0)) <= 0 {
			return
		}
		llama(user32, "TranslateMessage", uintptr(unsafe.Pointer(&m)))
		llama(user32, "DispatchMessageW", uintptr(unsafe.Pointer(&m)))
	}
}

// unica deja una sola copia abierta. Al reabrirse tras un fallo, espera a que se cierre la anterior.
func unica(reabre bool) bool {
	crear := kernel32.NewProc("CreateMutexW")
	for i := 0; i < 15; i++ {
		h, _, err := crear.Call(0, 0, ptr(texto("DeskittyUnica")))
		if err != syscall.ERROR_ALREADY_EXISTS {
			return true
		}
		_ = syscall.CloseHandle(syscall.Handle(h))
		// si ya está abierto, abrirlo otra vez muestra su ventana
		if otra := llama(user32, "FindWindowW", ptr(texto("Deskitty")), 0); otra != 0 && !reabre {
			llama(user32, "AllowSetForegroundWindow", ^uintptr(0))
			llama(user32, "PostMessageW", otra, wmAbrir, 0, 0)
			return false
		}
		time.Sleep(200 * time.Millisecond)
	}
	return false
}

func (g *gatito) creaVentana() {
	g.instancia = llama(kernel32, "GetModuleHandleW", 0)
	g.icono = llama(user32, "LoadImageW", g.instancia, iconoApp, 1, 0, 0, 0x40)
	g.barraNueva = uint32(llama(user32, "RegisterWindowMessageW", ptr(texto("TaskbarCreated"))))
	flecha := llama(user32, "LoadCursorW", 0, 32512)
	for _, c := range []claseVentana{
		{Proc: syscall.NewCallback(g.proc), Nombre: texto("Deskitty")},
		{Proc: syscall.NewCallback(g.procPanel), Nombre: texto("DeskittyPanel"), Fondo: 6},
	} {
		c.Tam, c.Instancia, c.Cursor, c.Icono = uint32(unsafe.Sizeof(c)), g.instancia, flecha, g.icono
		llama(user32, "RegisterClassExW", uintptr(unsafe.Pointer(&c)))
	}
	g.zona = g.zonaUtil()
	z := g.zona
	g.ventana = llama(user32, "CreateWindowExW", wsExTopmost|wsExToolWindow|wsExNoActivate, ptr(texto("Deskitty")), ptr(texto("Deskitty")),
		wsPopup, uintptr(z.Izq), uintptr(z.Arr), uintptr(z.Der-z.Izq), uintptr(z.Aba-z.Arr), 0, 0, g.instancia, 0)
	if g.ventana == 0 {
		g.fallo("window")
	}
	// transparencia punto a punto: una región vacía hace que Windows respete la transparencia de la página
	nada := llama(gdi32, "CreateRectRgn", 0, 0, ^uintptr(0), ^uintptr(0))
	d := desenfoque{Marcas: 3, Activo: 1, Region: nada}
	llama(dwmapi, "DwmEnableBlurBehindWindow", g.ventana, uintptr(unsafe.Pointer(&d)))
	llama(gdi32, "DeleteObject", nada)
	llama(user32, "ShowWindow", g.ventana, swShowNoActivat)
	// y los clics pasan siempre a lo que haya debajo
	estilo := ^uintptr(19) // GWL_EXSTYLE, -20
	llama(user32, "SetWindowLongPtrW", g.ventana, estilo, llama(user32, "GetWindowLongPtrW", g.ventana, estilo)|wsExLayered|wsExTransparent)
	llama(user32, "SetLayeredWindowAttributes", g.ventana, 0, 0, 0)
	// aviso de pantalla encendida o apagada
	llama(user32, "RegisterPowerSettingNotification", g.ventana, uintptr(unsafe.Pointer(&guidPantalla)), 0)
	// y de ahorro de batería activado o desactivado
	llama(user32, "RegisterPowerSettingNotification", g.ventana, uintptr(unsafe.Pointer(&guidAhorro)), 0)
}

var (
	guidPantalla = guid{0x6fe69556, 0x704a, 0x47a0, [8]byte{0x8f, 0x24, 0xc2, 0x8d, 0x93, 0x6f, 0xda, 0x47}} // GUID_CONSOLE_DISPLAY_STATE
	guidAhorro   = guid{0xe00958c0, 0xc213, 0x4ace, [8]byte{0xac, 0x77, 0xfe, 0xcc, 0xed, 0x2e, 0xee, 0xa5}} // GUID_POWER_SAVING_STATUS
)

// zonaUtil es la pantalla del gato sin la barra de tareas. Se deja un punto libre arriba
// para que Windows no la confunda con un programa a pantalla completa.
func (g *gatito) zonaUtil() rect {
	r := g.monitor().util
	r.Arr++
	return r
}

// colocaVentana pone la ventana del gato sobre su pantalla, si ha cambiado.
func (g *gatito) colocaVentana() {
	if z := g.zonaUtil(); z != g.zona {
		g.zona = z
		llama(user32, "SetWindowPos", g.ventana, ^uintptr(0), uintptr(z.Izq), uintptr(z.Arr), uintptr(z.Der-z.Izq), uintptr(z.Aba-z.Arr), swpNoActivate)
		g.nav.ajustar()
	}
}

// irA lleva al gato a otra pantalla; entra andando en el sentido de lado (1 hacia la derecha).
func (g *gatito) irA(m monitor, lado int) {
	g.Pantalla = m.nombre
	g.ajustes.guarda(g.carpeta)
	g.colocaVentana()
	g.antes, g.repaso, g.vecinas = "", time.Time{}, ""
	g.nav.js(fmt.Sprintf("llega(%d)", lado))
}

func (g *gatito) escala() float64 {
	if d := llama(user32, "GetDpiForWindow", g.ventana); d > 0 {
		return float64(d) / 96
	}
	return 1
}

// ratonEnGato da la posición del ratón en puntos de la página, con el suelo en 0.
func (g *gatito) ratonEnGato() (float64, float64) {
	p, e := cursor(), g.escala()
	return float64(p.X-g.zona.Izq) / e, float64(g.zona.Aba-p.Y) / e
}

func (g *gatito) programa(ms int) { llama(user32, "SetTimer", g.ventana, 1, uintptr(ms), 0) }

func (g *gatito) proc(h uintptr, tipo uint32, w, l uintptr) uintptr {
	switch tipo {
	case wmTimer:
		g.paso()
		return 0
	case wmEraseBkgnd:
		return 1
	case wmIcono:
		if l&0xffff == wmLButtonUp {
			g.abreVentana()
		} else if l&0xffff == wmRButtonUp {
			g.menu()
		}
		return 0
	case wmMenu:
		g.menu()
		return 0
	case wmAbrir:
		g.abreVentana()
		return 0
	case wmCerrar:
		llama(user32, "DestroyWindow", g.ventana)
		return 0
	case wmPowerBroadcast:
		if w == 0x8013 && l != 0 { // cambio de un ajuste de energía
			datos := *(**[6]uint32)(unsafe.Pointer(&l)) // GUID, tamaño y el dato
			switch datos[0] {
			case guidPantalla.A:
				g.apagada = datos[5]&0xff == 0
			case guidAhorro.A:
				if g.cargado {
					g.aplica(0)
				}
			}
		}
		return 1
	case wmDestroy:
		g.ponIcono(2)
		llama(user32, "PostQuitMessage", 0)
		return 0
	}
	if tipo == g.barraNueva && tipo != 0 {
		g.ponIcono(0) // el Explorador se ha reiniciado
	}
	return llama(user32, "DefWindowProcW", h, uintptr(tipo), w, l)
}

func (g *gatito) ponIcono(orden uintptr) {
	a := avisoIcono{Ventana: g.ventana, ID: 1, Marcas: 1 | 2 | 4, Mensaje: wmIcono}
	a.Tam = uint32(unsafe.Sizeof(a))
	tam := llama(user32, "GetSystemMetrics", 49)
	a.Icono = llama(user32, "LoadImageW", g.instancia, iconoApp, 1, tam, tam, 0)
	if a.Icono == 0 {
		a.Icono = g.icono
	}
	copy(a.Texto[:], syscall.StringToUTF16("Deskitty"))
	llama(shell32, "Shell_NotifyIconW", orden, uintptr(unsafe.Pointer(&a)))
}

func (g *gatito) listo() {
	if g.cargado {
		return
	}
	g.cargado = true
	g.aplica(1)
	g.programa(100)
	if !g.Visto && !g.prueba {
		g.Visto = true
		g.ajustes.guarda(g.carpeta)
		g.abreVentana()
	}
}

// aplica manda todos los ajustes al gato. saluda: 0 nadie, 1 el primer gato, 2 el segundo.
func (g *gatito) aplica(saluda int) {
	g.nav.js(fmt.Sprintf("configura(Object.assign(%s,{idioma:'%s',saluda:%d,ahorro:%t}))", g.json(), idioma(), saluda, g.Ahorro || ahorroWindows()))
	g.antes, g.repaso, g.vecinas, g.repasoLento = "", time.Time{}, "", time.Time{}
	g.enviaEstado()
}

func (g *gatito) json() string {
	b, _ := json.Marshal(g.ajustes)
	return string(b)
}

func idioma() string {
	if espanol {
		return "es"
	}
	return "en"
}

func ahorroWindows() bool {
	var e [12]byte // SYSTEM_POWER_STATUS
	return llama(kernel32, "GetSystemPowerStatus", uintptr(unsafe.Pointer(&e))) != 0 && e[3] == 1
}

// paso pregunta al gato qué necesita; él dice cuándo volver a preguntar.
func (g *gatito) paso() {
	g.programa(1000) // por si no llega respuesta
	if time.Since(g.repasoLento) > 1500*time.Millisecond {
		g.repasoLento = time.Now()
		g.colocaVentana() // pantallas conectadas o desconectadas, barra de tareas movida
		_, i := g.vecina(-1)
		_, d := g.vecina(1)
		if v := fmt.Sprintf("vecinas(%t,%t)", i, d); v != g.vecinas {
			g.vecinas = v
			g.nav.js(v)
		}
		tapado := g.apagada || pantallaCompleta()
		g.esconde(!g.prueba && (tapado || g.escondido))
		if g.escondido && !tapado && g.cargado {
			g.nav.pregunta("toca()") // ¿tiene algún recordatorio que darte?
		}
	}
	if g.oculto {
		return
	}
	if g.prueba && !g.examinando && time.Since(g.arranque) > 12*time.Second {
		g.examinando = true
		g.nav.pregunta("autoprueba()")
		return
	}
	x, y := g.ratonEnGato()
	g.nav.pregunta(fmt.Sprintf("raton(%.1f,%.1f,%t,%.1f)", x, y, botonIzquierdo(), sinTocar()))
}

// responde recibe captura*10000 + sobre una ventana*1000 + milisegundos (ver web/principal.js).
func (g *gatito) responde(r string) {
	if strings.Contains(r, "cuadros") {
		codigo := 1
		if strings.Contains(r, `\"ok\":true`) {
			codigo = 0
		}
		g.resultado("AUTOPRUEBA "+r, codigo)
		return
	}
	n, err := strconv.ParseFloat(r, 64)
	if err == nil && g.escondido && n == 1 { // respuesta de toca(); las de raton() empiezan en 16
		g.muestra(true)
	}
	if err != nil || g.oculto {
		return
	}
	v := int(n)
	ms := v % 1000
	captura.Store(v >= 10000)
	ganchoRaton(ms <= 33 && !g.prueba)
	cada := 1500 * time.Millisecond
	if v%10000 >= 1000 {
		cada = 250 * time.Millisecond
	}
	if g.Ventanas && time.Since(g.repaso) >= cada {
		g.repaso = time.Now()
		if t := g.listaVentanas(); t != g.antes {
			g.antes = t
			g.nav.js("ventanas([" + t + "])")
		}
	}
	g.programa(max(16, ms))
}

// esconde quita el gato con la pantalla apagada o un programa a pantalla completa, y así no gasta nada.
func (g *gatito) esconde(si bool) {
	if si == g.oculto {
		return
	}
	g.oculto = si
	g.nav.visible(!si)
	if si {
		ganchoRaton(false)
		llama(user32, "ShowWindow", g.ventana, swHide)
	} else {
		llama(user32, "ShowWindow", g.ventana, swShowNoActivat)
	}
}

// muestra u oculta el gato a petición tuya.
func (g *gatito) muestra(si bool) {
	if g.escondido != si {
		return
	}
	g.escondido = !si
	g.repasoLento = time.Time{}
	g.programa(16)
	g.enviaEstado()
}

// sinTocar da los segundos desde la última vez que usaste el teclado o el ratón. Nunca qué has pulsado.
func sinTocar() float64 {
	u := struct{ Tam, Hora uint32 }{Tam: 8} // LASTINPUTINFO
	if llama(user32, "GetLastInputInfo", uintptr(unsafe.Pointer(&u))) == 0 {
		return 0
	}
	return float64(uint32(llama(kernel32, "GetTickCount"))-u.Hora) / 1000
}

func pantallaCompleta() bool {
	var e uint32
	if int32(llama(shell32, "SHQueryUserNotificationState", uintptr(unsafe.Pointer(&e)))) < 0 {
		return false
	}
	return e >= 1 && e <= 4 // bloqueado, a pantalla completa, juego o presentación
}

var (
	listando  *[]uintptr
	alListar  = syscall.NewCallback(func(h, _ uintptr) uintptr { *listando = append(*listando, h); return 1 })
	ignoradas = map[string]bool{"Progman": true, "WorkerW": true, "Shell_TrayWnd": true, "Shell_SecondaryTrayWnd": true, "Windows.UI.Core.CoreWindow": true}
)

// listaVentanas da la posición y el tamaño de las ventanas abiertas, de delante a atrás. Nunca su contenido.
func (g *gatito) listaVentanas() string {
	var todas []uintptr
	listando = &todas
	llama(user32, "EnumWindows", alListar, 0)
	e := g.escala()
	var partes []string
	for _, h := range todas {
		if h == g.ventana || llama(user32, "IsWindowVisible", h) == 0 || llama(user32, "IsIconic", h) != 0 {
			continue
		}
		estilo := llama(user32, "GetWindowLongPtrW", h, ^uintptr(19))
		if estilo&(wsExToolWindow|wsExTransparent) != 0 || llama(user32, "GetWindowTextLengthW", h) == 0 {
			continue
		}
		var tapada uint32 // ventanas de otros escritorios o apps en pausa
		llama(dwmapi, "DwmGetWindowAttribute", h, 14, uintptr(unsafe.Pointer(&tapada)), 4)
		var clase [64]uint16
		llama(user32, "GetClassNameW", h, uintptr(unsafe.Pointer(&clase[0])), 64)
		if tapada != 0 || ignoradas[syscall.UTF16ToString(clase[:])] {
			continue
		}
		var r rect // sin la sombra invisible que Windows añade alrededor
		if int32(llama(dwmapi, "DwmGetWindowAttribute", h, 9, uintptr(unsafe.Pointer(&r)), 16)) < 0 || r.Der <= r.Izq {
			llama(user32, "GetWindowRect", h, uintptr(unsafe.Pointer(&r)))
		}
		an, al := float64(r.Der-r.Izq)/e, float64(r.Aba-r.Arr)/e
		if an <= 200 || al <= 80 {
			continue
		}
		partes = append(partes, fmt.Sprintf("[%d,%.0f,%.0f,%.0f,%.0f]", uint32(h), float64(r.Izq-g.zona.Izq)/e, float64(g.zona.Aba-r.Arr)/e, an, al))
	}
	return strings.Join(partes, ",")
}

func (g *gatito) fallo(por string) {
	if g.prueba {
		g.resultado("FALLO: "+por, 1)
	}
	enlace := "\nhttps://developer.microsoft.com/microsoft-edge/webview2\n\n"
	aviso("Deskitty", T("Deskitty necesita Microsoft Edge WebView2, que Windows 11 ya trae.\n\nDescárgalo gratis en:"+enlace+"Detalle: ",
		"Deskitty needs Microsoft Edge WebView2, which comes with Windows 11.\n\nGet it for free at:"+enlace+"Details: ")+por)
	os.Exit(1)
}

// reabre vuelve a empezar si el navegador interno se cae, salvo que acabe de arrancar.
func (g *gatito) reabre() {
	if time.Since(g.arranque) > 30*time.Second {
		if exe, err := os.Executable(); err == nil {
			_ = exec.Command(exe, "--reabre").Start()
		}
	}
	g.ponIcono(2)
	os.Exit(1)
}

// resultado de --autoprueba: queda en autoprueba.txt, en la carpeta actual.
func (g *gatito) resultado(t string, codigo int) {
	_ = os.WriteFile("autoprueba.txt", []byte(t+"\n"), 0o644)
	os.Exit(codigo)
}
