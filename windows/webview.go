//go:build windows

package main

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"syscall"
	"unsafe"
)

// Enlace mínimo con WebView2, el navegador que Windows ya trae.
// Los números son la posición de cada función en las tablas de WebView2.h.

//go:embed WebView2Loader.dll
var cargador []byte

const (
	entornoCrearControlador = 3

	controlVisible   = 4
	controlLimites   = 6
	controlWebView   = 25
	control2Fondo    = 27
	webAjustes       = 3
	webIrATexto      = 6
	webAlNavegar     = 15
	webAlFallar      = 25
	webEjecutar      = 29
	webAlMensaje     = 34
	mensajeTexto     = 5
	controlCerrar    = 24
	ajusteEstado     = 10
	ajusteDesarrollo = 12
	ajusteMenus      = 14
	ajusteZoom       = 18
)

type guid struct {
	A    uint32
	B, C uint16
	D    [8]byte
}

var (
	iidUnknown     = guid{0, 0, 0, [8]byte{0xC0, 0, 0, 0, 0, 0, 0, 0x46}}
	iidEntorno     = guid{0x4e8a3389, 0xc9d8, 0x4bd2, [8]byte{0xb6, 0xb5, 0x12, 0x4f, 0xee, 0x6c, 0xc1, 0x4d}}
	iidControlador = guid{0x6c4819f3, 0xc9b7, 0x4260, [8]byte{0x81, 0x27, 0xc9, 0xf5, 0xbd, 0xe7, 0xf6, 0x8c}}
	iidEjecutado   = guid{0x49511172, 0xcc67, 0x4bca, [8]byte{0x99, 0x23, 0x13, 0x71, 0x12, 0xf4, 0xc4, 0xcc}}
	iidNavegado    = guid{0xd33a35bf, 0x1c49, 0x4f98, [8]byte{0x93, 0xab, 0x00, 0x6e, 0x05, 0x33, 0xfe, 0x1c}}
	iidFallo       = guid{0x79e0aea4, 0x990b, 0x42d9, [8]byte{0xaa, 0x1d, 0x0f, 0xcc, 0x2e, 0x5b, 0xc7, 0xf1}}
	iidMensaje     = guid{0x57213f19, 0x00e6, 0x49fa, [8]byte{0x8e, 0x07, 0x89, 0x8e, 0xa0, 0x1e, 0xcb, 0xd2}}
	iidControl2    = guid{0xc979903e, 0xd4ca, 0x4228, [8]byte{0x92, 0xeb, 0x47, 0xee, 0x3f, 0xa9, 0x6e, 0xab}}
)

// com es un puntero a un objeto de Windows: su primera palabra apunta a la tabla de funciones.
type com struct{ tabla *[128]uintptr }

//go:uintptrescapes
func (c *com) llama(n int, args ...uintptr) uintptr {
	r, _, _ := syscall.SyscallN(c.tabla[n], append([]uintptr{uintptr(unsafe.Pointer(c))}, args...)...)
	return r
}

// manejador es un objeto nuestro al que WebView2 avisa cuando pasa algo.
type manejador struct {
	tabla *[4]uintptr
	iid   guid
	fn    func(a, b uintptr)
}

var (
	tablaManejador [4]uintptr
	vivos          []*manejador // evita que Go libere los que Windows todavía usa
)

func iniciaManejadores() {
	tablaManejador = [4]uintptr{
		syscall.NewCallback(func(este *manejador, iid *guid, sale **manejador) uintptr {
			if *iid == iidUnknown || *iid == este.iid {
				*sale = este
				return 0
			}
			*sale = nil
			return 0x80004002 // E_NOINTERFACE
		}),
		syscall.NewCallback(func(este *manejador) uintptr { return 2 }),
		syscall.NewCallback(func(este *manejador) uintptr { return 1 }),
		syscall.NewCallback(func(este *manejador, a, b uintptr) uintptr { este.fn(a, b); return 0 }),
	}
}

func nuevoManejador(iid guid, fn func(a, b uintptr)) uintptr {
	m := &manejador{&tablaManejador, iid, fn}
	vivos = append(vivos, m)
	return uintptr(unsafe.Pointer(m))
}

// entorno es el WebView2 arrancado; de él salen todas las páginas.
type entorno struct {
	com   *com
	fallo func(string)
	caido func()
}

// navegador es una página dentro de una ventana.
type navegador struct {
	ventana      uintptr
	controlador  *com
	web          *com
	nada         uintptr // para órdenes de las que no hace falta respuesta
	alResponder  uintptr
	respuesta    func(string) // resultado de pregunta
	mensaje      func(string) // lo que la página envía por su cuenta
	transparente bool
	cerrado      bool
}

