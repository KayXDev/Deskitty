// Package web lleva el gato dentro del programa de Windows, en una sola página.
package web

import (
	"embed"
	"fmt"
	"regexp"
	"strings"
)

//go:embed gato.html gato.css *.js
var archivos embed.FS

func leer(nombre string) string {
	b, err := archivos.ReadFile(nombre)
	if err != nil {
		panic(err)
	}
	return string(b)
}

// Pagina devuelve gato.html con los estilos y los scripts incluidos.
func Pagina() string {
	h := strings.Replace(leer("gato.html"), `<link rel="stylesheet" href="gato.css">`, "<style>"+leer("gato.css")+"</style>", 1)
	return regexp.MustCompile(`<script src="([a-z]+\.js)"></script>`).ReplaceAllStringFunc(h, func(s string) string {
		return fmt.Sprintf("<script>%s</script>", leer(strings.Split(s, `"`)[1]))
	})
}
