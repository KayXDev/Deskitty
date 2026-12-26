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

// submenu se destruye solo al destruir el menú que lo contiene.
func (c *constructor) submenu(menu uintptr, titulo string) uintptr {
	s := llama(user32, "CreatePopupMenu")
	llama(user32, "AppendMenuW", menu, 0x10, s, ptr(texto(titulo)))
	return s
}

func (c *constructor) raya(menu uintptr) { llama(user32, "AppendMenuW", menu, 0x800, 0, 0) }

func (g *gatito) menu() {
	if g.enMenu || !g.cargado {
		return
	}
	g.enMenu = true
	defer func() { g.enMenu = false }()
	c, m := &constructor{}, llama(user32, "CreatePopupMenu")
	accion := func(menu uintptr, es, en, a string) { c.pon(menu, T(es, en), false, func() { g.accion(a) }) }
	orden := func(menu uintptr, es, en, o string) { c.pon(menu, T(es, en), false, func() { g.orden(o) }) }
	c.pon(m, T("Abrir Deskitty…", "Open Deskitty…"), false, g.abreVentana)
	c.raya(m)
	accion(m, "Ven aquí", "Come here", "ven")
	accion(m, "Dar de comer", "Feed", "comer")
	accion(m, "A dormir", "Go to sleep", "dormir")
	jugar := c.submenu(m, T("Jugar", "Play"))
	accion(jugar, "Pelota", "Ball", "pelota")
	accion(jugar, "Puntero láser", "Laser pointer", "laser")
	orden(jugar, "Pluma", "Feather", `{"juguete":"pluma"}`)
	orden(jugar, "Mariposa", "Butterfly", `{"juguete":"mariposa"}`)
	orden(jugar, "Hierba gatera", "Catnip", `{"juguete":"hierba"}`)
	accion(jugar, "Caja de cartón", "Cardboard box", "caja")
	accion(jugar, "Arañar", "Scratch", "rascar")
	accion(jugar, "Esconderse", "Hide", "esconder")
	trucos := c.submenu(m, T("Trucos", "Tricks"))
	orden(trucos, "Choca", "High five", `{"truco":"choca"}`)
	orden(trucos, "Vuelta", "Spin", `{"truco":"vuelta"}`)
	orden(trucos, "Salto", "Jump", `{"truco":"salto"}`)
	orden(trucos, "Panza", "Belly up", `{"truco":"panza"}`)
	foco := c.submenu(m, T("Concentración", "Focus"))
	for _, n := range []int{15, 25, 45, 60} {
		orden(foco, fmt.Sprintf("%d min", n), fmt.Sprintf("%d min", n), fmt.Sprintf(`{"foco":%d}`, n))
	}
	orden(foco, "Parar", "Stop", `{"foco":0}`)
	c.raya(m)
	accion(m, "Borrar arañazos", "Clear scratches", "limpiar")
	c.pon(m, T("Sonidos", "Sounds"), g.Sonido, func() { g.Sonido = !g.Sonido; g.ajustes.guarda(g.carpeta); g.aplica(0) })
	if g.escondido {
		accion(m, "Mostrar gato", "Show cat", "oculta")
	} else {
		accion(m, "Ocultar gato", "Hide cat", "oculta")
	}
	c.raya(m)
	accion(m, "Cerrar Deskitty", "Quit Deskitty", "cerrar")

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
