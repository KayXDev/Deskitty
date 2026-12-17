// Package web lleva el gato dentro del programa de Windows, en una sola página.
package web

import (
	"embed"
	"fmt"
	"regexp"
	"strings"
)

//go:embed *.html *.css *.js
var archivos embed.FS

func leer(nombre string) string {
	b, err := archivos.ReadFile(nombre)
	if err != nil {
		panic(err)
	}
	return string(b)
}

// Pagina devuelve una página (gato o panel) con los estilos y los scripts incluidos.
func Pagina(nombre string) string {
	h := strings.Replace(leer(nombre+".html"), `<link rel="stylesheet" href="`+nombre+`.css">`, "<style>"+leer(nombre+".css")+"</style>", 1)
	return regexp.MustCompile(`<script src="([a-z]+\.js)"></script>`).ReplaceAllStringFunc(h, func(s string) string {
		return fmt.Sprintf("<script>%s</script>", leer(strings.Split(s, `"`)[1]))
	})
}
