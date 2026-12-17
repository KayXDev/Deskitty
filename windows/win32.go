//go:build windows

package main

import (
	"syscall"
	"unsafe"
)

var (
	user32   = syscall.NewLazyDLL("user32.dll")
	kernel32 = syscall.NewLazyDLL("kernel32.dll")
	gdi32    = syscall.NewLazyDLL("gdi32.dll")
	shell32  = syscall.NewLazyDLL("shell32.dll")
	ole32    = syscall.NewLazyDLL("ole32.dll")
	dwmapi   = syscall.NewLazyDLL("dwmapi.dll")
	advapi32 = syscall.NewLazyDLL("advapi32.dll")
)

// llama ejecuta una función de Windows y devuelve su resultado.
//
//go:uintptrescapes
func llama(dll *syscall.LazyDLL, nombre string, args ...uintptr) uintptr {
	p := procs[nombre]
	if p == nil {
		p = dll.NewProc(nombre)
		procs[nombre] = p
	}
	if p.Find() != nil {
		return 0 // no existe en esta versión de Windows
	}
	r, _, _ := p.Call(args...)
	return r
}

// Solo se usa desde el hilo principal; el del ratón tiene sus propias funciones.
var procs = map[string]*syscall.LazyProc{}

func texto(s string) *uint16 {
	p, err := syscall.UTF16PtrFromString(s)
	if err != nil {
		p, _ = syscall.UTF16PtrFromString("")
	}
	turno = (turno + 1) % len(recientes)
	recientes[turno] = p
	return p
}

// Los últimos textos se guardan un rato para que Go no los libere mientras Windows los lee.
var (
	recientes [128]*uint16
	turno     int
)

func ptr(p *uint16) uintptr { return uintptr(unsafe.Pointer(p)) }

type punto struct{ X, Y int32 }
type rect struct{ Izq, Arr, Der, Aba int32 }

type mensaje struct {
	Ventana uintptr
	Tipo    uint32
	W, L    uintptr
	Hora    uint32
	Pt      punto
	_       uint32
}

type claseVentana struct {
	Tam, Estilo                     uint32
	Proc                            uintptr
	ExtraClase, ExtraVentana        int32
	Instancia, Icono, Cursor, Fondo uintptr
	Menu, Nombre                    *uint16
	IconoPeq                        uintptr
}

type avisoIcono struct { // NOTIFYICONDATAW
	Tam                 uint32
	Ventana             uintptr
	ID, Marcas, Mensaje uint32
	Icono               uintptr
	Texto               [128]uint16
	Estado, MascEstado  uint32
	Info                [256]uint16
	Version             uint32
	TituloInfo          [64]uint16
	MarcasInfo          uint32
	GUID                [16]byte
	IconoGlobo          uintptr
}

type desenfoque struct { // DWM_BLURBEHIND
	Marcas   uint32
	Activo   int32
	Region   uintptr
	Maximiza int32
}

const (
	wmDestroy        = 0x0002
	wmSize           = 0x0005
	wmDpi            = 0x02E0
	wmEraseBkgnd     = 0x0014
	wmTimer          = 0x0113
	wmLButtonDown    = 0x0201
	wmLButtonUp      = 0x0202
	wmRButtonDown    = 0x0204
	wmRButtonUp      = 0x0205
	wmPowerBroadcast = 0x0218
	wmApp            = 0x8000
	wmIcono          = wmApp + 1
	wmMenu           = wmApp + 2
	wmGancho         = wmApp + 3
	wmAbrir          = wmApp + 4
	wmCerrar         = wmApp + 5

	wsPopup         = 0x80000000
	wsExTopmost     = 0x00000008
	wsExTransparent = 0x00000020
	wsExToolWindow  = 0x00000080
	wsExLayered     = 0x00080000
	wsExNoActivate  = 0x08000000

	iconoApp        = 2 // número del icono dentro del .exe (recursos_windows_amd64.syso)
	swHide          = 0
	swShowNoActivat = 4
	swpNoActivate   = 0x0010
)

func aviso(titulo, cuerpo string) {
	llama(user32, "MessageBoxW", 0, ptr(texto(cuerpo)), ptr(texto(titulo)), 0x40|0x10000)
}

func cursor() punto {
	var p punto
	llama(user32, "GetCursorPos", uintptr(unsafe.Pointer(&p)))
	return p
}

// Medidas que Windows de 64 bits espera; si algo no cuadra, no compila.
var (
	_ = [1]int{}[unsafe.Sizeof(mensaje{})-48]
	_ = [1]int{}[unsafe.Sizeof(claseVentana{})-80]
	_ = [1]int{}[unsafe.Sizeof(avisoIcono{})-976]
	_ = [1]int{}[unsafe.Sizeof(desenfoque{})-24]
)
