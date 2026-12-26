//go:build windows

package main

import (
	"encoding/json"
	"fmt"
	"strings"
	"unsafe"

	"github.com/KayXDev/deskitty/web"
)

// La ventana de Deskitty. El diseño está en web/panel.html; aquí se abre y se atienden sus mensajes.

const estiloPanel = 0x00CA0000 // título, menú del sistema y minimizar

func (g *gatito) abreVentana() {
	if g.panel != 0 {
		llama(user32, "ShowWindow", g.panel, 9) // por si está minimizada
		g.alFrente(g.panel)
		return
	}
	if g.entorno.com == nil {
		return
	}
	d := llama(user32, "GetDpiForSystem")
	if d == 0 {
		d = 96
	}
	r := rect{Der: int32(680 * d / 96), Aba: int32(480 * d / 96)}
	if llama(user32, "AdjustWindowRectExForDpi", uintptr(unsafe.Pointer(&r)), estiloPanel, 0, 0, d) == 0 {
		llama(user32, "AdjustWindowRectEx", uintptr(unsafe.Pointer(&r)), estiloPanel, 0, 0)
	}
	an, al := r.Der-r.Izq, r.Aba-r.Arr
	z := g.zona
	g.panel = llama(user32, "CreateWindowExW", 0, ptr(texto("DeskittyPanel")), ptr(texto("Deskitty")), estiloPanel,
		uintptr(z.Izq+(z.Der-z.Izq-an)/2), uintptr(max(z.Arr, z.Arr+(z.Aba-z.Arr-al)/2)), uintptr(an), uintptr(al), 0, 0, g.instancia, 0)
	if g.panel == 0 {
		return
	}
	g.pintaTitulo()
	g.panelNav = &navegador{mensaje: g.delPanel}
	g.panelNav.abrir(&g.entorno, g.panel, web.Pagina("panel"), func() {})
	llama(user32, "ShowWindow", g.panel, 1)
	g.alFrente(g.panel)
}

// pintaTitulo pone la barra de título del color de la ventana. El color solo se aplica en Windows 11.
func (g *gatito) pintaTitulo() {
	for _, v := range [][2]uint32{{20, 1}, {35, 0x2b171d}, {36, 0xfbf1f6}} { // modo oscuro, fondo y letra (azul, verde, rojo)
		llama(dwmapi, "DwmSetWindowAttribute", g.panel, uintptr(v[0]), uintptr(unsafe.Pointer(&v[1])), 4)
	}
}

func (g *gatito) procPanel(h uintptr, tipo uint32, w, l uintptr) uintptr {
	switch tipo {
	case wmSize:
		if g.panelNav != nil {
			g.panelNav.ajustar()
			g.panelNav.visible(w != 1) // minimizada no dibuja
		}
		return 0
	case wmDpi:
		r := *(**rect)(unsafe.Pointer(&l))
		llama(user32, "SetWindowPos", h, 0, uintptr(r.Izq), uintptr(r.Arr), uintptr(r.Der-r.Izq), uintptr(r.Aba-r.Arr), 0x0004|swpNoActivate)
		return 0
	case wmDestroy:
		if g.panelNav != nil {
			g.panelNav.cerrar() // se libera entera para que no gaste nada
		}
		g.panel, g.panelNav = 0, nil
		return 0
	}
	return llama(user32, "DefWindowProcW", h, uintptr(tipo), w, l)
}

func (g *gatito) accion(a string) {
	switch a { // si estaba oculto, para jugar tiene que salir
	case "ven", "comer", "pelota", "laser", "caja", "rascar", "esconder", "dormir":
		g.muestra(true)
	}
	switch a {
	case "oculta":
		g.muestra(g.escondido)
	case "listo":
		g.enviaEstado()
	case "ven":
		// si el ratón está en otra pantalla, el gato se va a esa primero
		if p := cursor(); !dentro(p, g.monitor().total) {
			for _, m := range monitores() {
				if dentro(p, m.total) {
					lado := 1
					if p.X > (m.total.Izq+m.total.Der)/2 {
						lado = -1
					}
					g.irA(m, lado)
					break
				}
			}
		}
		x, _ := g.ratonEnGato()
		g.nav.js(fmt.Sprintf("ven(%.1f)", x))
	case "comer", "pelota", "caja", "rascar", "esconder", "limpiar":
		g.nav.js(a + "()")
	case "laser":
		g.nav.js("punteroLaser()")
	case "dormir":
		g.nav.js("duerme()")
	case "cerrar":
		llama(user32, "PostMessageW", g.ventana, wmCerrar, 0, 0)
	}
}

// propios son los ajustes que la página puede cambiar.
var propios = map[string]bool{"color": true, "color2": true, "nombre": true, "nombre2": true, "cuello": true, "cuello2": true,
	"gorro": true, "gorro2": true, "dos": true, "talla": true, "ventanas": true, "planta": true, "sonido": true,
	"ahorro": true, "descanso": true, "carino": true, "mas": true, "vida": true}

// delPanel atiende los mensajes de la ventana y también los del gato, que avisa de cuánto cariño te tiene.
func (g *gatito) delPanel(texto string) {
	var m struct {
		Accion, Ajuste string
		Valor, Orden   json.RawMessage
		Lado           int
	}
	if json.Unmarshal([]byte(texto), &m) != nil {
		return
	}
	if m.Accion == "cruza" { // el gato ha salido por un lado de la pantalla
		if otra, ok := g.vecina(m.Lado); ok {
			g.irA(otra, m.Lado)
		}
		return
	}
	if m.Accion != "" {
		g.accion(m.Accion)
		return
	}
	if len(m.Orden) > 0 {
		g.orden(string(m.Orden))
		return
	}
	if m.Ajuste == "inicio" {
		ponAlIniciar(string(m.Valor) == "true")
		g.enviaEstado()
		return
	}
	if !propios[m.Ajuste] {
		return
	}
	antes := g.ajustes
	if json.Unmarshal([]byte(fmt.Sprintf("{%q:%s}", m.Ajuste, m.Valor)), &g.ajustes) != nil {
		g.ajustes = antes
		return
	}
	for _, n := range []*string{&g.Nombre, &g.Nombre2} { // como en Mac, nombres de 24 letras como mucho
		if r := []rune(*n); len(r) > 24 {
			*n = string(r[:24])
		}
	}
	g.ajustes.guarda(g.carpeta)
	saluda := 0
	switch m.Ajuste {
	case "carino", "vida":
		g.enviaEstado()
		return
	case "nombre":
		saluda = 1
	case "nombre2":
		saluda = 2
	case "dos":
		if g.Dos {
			saluda = 2
		}
	}
	g.aplica(saluda)
}

// orden pasa al gato una orden en JSON: jugar, trucos, concentración o recordatorios (ver orden en web/vida.js).
func (g *gatito) orden(o string) {
	if strings.Contains(o, `"truco"`) || strings.Contains(o, `"juguete"`) {
		g.muestra(true)
	}
	g.nav.js("orden(" + o + ")")
}

func (g *gatito) enviaEstado() {
	if g.panelNav == nil {
		return
	}
	g.panelNav.js(fmt.Sprintf("estado(Object.assign(%s,{idioma:'%s',inicio:%t,oculto:%t}))", g.json(), idioma(), alIniciar(), g.escondido))
}
