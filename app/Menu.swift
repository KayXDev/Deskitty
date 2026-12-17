import Cocoa
import ServiceManagement

extension Delegado {
    func nuevoMenu() -> NSMenu {
        let menu = NSMenu()
        menu.delegate = self
        return menu
    }

    /// El menú se rehace al abrirlo, así las marcas siempre están al día.
    func menuNeedsUpdate(_ menu: NSMenu) {
        menu.removeAllItems()
        let nombre = NSMenuItem(title: ajustes.string(forKey: "nombre") ?? "Gatito", action: nil, keyEquivalent: "")
        nombre.isEnabled = false
        menu.addItem(nombre)
        menu.addItem(.separator())
        opcion(menu, T("Ven aquí", "Come here"), #selector(ven))
        opcion(menu, T("Dar de comer", "Feed"), #selector(comer))
        opcion(menu, T("Lanzar pelota", "Throw ball"), #selector(pelota))
        opcion(menu, T("Puntero láser", "Laser pointer"), #selector(laser))
        opcion(menu, T("Arañar", "Scratch"), #selector(rascar))
        opcion(menu, T("Borrar arañazos", "Clear scratches"), #selector(limpiar))
        opcion(menu, T("A dormir", "Go to sleep"), #selector(dormir))
        menu.addItem(.separator())

        let color = ajustes.string(forKey: "color") ?? "naranja"
        submenu(menu, "Color", [("naranja", T("Naranja", "Orange")), ("gris", T("Gris", "Grey")),
                                ("negro", T("Negro", "Black")), ("blanco", T("Blanco", "White"))]
            .map { ($0.1, $0.0 as Any, $0.0 == color) }, #selector(cambiaColor(_:)))
        let talla = ajustes.double(forKey: "talla")
        submenu(menu, T("Tamaño", "Size"), [(0.6, T("Pequeño", "Small")), (0.85, T("Mediano", "Medium")),
                                            (1.25, T("Grande", "Large"))]
            .map { ($0.1, NSNumber(value: $0.0) as Any, abs($0.0 - talla) < 0.01) }, #selector(cambiaTalla(_:)))
        let descanso = ajustes.integer(forKey: "descanso")
        submenu(menu, T("Recordar descanso", "Break reminder"), [0, 25, 45, 60]
            .map { ($0 == 0 ? T("Nunca", "Never") : T("Cada \($0) min", "Every \($0) min"),
                    NSNumber(value: $0) as Any, $0 == descanso) }, #selector(cambiaDescanso(_:)))
        opcion(menu, T("Cambiar nombre…", "Rename…"), #selector(cambiaNombre))
        menu.addItem(.separator())

        opcion(menu, T("Subir a las ventanas", "Climb on windows"), #selector(alternaVentanas),
               marcado: ajustes.bool(forKey: "ventanas"))
        opcion(menu, T("Mostrar planta", "Show plant"), #selector(alternaPlanta),
               marcado: ajustes.bool(forKey: "planta"))
        opcion(menu, T("Ahorro de energía", "Energy saver"), #selector(alternaAhorro),
               marcado: ajustes.bool(forKey: "ahorro"))
        if #available(macOS 13.0, *) {
            opcion(menu, T("Abrir al iniciar sesión", "Open at login"), #selector(alternaInicio),
                   marcado: SMAppService.mainApp.status == .enabled)
        }
        menu.addItem(.separator())
        opcion(menu, T("Cerrar Deskitty", "Quit Deskitty"), #selector(cerrar))
    }

    private func opcion(_ menu: NSMenu, _ titulo: String, _ accion: Selector, valor: Any? = nil, marcado: Bool = false) {
        let i = NSMenuItem(title: titulo, action: accion, keyEquivalent: "")
        i.target = self
        i.representedObject = valor
        i.state = marcado ? .on : .off
        menu.addItem(i)
    }

    private func submenu(_ menu: NSMenu, _ titulo: String, _ filas: [(String, Any, Bool)], _ accion: Selector) {
        let sub = NSMenu()
        for (texto, valor, marcado) in filas { opcion(sub, texto, accion, valor: valor, marcado: marcado) }
        let i = NSMenuItem(title: titulo, action: nil, keyEquivalent: "")
        i.submenu = sub
        menu.addItem(i)
    }

    @objc func ven() { js("ven(\(Double(NSEvent.mouseLocation.x - zona().minX)))") }
    @objc func comer() { js("comer()") }
    @objc func pelota() { js("pelota()") }
    @objc func laser() { js("punteroLaser()") }
    @objc func rascar() { js("rascar()") }
    @objc func limpiar() { js("limpiar()") }
    @objc func dormir() { js("duerme()") }
    @objc func cerrar() { NSApp.terminate(nil) }

    @objc func cambiaColor(_ i: NSMenuItem) { guarda(i.representedObject, "color") }
    @objc func cambiaTalla(_ i: NSMenuItem) { guarda(i.representedObject, "talla") }
    @objc func cambiaDescanso(_ i: NSMenuItem) { guarda(i.representedObject, "descanso") }
    @objc func alternaVentanas() { guarda(!ajustes.bool(forKey: "ventanas"), "ventanas") }
    @objc func alternaPlanta() { guarda(!ajustes.bool(forKey: "planta"), "planta") }
    @objc func alternaAhorro() { guarda(!ajustes.bool(forKey: "ahorro"), "ahorro") }

    private func guarda(_ valor: Any?, _ clave: String) {
        ajustes.set(valor, forKey: clave)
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

    @objc func cambiaNombre() {
        let aviso = NSAlert()
        aviso.messageText = T("¿Cómo se llama tu gato?", "What's your cat's name?")
        aviso.addButton(withTitle: T("Guardar", "Save"))
        aviso.addButton(withTitle: T("Cancelar", "Cancel"))
        let campo = NSTextField(frame: NSRect(x: 0, y: 0, width: 220, height: 24))
        campo.stringValue = ajustes.string(forKey: "nombre") ?? ""
        aviso.accessoryView = campo
        aviso.window.initialFirstResponder = campo
        NSApp.activate(ignoringOtherApps: true)
        guard aviso.runModal() == .alertFirstButtonReturn else { return }
        let nuevo = String(campo.stringValue.trimmingCharacters(in: .whitespacesAndNewlines).prefix(24))
        guard !nuevo.isEmpty else { return }
        ajustes.set(nuevo, forKey: "nombre")
        aplicarAjustes(saludar: true)
    }
}
