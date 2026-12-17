package web

import (
	"strings"
	"testing"
)

func TestPagina(t *testing.T) {
	scripts := map[string]int{"gato": 6, "panel": 6}
	for nombre, funcion := range map[string]string{"gato": "window.configura=", "panel": "window.estado="} {
		p := Pagina(nombre)
		if strings.Contains(p, "src=") || strings.Contains(p, "href=") {
			t.Fatal(nombre, "quedan archivos sin incluir")
		}
		if strings.Count(p, "<script>") != scripts[nombre] || !strings.Contains(p, funcion) {
			t.Fatal(nombre, "faltan scripts")
		}
	}
}
