//go:build windows

package main

import (
	"runtime"
	"sync/atomic"
	"syscall"
	"unsafe"
)

// La ventana del gato siempre deja pasar los clics. Cuando el ratón está sobre el gato,
// este gancho se queda con el clic para que no llegue a lo que hay debajo.
// Solo está puesto mientras el ratón anda cerca, y en su propio hilo para no frenarlo.
var (
	captura   atomic.Bool // el gato quiere el próximo clic
	pulsado   atomic.Bool // se pulsó sobre el gato y sigue pulsado
	derecho   atomic.Bool
	hiloRaton atomic.Uint32
	puesto    bool
)

func vigilaRaton(ventana uintptr) {
	runtime.LockOSThread()
	u, k := syscall.NewLazyDLL("user32.dll"), syscall.NewLazyDLL("kernel32.dll")
	siguiente, poner, quitar := u.NewProc("CallNextHookEx"), u.NewProc("SetWindowsHookExW"), u.NewProc("UnhookWindowsHookEx")
	envia, recibe := u.NewProc("PostMessageW"), u.NewProc("GetMessageW")
	modulo, _, _ := k.NewProc("GetModuleHandleW").Call(0)
	fn := syscall.NewCallback(func(codigo, w, l uintptr) uintptr {
		if int32(codigo) >= 0 {
			switch w {
			case wmLButtonDown:
				if captura.Load() {
					pulsado.Store(true)
					return 1
				}
			case wmLButtonUp:
				if pulsado.Swap(false) {
					return 1
				}
			case wmRButtonDown:
				if captura.Load() {
					derecho.Store(true)
					return 1
				}
			case wmRButtonUp:
				if derecho.Swap(false) {
					envia.Call(ventana, wmMenu, 0, 0)
					return 1
				}
			}
		}
		r, _, _ := siguiente.Call(0, codigo, w, l)
		return r
	})
	var m mensaje
	u.NewProc("PeekMessageW").Call(uintptr(unsafe.Pointer(&m)), 0, 0, 0, 0) // crea la cola del hilo
	id, _, _ := k.NewProc("GetCurrentThreadId").Call()
	hiloRaton.Store(uint32(id))
	var gancho uintptr
	for {
		r, _, _ := recibe.Call(uintptr(unsafe.Pointer(&m)), 0, 0, 0)
		if int32(r) <= 0 {
			return
		}
		if m.Tipo != wmGancho {
			continue
		}
		if m.W == 1 && gancho == 0 {
			gancho, _, _ = poner.Call(14, fn, modulo, 0) // WH_MOUSE_LL
		} else if m.W == 0 && gancho != 0 {
			quitar.Call(gancho)
			gancho = 0
		}
	}
}

func ganchoRaton(si bool) {
	id := hiloRaton.Load()
	if si == puesto || id == 0 || (!si && (pulsado.Load() || derecho.Load())) {
		return
	}
	if !si {
		captura.Store(false)
	}
	if llama(user32, "PostThreadMessageW", uintptr(id), wmGancho, entero(si), 0) != 0 {
		puesto = si
	}
}

func botonIzquierdo() bool {
	return pulsado.Load() || int16(llama(user32, "GetAsyncKeyState", 1)) < 0
}
