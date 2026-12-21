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
        opcion(menu, T("Lanzar pelota", "Throw ball"), #selector(pelota))
        opcion(menu, T("Puntero láser", "Laser pointer"), #selector(laser))
        opcion(menu, T("Caja de cartón", "Cardboard box"), #selector(caja))
        opcion(menu, T("Arañar", "Scratch"), #selector(rascar))
        opcion(menu, T("Esconderse", "Hide"), #selector(esconder))
        opcion(menu, T("A dormir", "Go to sleep"), #selector(dormir))
        menu.addItem(.separator())
        opcion(menu, T("Borrar arañazos", "Clear scratches"), #selector(limpiar))
        opcion(menu, T("Sonidos", "Sounds"), #selector(alternaSonido), marcado: ajustes.bool(forKey: "sonido"))
        menu.addItem(.separator())
        opcion(menu, T("Cerrar Deskitty", "Quit Deskitty"), #selector(cerrar))
    }

    private func opcion(_ menu: NSMenu, _ titulo: String, _ accion: Selector, marcado: Bool = false) {
        let i = NSMenuItem(title: titulo, action: accion, keyEquivalent: "")
        i.target = self
        i.state = marcado ? .on : .off
        menu.addItem(i)
    }

    /// Si el ratón está en otra pantalla, el gato se va a esa primero.
    @objc func ven() {
        let r = NSEvent.mouseLocation
        if let p = pantalla(), !NSMouseInRect(r, p.frame, false),
           let otra = NSScreen.screens.first(where: { NSMouseInRect(r, $0.frame, false) }) {
            irA(otra, lado: r.x < otra.frame.midX ? 1 : -1)
        }
        js("ven(\(Double(r.x - zona().minX)))")
    }
    @objc func comer() { js("comer()") }
    @objc func pelota() { js("pelota()") }
    @objc func laser() { js("punteroLaser()") }
    @objc func caja() { js("caja()") }
    @objc func rascar() { js("rascar()") }
    @objc func esconder() { js("esconder()") }
    @objc func dormir() { js("duerme()") }
    @objc func limpiar() { js("limpiar()") }
    @objc func cerrar() { NSApp.terminate(nil) }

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
