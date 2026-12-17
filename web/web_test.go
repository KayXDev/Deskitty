package web

import (
	"strings"
	"testing"
)

func TestPagina(t *testing.T) {
	p := Pagina()
	if strings.Contains(p, "src=") || strings.Contains(p, "href=") {
		t.Fatal("quedan archivos sin incluir")
	}
	if strings.Count(p, "<script>") != 5 || !strings.Contains(p, "window.raton=") {
		t.Fatal("faltan scripts")
	}
}
