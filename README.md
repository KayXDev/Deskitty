<p align="center"><img src="recursos/icono.png" width="128" alt=""></p>
<h1 align="center">Deskitty</h1>
<p align="center">A fluffy cat that lives on your desktop. For Mac, with Windows in beta.</p>
<p align="center"><img src="recursos/vista_previa.gif" width="640" alt="An orange cat in a Christmas hat walks over to a Siamese, jumps into a cardboard box and peeks out from behind a window"></p>

## What it does

- **Lives on your screen.** It walks above the Dock or the taskbar, sits, grooms, yawns, stretches and naps.
- **Travels between screens.** With more than one display, it walks off the edge of one and comes in on the next. **Come here** brings it to the screen where your pointer is, and it remembers where it was.
- **Climbs your windows.** It jumps onto them and walks along the top edge. Move the window and the cat goes with it; close it and the cat falls.
- **Hides behind them.** It slips behind a window and peeks out, from the side or over the top.
- **Scratches them, too.** Claws out, chips flying. Scratches build up and follow the window until you clear them.
- **Plays.** It chases the cursor, a ball or a laser pointer, leaps at a feather on a string, stalks butterflies, goes silly with catnip and can't resist a cardboard box.
- **Has moods.** It gets hungry, sleepy and bored as the hours go by, and acts on it. It never falls ill or dies, even if you forget about it.
- **Has a personality.** Calm, playful, cuddly or naughty: you choose.
- **Learns tricks.** High five, spin, jump and belly up. It gets better with practice.
- **Does cat things.** It sits like a loaf, kneads while you type, shows its belly if it trusts you and tears around for no reason.
- **Knocks things over.** There is a cactus on one of your windows. It won't stay there.
- **Has a friend.** Add a second cat: they greet each other, play chase and nap side by side.
- **Grows fond of you.** Pet, feed and play with it, and it will greet you when you come back, sleep next to your cursor and bring you gifts.
- **Purrs and meows.** Softly. You can change the volume or turn it off.

It also helps you through the day, if you want it to:

- **Focus timer.** Pick 15, 25, 45 or 60 minutes. Your cat lies down and leaves you alone until the time is up.
- **Reminders.** Once or every day. Your cat walks over and tells you. If you are away, it waits until you are back.
- **Breaks and water.** It reminds you to stretch and to drink, counting only the time you spend at the computer.

An **album** keeps your days together, meals, naps and twelve achievements.

<p align="center"><img src="recursos/ventana.png" width="640" alt="The Deskitty settings window, dark, with a sidebar. My cats shows a portrait, name, affection, needs, coats and eye colours"></p>

<p align="center"><img src="recursos/posturas.png" width="640" alt="Six cats: one like a loaf, one kneading in a flower, one belly up, one giving a high five in a crown, one walking in heart-shaped glasses and one sitting in a witch hat"></p>

Choose from eleven coats (orange, grey, black, white, Siamese, calico, tabby, cream, silver, tortoiseshell and panther), six eye colours and three sizes. Add a hat, glasses, and a collar, bow tie or scarf, and give each cat a name. On Christmas, Halloween, New Year and your anniversary it dresses up by itself, unless you turn that off. The app is in English or Spanish, depending on your system's language.

Everything is in the Deskitty window: open the app again, or click its icon in the menu bar (Mac) or the system tray (Windows). Right-click the cat for a menu with the things you will use most. You can hide the cat from there, too: it only comes back when you ask, or to give you a reminder.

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
  <img src="recursos/consumo-claro.svg" width="720" alt="CPU use as a share of one core: sleeping 5%, lying down 6%, sitting 11%, grooming 10%, walking 18%, running 23%">
</picture>

The numbers come from a server without a graphics card, so they are useful for comparing activities, not for predicting what your computer will show. To check yours, look for Deskitty in Activity Monitor or Task Manager.

How it keeps the load down:

- The cat moves at 60 frames per second. At rest it drops to about 20 when it sits and 10 when it sleeps, and goes a little faster while you move the mouse.
- Every step of its walk is drawn hair by hair once, then reused.
- With two cats, each one is redrawn at its own pace: one can sleep while the other runs.
- It pauses when the display is off and falls asleep when you leave the mouse alone.
- It follows Low Power Mode on Mac and battery saver on Windows, and there is an **Energy saver** option in the menu.

## Privacy

Deskitty sends nothing over the network and asks for no permissions. Your settings, reminders and album stay on your computer. To climb windows it reads their position and size, never their contents. To know whether you are there it asks the system how long ago you last used the keyboard or mouse, never what you typed.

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
| `web/` | The cat: fur (`pelaje.js`), poses (`posturas.js`), behaviour (`cerebro.js`), needs, album, focus and reminders (`vida.js`), toys (`juguetes.js`), hats and glasses (`ropa.js`), drawing (`dibujo.js`), sounds (`sonido.js`), main loop (`principal.js`) and the settings window (`panel.*`) |
| `tests/` | Simulations of the cat's daily life |
| `scripts/` | Build scripts and CPU measurement (`medir_consumo.py`) |

The code and its comments are in Spanish.

To publish a version, push a tag such as `v1.0.0`. GitHub Actions builds both apps and adds them to Releases.

## License

[MIT](LICENSE). `windows/WebView2Loader.dll` is from Microsoft and has [its own license](windows/WebView2Loader-LICENSE.txt).
