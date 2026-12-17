package web

import (
	"strings"
	"testing"
)

func TestPagina(t *testing.T) {
	for nombre, funcion := range map[string]string{"gato": "window.raton=", "panel": "window.estado="} {
		p := Pagina(nombre)
		if strings.Contains(p, "src=") || strings.Contains(p, "href=") {
			t.Fatal(nombre, "quedan archivos sin incluir")
		}
		if strings.Count(p, "<script>") != 5 || !strings.Contains(p, funcion) {
			t.Fatal(nombre, "faltan scripts")
		}
	}
}
