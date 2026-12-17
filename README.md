<p align="center"><img src="recursos/icono.png" width="128" alt=""></p>
<h1 align="center">Deskitty</h1>
<p align="center">A fluffy cat that lives on your desktop. For Mac, with Windows in beta.</p>
<p align="center"><img src="recursos/vista_previa.gif" width="640" alt="The cat walks, turns around, scratches a window, knocks over a cactus and plays with a ball"></p>

## What it does

- **Lives on your screen.** It walks above the Dock or the taskbar, sits, grooms, yawns, stretches and naps.
- **Climbs your windows.** It jumps onto them and walks along the top edge. Move the window and the cat goes with it; close it and the cat falls.
- **Scratches them, too.** Claws out, chips flying. Scratches build up and follow the window until you clear them from the menu.
- **Plays.** It chases the cursor, a ball or a laser pointer.
- **Knocks things over.** There is a cactus on one of your windows. It won't stay there.
- **Eats and gets petted.** Put down a bowl, or stroke the cat with the cursor. You can also pick it up and drop it.
- **Reminds you to take breaks**, if you want it to.

<p align="center"><img src="recursos/ventana.png" width="640" alt="The Deskitty window, with the cat sitting on its edge: play buttons, coat colours, size, break reminder and settings"></p>

Choose from four coats and three sizes, and give it a name. The app is in English or Spanish, depending on your system's language.

Everything is in the Deskitty window: open the app again, or click its icon in the menu bar (Mac) or the system tray (Windows). Right-clicking the cat gives you the same options as a menu.

## Install

### Mac

Requires macOS 12 or later on a Mac with Apple Silicon (M1 or newer). On an Intel Mac, [build it yourself](#build-it-yourself).

1. Download `Deskitty.dmg` from [Releases](../../releases).
2. Open it and drag Deskitty to Applications.
3. Open Deskitty. The first time, macOS warns that it can't verify the developer. Go to **System Settings → Privacy & Security** and click **Open Anyway**.

### Windows (beta)

The Windows version is new and still being tested, so it is not in Releases yet. You can [build it yourself](#build-it-yourself). It is a single `Deskitty.exe` with nothing to install, for 64-bit Windows 10 and 11. It uses Microsoft Edge WebView2, which Windows 11 includes.

## Energy use

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="recursos/consumo-oscuro.svg">
  <img src="recursos/consumo-claro.svg" width="720" alt="CPU use as a share of one core: sleeping 7%, lying down 9%, sitting 10%, grooming 19%, walking 21%, running 25%">
</picture>

The numbers come from a server without a graphics card, so they are useful for comparing activities, not for predicting what your computer will show. To check yours, look for Deskitty in Activity Monitor or Task Manager.

How it keeps the load down:

- The cat moves at 60 frames per second, and drops to about 20 when it sits and 10 when it sleeps.
- Every step of its walk is drawn hair by hair once, then reused.
- It pauses when the display is off and falls asleep when you leave the mouse alone.
- It follows Low Power Mode on Mac and battery saver on Windows, and there is an **Energy saver** option in the menu.

## Privacy

Deskitty sends nothing over the network and asks for no permissions. To climb windows it reads their position and size, never their contents.

## Build it yourself

On a Mac:

```bash
xcode-select --install          # first time only
./scripts/construir.sh          # creates build/Deskitty.app and build/Deskitty.dmg
```

For Windows, from any system with [Go](https://go.dev):

```bash
./scripts/construir-windows.sh  # creates build/Deskitty.exe
```

Behaviour tests, with Node.js:

```bash
node --test tests/*.test.js
```

To try the cat on any system, open `web/demo.html` in a browser.

| Folder | Contents |
| --- | --- |
| `app/` | The Mac app, in Swift: transparent window, menu and mouse handling |
| `windows/` | The Windows app, in Go, with no dependencies |
| `web/` | The cat: fur (`pelaje.js`), poses (`posturas.js`), behaviour (`cerebro.js`), drawing (`dibujo.js`) and main loop (`principal.js`) |
| `tests/` | Simulations of the cat's daily life |
| `scripts/` | Build scripts and CPU measurement (`medir_consumo.py`) |

The code and its comments are in Spanish.

To publish a version, push a tag such as `v1.0.0`. GitHub Actions builds both apps and adds them to Releases.

## License

[MIT](LICENSE). `windows/WebView2Loader.dll` is from Microsoft and has [its own license](windows/WebView2Loader-LICENSE.txt).