func (en *entorno) arrancar(carpeta string, listo func()) {
	dll := filepath.Join(carpeta, "WebView2Loader.dll")
	if b, err := os.ReadFile(dll); err != nil || len(b) != len(cargador) {
		if err := os.WriteFile(dll, cargador, 0o644); err != nil {
			en.fallo(err.Error())
			return
		}
	}
	lib, err := syscall.LoadDLL(dll)
	if err != nil {
		en.fallo(err.Error())
		return
	}
	crear, err := lib.FindProc("CreateCoreWebView2EnvironmentWithOptions")
	if err != nil {
		en.fallo(err.Error())
		return
	}
	alEntorno := nuevoManejador(iidEntorno, func(hr, e uintptr) {
		if int32(hr) < 0 || e == 0 {
			en.fallo(fmt.Sprintf("environment %08x", uint32(hr)))
			return
		}
		en.com = objeto(e)
		en.com.llama(1) // AddRef
		listo()
	})
	r, _, _ := crear.Call(0, ptr(texto(filepath.Join(carpeta, "WebView2"))), 0, alEntorno)
	if int32(r) < 0 {
		en.fallo(fmt.Sprintf("WebView2 %08x", uint32(r)))
	}
}

// abrir carga una página en la ventana y llama a listo cuando ha cargado.
func (n *navegador) abrir(en *entorno, ventana uintptr, pagina string, listo func()) {
	n.ventana = ventana
	n.nada = nuevoManejador(iidEjecutado, func(a, b uintptr) {})
	n.alResponder = nuevoManejador(iidEjecutado, func(hr, json uintptr) {
		if int32(hr) >= 0 && json != 0 && n.respuesta != nil {
			n.respuesta(textoDe(json))
		}
	})
	alControlar := nuevoManejador(iidControlador, func(hr, c uintptr) {
		if n.cerrado {
			return // se cerró la ventana antes de que terminara de abrirse
		}
		if int32(hr) < 0 || c == 0 {
			en.fallo(fmt.Sprintf("controller %08x", uint32(hr)))
			return
		}
		n.controlador = objeto(c)
		n.controlador.llama(1) // AddRef
		n.controlador.llama(controlWebView, uintptr(unsafe.Pointer(&n.web)))
		if n.web == nil {
			en.fallo("webview")
			return
		}
		if n.transparente {
			var c2 *com
			n.controlador.llama(0, uintptr(unsafe.Pointer(&iidControl2)), uintptr(unsafe.Pointer(&c2)))
			if c2 == nil {
				en.fallo("WebView2 runtime too old")
				return
			}
			c2.llama(control2Fondo, 0) // color 0,0,0,0
		}
		var a *com
		n.web.llama(webAjustes, uintptr(unsafe.Pointer(&a)))
		if a != nil {
			for _, i := range []int{ajusteEstado, ajusteDesarrollo, ajusteMenus, ajusteZoom} {
				a.llama(i, 0)
			}
		}
		n.ajustar()
		var ficha int64
		n.web.llama(webAlNavegar, nuevoManejador(iidNavegado, func(_, _ uintptr) { listo() }), uintptr(unsafe.Pointer(&ficha)))
		n.web.llama(webAlFallar, nuevoManejador(iidFallo, func(_, _ uintptr) { en.caido() }), uintptr(unsafe.Pointer(&ficha)))
		n.web.llama(webAlMensaje, nuevoManejador(iidMensaje, func(_, args uintptr) {
			var t uintptr
			if int32(objeto(args).llama(mensajeTexto, uintptr(unsafe.Pointer(&t)))) >= 0 && t != 0 && n.mensaje != nil {
				m := textoDe(t)
				llama(ole32, "CoTaskMemFree", t)
				n.mensaje(m)
			}
		}), uintptr(unsafe.Pointer(&ficha)))
		n.web.llama(webIrATexto, ptr(texto(pagina)))
	})
	if r := en.com.llama(entornoCrearControlador, ventana, alControlar); int32(r) < 0 {
		en.fallo(fmt.Sprintf("create controller %08x", uint32(r)))
	}
}

func (n *navegador) cerrar() {
	n.cerrado = true
	if n.controlador != nil {
		n.controlador.llama(controlCerrar)
	}
}

// ajustar hace que la página ocupe toda la ventana.
func (n *navegador) ajustar() {
	if n.controlador == nil {
		return
	}
	var r rect
	llama(user32, "GetClientRect", n.ventana, uintptr(unsafe.Pointer(&r)))
	n.controlador.llama(controlLimites, uintptr(unsafe.Pointer(&r)))
}

func (n *navegador) visible(si bool) {
	if n.controlador != nil {
		n.controlador.llama(controlVisible, entero(si))
	}
}

func (n *navegador) js(codigo string) {
	if n.web != nil && !n.cerrado {
		n.web.llama(webEjecutar, ptr(texto(codigo)), n.nada)
	}
}

func (n *navegador) pregunta(codigo string) {
	n.web.llama(webEjecutar, ptr(texto(codigo)), n.alResponder)
}

func objeto(p uintptr) *com { return *(**com)(unsafe.Pointer(&p)) }

func textoDe(p uintptr) string {
	t := *(**[1 << 20]uint16)(unsafe.Pointer(&p))
	n := 0
	for n < len(t) && t[n] != 0 {
		n++
	}
	return syscall.UTF16ToString(t[:n])
}

func entero(b bool) uintptr {
	if b {
		return 1
	}
	return 0
}

// literal convierte un texto en un literal seguro de JavaScript.
func literal(s string) string {
	b, _ := json.Marshal(s)
	return string(b)
}
