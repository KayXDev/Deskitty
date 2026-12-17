//go:build windows

package main

import (
	"fmt"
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

func (c *constructor) grupo(menu uintptr, titulo string) uintptr {
	sub := llama(user32, "CreatePopupMenu")
	llama(user32, "AppendMenuW", menu, 0x10, sub, ptr(texto(titulo)))
	return sub
}

func (g *gatito) menu() {
	if g.enMenu || !g.cargado {
		return
	}
	g.enMenu = true
	defer func() { g.enMenu = false }()
	c, m, a := &constructor{}, llama(user32, "CreatePopupMenu"), &g.ajustes
	cambia := func(f func()) func() { return func() { f(); a.guarda(g.carpeta); g.aplica(false) } }

	c.pon(m, T("Abrir Deskitty…", "Open Deskitty…"), false, g.abreVentana)
	c.raya(m)
	for _, o := range [][3]string{{"Ven aquí", "Come here", "ven"}, {"Dar de comer", "Feed", "comer"}, {"Lanzar pelota", "Throw ball", "pelota"},
		{"Puntero láser", "Laser pointer", "laser"}, {"Arañar", "Scratch", "rascar"},
		{"Borrar arañazos", "Clear scratches", "limpiar"}, {"A dormir", "Go to sleep", "dormir"}} {
		accion := o[2]
		c.pon(m, T(o[0], o[1]), false, func() { g.accion(accion) })
	}
	c.raya(m)
	s := c.grupo(m, "Color")
	for _, o := range [][3]string{{"naranja", "Naranja", "Orange"}, {"gris", "Gris", "Grey"}, {"negro", "Negro", "Black"}, {"blanco", "Blanco", "White"}} {
		v := o[0]
		c.pon(s, T(o[1], o[2]), a.Color == v, cambia(func() { a.Color = v }))
	}
	s = c.grupo(m, T("Tamaño", "Size"))
	for _, o := range []struct {
		v      float64
		es, en string
	}{{0.6, "Pequeño", "Small"}, {0.85, "Mediano", "Medium"}, {1.25, "Grande", "Large"}} {
		v := o.v
		c.pon(s, T(o.es, o.en), a.Talla == v, cambia(func() { a.Talla = v }))
	}
	s = c.grupo(m, T("Recordar descanso", "Break reminder"))
	for _, min := range []int{0, 25, 45, 60} {
		v, t := min, T(fmt.Sprintf("Cada %d min", min), fmt.Sprintf("Every %d min", min))
		if v == 0 {
			t = T("Nunca", "Never")
		}
		c.pon(s, t, a.Descanso == v, cambia(func() { a.Descanso = v }))
	}
	c.raya(m)
	c.pon(m, T("Subir a las ventanas", "Climb on windows"), a.Ventanas, cambia(func() { a.Ventanas = !a.Ventanas }))
	c.pon(m, T("Mostrar planta", "Show plant"), a.Planta, cambia(func() { a.Planta = !a.Planta }))
	c.pon(m, T("Ahorro de energía", "Energy saver"), a.Ahorro, cambia(func() { a.Ahorro = !a.Ahorro }))
	inicio := alIniciar()
	c.pon(m, T("Abrir al iniciar Windows", "Open at startup"), inicio, func() { ponAlIniciar(!inicio) })
	c.raya(m)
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
