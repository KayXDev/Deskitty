//go:build windows

package main

import (
	"syscall"
	"unsafe"
)

// Varias pantallas: el gato vive en una y puede pasar andando a la que esté pegada al lado.

type monitor struct {
	nombre      string
	total, util rect // toda la pantalla y sin la barra de tareas
}

type infoMonitor struct { // MONITORINFOEXW
	Tam         uint32
	Total, Util rect
	Marcas      uint32
	Nombre      [32]uint16
}

var (
	_ = [1]int{}[unsafe.Sizeof(infoMonitor{})-104]

	listaMonitores *[]monitor
	alMonitor      = syscall.NewCallback(func(h, _, _, _ uintptr) uintptr {
		i := infoMonitor{}
		i.Tam = uint32(unsafe.Sizeof(i))
		if llama(user32, "GetMonitorInfoW", h, uintptr(unsafe.Pointer(&i))) != 0 {
			m := monitor{syscall.UTF16ToString(i.Nombre[:]), i.Total, i.Util}
			if i.Marcas&1 != 0 { // la principal, la primera
				*listaMonitores = append([]monitor{m}, *listaMonitores...)
			} else {
				*listaMonitores = append(*listaMonitores, m)
			}
		}
		return 1
	})
)

// monitores da las pantallas conectadas, con la principal primero.
func monitores() []monitor {
	var l []monitor
	listaMonitores = &l
	llama(user32, "EnumDisplayMonitors", 0, 0, alMonitor, 0)
	return l
}

// monitor es la pantalla del gato: la última en la que estuvo, o la principal si ya no está.
func (g *gatito) monitor() monitor {
	l := monitores()
	for _, m := range l {
		if m.nombre == g.Pantalla {
			return m
		}
	}
	if len(l) > 0 {
		return l[0]
	}
	var r rect
	llama(user32, "SystemParametersInfoW", 0x30, 0, uintptr(unsafe.Pointer(&r)), 0)
	return monitor{util: r, total: r}
}

// vecina es la pantalla pegada a la izquierda (-1) o a la derecha (1), si la hay.
func (g *gatito) vecina(lado int) (monitor, bool) {
	a := g.monitor().total
	for _, m := range monitores() {
		b := m.total
		if b == a || b.Arr >= a.Aba || b.Aba <= a.Arr {
			continue
		}
		if (lado == 1 && abs(b.Izq-a.Der) <= 2) || (lado == -1 && abs(a.Izq-b.Der) <= 2) {
			return m, true
		}
	}
	return monitor{}, false
}

func dentro(p punto, r rect) bool { return p.X >= r.Izq && p.X < r.Der && p.Y >= r.Arr && p.Y < r.Aba }

func abs(n int32) int32 {
	if n < 0 {
		return -n
	}
	return n
}
