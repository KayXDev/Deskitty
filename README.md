<p align="center"><img src="recursos/icono.png" width="128" alt=""></p>
<h1 align="center">Deskitty</h1>
<p align="center">A fluffy cat that lives on your Mac desktop.</p>
<p align="center"><img src="recursos/vista_previa.gif" width="640" alt="The cat walks, turns around, scratches a window, knocks over a cactus and plays with a ball"></p>

## What it does

- **Lives on your screen.** It walks above the Dock, sits, grooms, yawns, stretches and naps.
- **Climbs your windows.** It jumps onto them and walks along the top edge. Move the window and the cat goes with it; close it and the cat falls.
- **Scratches them, too.** Claws out, chips flying. Scratches build up and follow the window until you clear them from the menu.
- **Plays.** It chases the cursor, a ball or a laser pointer.
- **Knocks things over.** There is a cactus on one of your windows. It won't stay there.
- **Eats and gets petted.** Put down a bowl, or stroke the cat with the cursor. You can also pick it up and drop it.
- **Reminds you to take breaks**, if you want it to.

Choose from four coats and three sizes, and give it a name. The app is in English or Spanish, depending on your Mac's language.

Everything is in the menu: right-click the cat, or click 🐱 in the menu bar.

## Install

Requires macOS 12 or later, on Apple Silicon or Intel.

1. Download `Deskitty.dmg` from [Releases](../../releases). If there is no release yet, [build it yourself](#build-it-yourself).
2. Open it and drag Deskitty to Applications.
3. Open Deskitty. The first time, macOS warns that it can't verify the developer. Go to **System Settings → Privacy & Security** and click **Open Anyway**.

## Energy use

The cat is drawn at 60 frames per second only while it moves. That drops to 20 when it sits, 15 when it lies down and 10 when it sleeps. At rest, the body is drawn once and reused.

It pauses when the display is off, falls asleep when you leave the mouse alone, and follows your Mac's Low Power Mode.

## Privacy

Deskitty makes no network connections and asks for no permissions. To climb windows it reads their position and size, never their contents.

## Build it yourself

```bash
xcode-select --install       # first time only
./scripts/construir.sh       # creates build/Deskitty.app and build/Deskitty.dmg
node --test tests/*.test.js  # behaviour tests
```

To try the cat on any system, open `web/demo.html` in a browser.

| Folder | Contents |
| --- | --- |
| `app/` | The Mac app, in Swift: transparent window, menu and mouse handling |
| `web/` | The cat: fur (`pelaje.js`), poses (`posturas.js`), behaviour (`cerebro.js`), drawing (`dibujo.js`) and main loop (`principal.js`) |
| `tests/` | Simulations of the cat's daily life |
| `scripts/` | Build script |

The code and its comments are in Spanish.

To publish a version, push a tag such as `v1.0.0`. GitHub Actions builds the app and adds it to Releases.

## License

[MIT](LICENSE)
