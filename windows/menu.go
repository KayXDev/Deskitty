//go:build windows

package main

import (
	"strings"
)

var espanol = llama(kernel32, "GetUserDefaultUILanguage")&0x3ff == 0x0a

func T(es, en string) string {
	if espanol {
		return es
	}
	return en
}

type constructor struct {
	acciones []func()
}

func (c *constructor) pon(menu uintptr, titulo string, marcado bool, accion func()) {
	c.acciones = append(c.acciones, accion)
	marcas := uintptr(0)
	if marcado {
		marcas = 8
	}
	// en los menús de Windows, & subraya la letra siguiente
	llama(user32, "AppendMenuW", menu, marcas, uintptr(len(c.acciones)), ptr(texto(strings.ReplaceAll(titulo, "&", "&&"))))
}

func (c *constructor) raya(menu uintptr) { llama(user32, "AppendMenuW", menu, 0x800, 0, 0) }

func (g *gatito) menu() {
	if g.enMenu || !g.cargado {
		return
	}
	g.enMenu = true
	defer func() { g.enMenu = false }()
	c, m := &constructor{}, llama(user32, "CreatePopupMenu")
	c.pon(m, T("Abrir Deskitty…", "Open Deskitty…"), false, g.abreVentana)
	c.raya(m)
	for _, o := range [][3]string{{"Ven aquí", "Come here", "ven"}, {"Dar de comer", "Feed", "comer"}, {"Lanzar pelota", "Throw ball", "pelota"},
		{"Puntero láser", "Laser pointer", "laser"}, {"Caja de cartón", "Cardboard box", "caja"}, {"Arañar", "Scratch", "rascar"},
		{"Esconderse", "Hide", "esconder"}, {"A dormir", "Go to sleep", "dormir"}, {"Borrar arañazos", "Clear scratches", "limpiar"}} {
		accion := o[2]
		c.pon(m, T(o[0], o[1]), false, func() { g.accion(accion) })
	}
	c.raya(m)
	c.pon(m, T("Sonidos", "Sounds"), g.Sonido, func() { g.Sonido = !g.Sonido; g.ajustes.guarda(g.carpeta); g.aplica(0) })
	c.pon(m, T("Cerrar Deskitty", "Quit Deskitty"), false, func() { g.accion("cerrar") })

	p := cursor()
	g.alFrente(g.ventana) // sin esto el menú no se cierra al pulsar fuera
	n := llama(user32, "TrackPopupMenu", m, 0x100|0x2, uintptr(p.X), uintptr(p.Y), 0, g.ventana, 0)
	llama(user32, "DestroyMenu", m)
	if n > 0 && int(n) <= len(c.acciones) {
		c.acciones[n-1]()
	}
}

// alFrente da el foco a una ventana nuestra aunque el último clic no le llegara a Windows.
func (g *gatito) alFrente(h uintptr) {
	yo := llama(kernel32, "GetCurrentThreadId")
	otro := llama(user32, "GetWindowThreadProcessId", llama(user32, "GetForegroundWindow"), 0)
	if otro != 0 && otro != yo && llama(user32, "AttachThreadInput", yo, otro, 1) != 0 {
		defer llama(user32, "AttachThreadInput", yo, otro, 0)
	}
	llama(user32, "SetForegroundWindow", h)
}
