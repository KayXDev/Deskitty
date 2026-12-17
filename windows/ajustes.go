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
	Talla    float64 `json:"talla"`
	Nombre   string  `json:"nombre"`
	Ventanas bool    `json:"ventanas"`
	Planta   bool    `json:"planta"`
	Ahorro   bool    `json:"ahorro"`
	Descanso int     `json:"descanso"`
	Visto    bool    `json:"visto"`
}

func leeAjustes(carpeta string) ajustes {
	a := ajustes{Color: "naranja", Talla: 0.85, Nombre: "Gatito", Ventanas: true, Planta: true}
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
	_ = os.WriteFile(filepath.Join(carpeta, "ajustes.json"), b, 0o644)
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
