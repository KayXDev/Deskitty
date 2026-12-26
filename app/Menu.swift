import Cocoa
import ServiceManagement

/// El menú del 🐱 y del clic derecho: lo más usado. Todo lo demás está en la ventana.
extension Delegado {
    func nuevoMenu() -> NSMenu {
        let menu = NSMenu()
        menu.delegate = self
        return menu
    }

    /// Se rehace al abrirlo, así las marcas siempre están al día.
    func menuNeedsUpdate(_ menu: NSMenu) {
        menu.removeAllItems()
        opcion(menu, T("Abrir Deskitty…", "Open Deskitty…"), #selector(abrirVentana))
        menu.addItem(.separator())
        opcion(menu, T("Ven aquí", "Come here"), #selector(ven))
        opcion(menu, T("Dar de comer", "Feed"), #selector(comer))
        opcion(menu, T("A dormir", "Go to sleep"), #selector(dormir))
        let jugar = submenu(menu, T("Jugar", "Play"))
        opcion(jugar, T("Pelota", "Ball"), #selector(pelota))
        opcion(jugar, T("Puntero láser", "Laser pointer"), #selector(laser))
        opcion(jugar, T("Pluma", "Feather"), orden: "{\"juguete\":\"pluma\"}")
        opcion(jugar, T("Mariposa", "Butterfly"), orden: "{\"juguete\":\"mariposa\"}")
        opcion(jugar, T("Hierba gatera", "Catnip"), orden: "{\"juguete\":\"hierba\"}")
        opcion(jugar, T("Caja de cartón", "Cardboard box"), #selector(caja))
        opcion(jugar, T("Arañar", "Scratch"), #selector(rascar))
        opcion(jugar, T("Esconderse", "Hide"), #selector(esconder))
        let trucos = submenu(menu, T("Trucos", "Tricks"))
        opcion(trucos, T("Choca", "High five"), orden: "{\"truco\":\"choca\"}")
        opcion(trucos, T("Vuelta", "Spin"), orden: "{\"truco\":\"vuelta\"}")
        opcion(trucos, T("Salto", "Jump"), orden: "{\"truco\":\"salto\"}")
        opcion(trucos, T("Panza", "Belly up"), orden: "{\"truco\":\"panza\"}")
        let foco = submenu(menu, T("Concentración", "Focus"))
        for n in [15, 25, 45, 60] { opcion(foco, "\(n) min", orden: "{\"foco\":\(n)}") }
        opcion(foco, T("Parar", "Stop"), orden: "{\"foco\":0}")
        menu.addItem(.separator())
        opcion(menu, T("Borrar arañazos", "Clear scratches"), #selector(limpiar))
        opcion(menu, T("Sonidos", "Sounds"), #selector(alternaSonido), marcado: ajustes.bool(forKey: "sonido"))
        opcion(menu, escondido ? T("Mostrar gato", "Show cat") : T("Ocultar gato", "Hide cat"), #selector(alternaOculto))
        menu.addItem(.separator())
        opcion(menu, T("Cerrar Deskitty", "Quit Deskitty"), #selector(cerrar))
    }

    private func submenu(_ menu: NSMenu, _ titulo: String) -> NSMenu {
        let i = NSMenuItem(title: titulo, action: nil, keyEquivalent: "")
        let s = NSMenu(title: titulo)
        i.submenu = s
        menu.addItem(i)
        return s
    }

    private func opcion(_ menu: NSMenu, _ titulo: String, _ accion: Selector, marcado: Bool = false) {
        let i = NSMenuItem(title: titulo, action: accion, keyEquivalent: "")
        i.target = self
        i.state = marcado ? .on : .off
        menu.addItem(i)
    }

    private func opcion(_ menu: NSMenu, _ titulo: String, orden: String) {
        let i = NSMenuItem(title: titulo, action: #selector(mandaOrden(_:)), keyEquivalent: "")
        i.target = self
        i.representedObject = orden
        menu.addItem(i)
    }

    @objc func mandaOrden(_ i: NSMenuItem) {
        if let o = i.representedObject as? String { orden(o) }
    }

    /// Si el ratón está en otra pantalla, el gato se va a esa primero.
    @objc func ven() {
        muestra(true)
        let r = NSEvent.mouseLocation
        if let p = pantalla(), !NSMouseInRect(r, p.frame, false),
           let otra = NSScreen.screens.first(where: { NSMouseInRect(r, $0.frame, false) }) {
            irA(otra, lado: r.x < otra.frame.midX ? 1 : -1)
        }
        js("ven(\(Double(r.x - zona().minX)))")
    }
    @objc func comer() { muestra(true); js("comer()") }
    @objc func pelota() { muestra(true); js("pelota()") }
    @objc func laser() { muestra(true); js("punteroLaser()") }
    @objc func caja() { muestra(true); js("caja()") }
    @objc func rascar() { muestra(true); js("rascar()") }
    @objc func esconder() { muestra(true); js("esconder()") }
    @objc func dormir() { muestra(true); js("duerme()") }
    @objc func limpiar() { js("limpiar()") }
    @objc func cerrar() { NSApp.terminate(nil) }

    @objc func alternaOculto() { muestra(escondido) }

    @objc func alternaSonido() {
        ajustes.set(!ajustes.bool(forKey: "sonido"), forKey: "sonido")
        aplicarAjustes()
    }

    @objc func alternaInicio() {
        guard #available(macOS 13.0, *) else { return }
        do {
            if SMAppService.mainApp.status == .enabled {
                try SMAppService.mainApp.unregister()
            } else {
                try SMAppService.mainApp.register()
            }
        } catch {
            NSApp.activate(ignoringOtherApps: true)
            NSAlert(error: error).runModal()
        }
    }
}
