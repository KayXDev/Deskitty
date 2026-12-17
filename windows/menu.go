//go:build windows

package main

import (
	"fmt"
	"strings"
	"syscall"
	"unsafe"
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

	llama(user32, "AppendMenuW", m, 1, 0, ptr(texto(strings.ReplaceAll(a.Nombre, "&", "&&"))))
	c.raya(m)
	c.pon(m, T("Ven aquí", "Come here"), false, func() { x, _ := g.ratonEnGato(); g.nav.js(fmt.Sprintf("ven(%.1f)", x)) })
	for _, o := range [][3]string{{"Dar de comer", "Feed", "comer()"}, {"Lanzar pelota", "Throw ball", "pelota()"},
		{"Puntero láser", "Laser pointer", "punteroLaser()"}, {"Arañar", "Scratch", "rascar()"},
		{"Borrar arañazos", "Clear scratches", "limpiar()"}, {"A dormir", "Go to sleep", "duerme()"}} {
		orden := o[2]
		c.pon(m, T(o[0], o[1]), false, func() { g.nav.js(orden) })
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
	c.pon(m, T("Cambiar nombre…", "Rename…"), false, g.pideNombre)
	c.raya(m)
	c.pon(m, T("Subir a las ventanas", "Climb on windows"), a.Ventanas, cambia(func() { a.Ventanas = !a.Ventanas }))
	c.pon(m, T("Mostrar planta", "Show plant"), a.Planta, cambia(func() { a.Planta = !a.Planta }))
	c.pon(m, T("Ahorro de energía", "Energy saver"), a.Ahorro, cambia(func() { a.Ahorro = !a.Ahorro }))
	inicio := alIniciar()
	c.pon(m, T("Abrir al iniciar Windows", "Open at startup"), inicio, func() { ponAlIniciar(!inicio) })
	c.raya(m)
	c.pon(m, T("Cerrar Deskitty", "Quit Deskitty"), false, func() { llama(user32, "DestroyWindow", g.ventana) })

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

// pideNombre abre una ventana pequeña con una caja de texto.
func (g *gatito) pideNombre() {
	if g.dialogo != 0 {
		g.alFrente(g.dialogo)
		return
	}
	e := func(v int) uintptr { return uintptr(float64(v) * g.escala()) }
	p := cursor()
	var zona rect
	llama(user32, "SystemParametersInfoW", 0x30, 0, uintptr(unsafe.Pointer(&zona)), 0)
	x, y := int(p.X), int(p.Y)
	x = max(int(zona.Izq), min(x, int(zona.Der)-int(e(320))))
	y = max(int(zona.Arr), min(y, int(zona.Aba)-int(e(150))))
	g.dialogo = llama(user32, "CreateWindowExW", wsExTopmost, ptr(texto("DeskittyDialogo")), ptr(texto(T("¿Cómo se llama tu gato?", "What's your cat's name?"))),
		0x10C80000, uintptr(x), uintptr(y), e(320), e(150), 0, 0, g.instancia, 0)
	if g.dialogo == 0 {
		return
	}
	g.caja = llama(user32, "CreateWindowExW", 0x200, ptr(texto("EDIT")), ptr(texto(g.ajustes.Nombre)), 0x50010080, e(16), e(16), e(272), e(26), g.dialogo, 10, g.instancia, 0)
	llama(user32, "SendMessageW", g.caja, 0xC5, 24, 0) // como mucho 24 letras
	ok := llama(user32, "CreateWindowExW", 0, ptr(texto("BUTTON")), ptr(texto(T("Guardar", "Save"))), 0x50010001, e(112), e(58), e(84), e(28), g.dialogo, 1, g.instancia, 0)
	no := llama(user32, "CreateWindowExW", 0, ptr(texto("BUTTON")), ptr(texto(T("Cancelar", "Cancel"))), 0x50010000, e(204), e(58), e(84), e(28), g.dialogo, 2, g.instancia, 0)
	letra := llama(gdi32, "CreateFontW", uintptr(-int(e(15))), 0, 0, 0, 400, 0, 0, 0, 1, 0, 0, 5, 0, ptr(texto("Segoe UI")))
	for _, h := range []uintptr{g.caja, ok, no} {
		llama(user32, "SendMessageW", h, wmSetFont, letra, 1)
	}
	g.alFrente(g.dialogo)
	llama(user32, "SetFocus", g.caja)
	llama(user32, "SendMessageW", g.caja, 0xB1, 0, ^uintptr(0)) // selecciona todo
}

func (g *gatito) procDialogo(h uintptr, tipo uint32, w, l uintptr) uintptr {
	switch tipo {
	case wmCommand:
		switch w & 0xffff {
		case 1:
			var b [64]uint16
			llama(user32, "GetWindowTextW", g.caja, uintptr(unsafe.Pointer(&b[0])), 64)
			if n := strings.TrimSpace(syscall.UTF16ToString(b[:])); n != "" {
				g.ajustes.Nombre = n
				g.ajustes.guarda(g.carpeta)
				g.aplica(true)
			}
			llama(user32, "DestroyWindow", h)
		case 2:
			llama(user32, "DestroyWindow", h)
		}
		return 0
	case wmDestroy:
		g.dialogo = 0
		return 0
	}
	return llama(user32, "DefWindowProcW", h, uintptr(tipo), w, l)
}
