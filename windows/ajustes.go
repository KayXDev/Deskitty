//go:build windows

package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"syscall"
	"unsafe"
)

type ajustes struct {
	Color    string  `json:"color"`
	Nombre   string  `json:"nombre"`
	Cuello   string  `json:"cuello"`
	Gorro    bool    `json:"gorro"`
	Dos      bool    `json:"dos"`
	Color2   string  `json:"color2"`
	Nombre2  string  `json:"nombre2"`
	Cuello2  string  `json:"cuello2"`
	Gorro2   bool    `json:"gorro2"`
	Talla    float64 `json:"talla"`
	Ventanas bool    `json:"ventanas"`
	Planta   bool    `json:"planta"`
	Sonido   bool    `json:"sonido"`
	Ahorro   bool    `json:"ahorro"`
	Descanso int     `json:"descanso"`
	Carino   float64 `json:"carino"`
	Mas      string  `json:"mas"`  // aspecto, carácter, volumen… en JSON; lo escribe la ventana (web/panel.js)
	Vida     string  `json:"vida"` // necesidades, álbum, recordatorios… en JSON; lo escribe el gato (web/vida.js)
	Visto    bool    `json:"visto"`
	Pantalla string  `json:"pantalla"` // dónde estaba el gato, para volver a ella
}

func leeAjustes(carpeta string) ajustes {
	a := ajustes{Color: "naranja", Nombre: "Gatito", Cuello: "nada", Color2: "siames", Nombre2: "Luna", Cuello2: "nada",
		Talla: 0.85, Ventanas: true, Planta: true, Sonido: true}
	if b, err := os.ReadFile(filepath.Join(carpeta, "ajustes.json")); err == nil {
		_ = json.Unmarshal(b, &a)
	}
	if a.Talla < 0.3 || a.Talla > 3 {
		a.Talla = 0.85
	}
	return a
}

func (a ajustes) guarda(carpeta string) {
	b, _ := json.MarshalIndent(a, "", "  ")
	// primero en otro archivo: si el ordenador se apaga a medias, los ajustes de antes siguen enteros
	final := filepath.Join(carpeta, "ajustes.json")
	if os.WriteFile(final+".nuevo", b, 0o644) == nil {
		_ = os.Rename(final+".nuevo", final)
	}
}

const (
	usuario  = 0x80000001 // HKEY_CURRENT_USER
	claveRun = `Software\Microsoft\Windows\CurrentVersion\Run`
)

func alIniciar() bool {
	return llama(advapi32, "RegGetValueW", usuario, ptr(texto(claveRun)), ptr(texto("Deskitty")), 2, 0, 0, 0) == 0
}

func ponAlIniciar(si bool) {
	if !si {
		llama(advapi32, "RegDeleteKeyValueW", usuario, ptr(texto(claveRun)), ptr(texto("Deskitty")))
		return
	}
	exe, err := os.Executable()
	if err != nil {
		return
	}
	v, _ := syscall.UTF16FromString(`"` + exe + `"`)
	llama(advapi32, "RegSetKeyValueW", usuario, ptr(texto(claveRun)), ptr(texto("Deskitty")), 1,
		uintptr(unsafe.Pointer(&v[0])), uintptr(len(v)*2))
}
