//go:build windows

package main

import (
	"encoding/json"
	"fmt"
	"unsafe"

	"github.com/KayXDev/deskitty/web"
)

// La ventana de Deskitty. El diseño está en web/panel.html; aquí se abre y se atienden sus mensajes.

const estiloPanel = 0x00CA0000 // título, menú del sistema y minimizar

// color de la barra de título, igual que la pared de panel.css (azul, verde, rojo)
var paredes = map[string]uint32{"naranja": 0xb8b36f, "gris": 0x8fa7e7, "negro": 0x57bfe8, "blanco": 0xdfa28e,
	"siames": 0xe0b786, "tricolor": 0x8ac9a9, "atigrado": 0xb4a3d5}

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
	r := rect{Der: int32(700 * d / 96), Aba: int32(598 * d / 96)}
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

func (g *gatito) pintaTitulo() {
	if c, ok := paredes[g.Color]; ok && g.panel != 0 {
		tinta := uint32(0x2b2314)
		llama(dwmapi, "DwmSetWindowAttribute", g.panel, 35, uintptr(unsafe.Pointer(&c)), 4) // solo en Windows 11
		llama(dwmapi, "DwmSetWindowAttribute", g.panel, 36, uintptr(unsafe.Pointer(&tinta)), 4)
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
	switch a {
	case "listo":
		g.enviaEstado()
	case "ven":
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
	"ahorro": true, "descanso": true, "carino": true}

// delPanel atiende los mensajes de la ventana y también los del gato, que avisa de cuánto cariño te tiene.
func (g *gatito) delPanel(texto string) {
	var m struct {
		Accion, Ajuste string
		Valor          json.RawMessage
	}
	if json.Unmarshal([]byte(texto), &m) != nil {
		return
	}
	if m.Accion != "" {
		g.accion(m.Accion)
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
	g.ajustes.guarda(g.carpeta)
	saluda := 0
	switch m.Ajuste {
	case "carino":
		g.enviaEstado()
		return
	case "color":
		g.pintaTitulo()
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

func (g *gatito) enviaEstado() {
	if g.panelNav == nil {
		return
	}
	g.panelNav.js(fmt.Sprintf("estado(Object.assign(%s,{idioma:'%s',inicio:%t}))", g.json(), idioma(), alIniciar()))
}
