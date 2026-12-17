<p align="center"><img src="recursos/icono.png" width="128" alt=""></p>
<h1 align="center">Gatito</h1>
<p align="center">Un gato peludo que vive en el escritorio de tu Mac.<br><em>A fluffy cat that lives on your Mac desktop. <a href="#english">English below</a>.</em></p>
<p align="center"><img src="recursos/vista_previa.gif" width="640" alt="El gato araña una ventana, tira un cactus, juega con la pelota y come"></p>

## Qué hace

- Pasea por encima del Dock, se sienta, se lava, bosteza, se estira y duerme.
- Salta a tus ventanas y camina por el borde. Si mueves la ventana, va con ella; si la cierras, se cae.
- Araña los laterales de las ventanas: saca las uñas, deja surcos y saltan virutas. Los arañazos se acumulan y siguen a la ventana; se quitan desde el menú.
- Tiene un cactus en lo alto de una ventana y a veces lo tira.
- Persigue el ratón, la pelota y el puntero láser.
- Come cuando le pones el cuenco.
- Si lo acaricias con el ratón, le salen corazones. También puedes cogerlo y soltarlo.
- Te recuerda que descanses, si quieres.
- Cuatro colores, tres tamaños y el nombre que elijas.

Todo está en el clic derecho sobre el gato o en el 🐱 de la barra de menús.

## Instalar

1. Descarga `Gatito.dmg` desde la sección [**Releases**](../../releases).
2. Ábrelo y arrastra Gatito a Aplicaciones.
3. Abre Gatito. La primera vez, macOS avisará de que no conoce al desarrollador: ve a **Ajustes del Sistema → Privacidad y seguridad** y pulsa **Abrir igualmente**.

Necesita macOS 12 o posterior. Funciona en Mac con Apple Silicon e Intel.

## Consumo

Dibuja a 60 imágenes por segundo solo cuando se mueve. Sentado baja a 20, tumbado a 15 y dormido a 10, y en reposo reutiliza el dibujo del cuerpo. Se detiene con la pantalla apagada, se duerme si dejas de usar el ratón y respeta el modo de bajo consumo del Mac.

## Privacidad

No se conecta a internet ni pide permisos. Para subirse a las ventanas solo lee su posición y tamaño, nunca su contenido.

## Construirlo tú

```bash
xcode-select --install      # solo la primera vez
./scripts/construir.sh      # crea build/Gatito.app y build/Gatito.dmg
node --test tests/*.test.js # pruebas del comportamiento
```

Para probar el gato en cualquier sistema, abre `web/demo.html` en el navegador.

| Carpeta | Contenido |
| --- | --- |
| `app/` | La app de Mac en Swift: ventana transparente, menú y ratón |
| `web/` | El gato: `pelaje.js`, `posturas.js`, `cerebro.js`, `dibujo.js`, `principal.js` |
| `tests/` | Simulaciones de horas de vida del gato |

Para publicar una versión: `git tag v1.0.0 && git push --tags`. GitHub construye la app y la sube a Releases.

## English

Gatito walks above your Dock, jumps onto your windows, scratches their edges, chases the cursor, a ball or a laser pointer, eats, naps and shows hearts when petted. Right-click the cat or use the 🐱 menu bar icon.

**Install:** download `Gatito.dmg` from [**Releases**](../../releases) and drag it to Applications. On first launch, go to **System Settings → Privacy & Security** and click **Open Anyway**. Requires macOS 12 or later, on Apple Silicon or Intel.

**Private by design:** no network access and no permissions. It only reads window positions and sizes, never their contents.

**Build:** `./scripts/construir.sh`

## Licencia

[MIT](LICENSE)
