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

// color de la barra de título, igual que la pared de panel.css (azul, verde, rojo)
var paredes = map[string]uint32{"naranja": 0xb8b36f, "gris": 0x8fa7e7, "negro": 0x57bfe8, "blanco": 0xdfa28e}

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
	r := rect{Der: int32(700 * d / 96), Aba: int32(552 * d / 96)}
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
	case "comer", "pelota", "rascar", "limpiar":
		g.nav.js(a + "()")
	case "laser":
		g.nav.js("punteroLaser()")
	case "dormir":
		g.nav.js("duerme()")
	case "cerrar":
		llama(user32, "PostMessageW", g.ventana, wmCerrar, 0, 0)
	}
}

func (g *gatito) delPanel(texto string) {
	var m struct {
		Accion, Ajuste string
		Valor          any
	}
	if json.Unmarshal([]byte(texto), &m) != nil {
		return
	}
	if m.Accion != "" {
		g.accion(m.Accion)
		return
	}
	s, _ := m.Valor.(string)
	n, _ := m.Valor.(float64)
	b, _ := m.Valor.(bool)
	a := &g.ajustes
	switch m.Ajuste {
	case "color":
		a.Color = s
		g.pintaTitulo()
	case "talla":
		a.Talla = n
	case "descanso":
		a.Descanso = int(n)
	case "ventanas":
		a.Ventanas = b
	case "planta":
		a.Planta = b
	case "ahorro":
		a.Ahorro = b
	case "nombre":
		if s = strings.TrimSpace(s); s != "" {
			a.Nombre = s
		}
	case "inicio":
		ponAlIniciar(b)
	}
	a.guarda(g.carpeta)
	g.aplica(m.Ajuste == "nombre")
}

func (g *gatito) enviaEstado() {
	if g.panelNav == nil {
		return
	}
	b, _ := json.Marshal(g.ajustes)
	idioma := "en"
	if espanol {
		idioma = "es"
	}
	g.panelNav.js(fmt.Sprintf("estado(Object.assign(%s,{idioma:'%s',inicio:%t}))", b, idioma, alIniciar()))
}
