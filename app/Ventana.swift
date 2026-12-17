import Cocoa
import ServiceManagement
import WebKit

/// La ventana de Deskitty. El diseño está en web/panel.html; aquí se abre y se atienden sus mensajes.
extension Delegado {
    @objc func abrirVentana() {
        if ventana == nil { crearVentana() }
        NSApp.activate(ignoringOtherApps: true)
        ventana?.makeKeyAndOrderFront(nil)
    }

    private func crearVentana() {
        guard let carpeta = Bundle.main.resourceURL?.appendingPathComponent("web") else { return }
        let tamano = NSRect(x: 0, y: 0, width: 700, height: 580)
        let v = NSWindow(contentRect: tamano, styleMask: [.titled, .closable, .miniaturizable, .fullSizeContentView],
                         backing: .buffered, defer: false)
        v.title = "Deskitty"
        v.titleVisibility = .hidden
        v.titlebarAppearsTransparent = true
        v.isReleasedWhenClosed = false
        v.delegate = self
        let configuracion = WKWebViewConfiguration()
        configuracion.userContentController.add(self, name: "deskitty")
        let w = WKWebView(frame: tamano, configuration: configuracion)
        w.autoresizingMask = [.width, .height]
        w.navigationDelegate = self
        v.contentView = w
        v.center()
        w.loadFileURL(carpeta.appendingPathComponent("panel.html"), allowingReadAccessTo: carpeta)
        ventana = v
        panelWeb = w
    }

    /// Al cerrarla se libera entera, para que no gaste nada.
    func windowWillClose(_ notification: Notification) {
        panelWeb?.configuration.userContentController.removeScriptMessageHandler(forName: "deskitty")
        panelWeb = nil
        ventana = nil
    }

    /// Abrir la app otra vez, desde Aplicaciones o Spotlight, muestra la ventana.
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        abrirVentana()
        return false
    }

    func enviarEstado() {
        guard let p = panelWeb else { return }
        var estado: [String: Any] = [
            "color": ajustes.string(forKey: "color") ?? "naranja",
            "talla": ajustes.double(forKey: "talla"),
            "nombre": ajustes.string(forKey: "nombre") ?? "Gatito",
            "ventanas": ajustes.bool(forKey: "ventanas"),
            "planta": ajustes.bool(forKey: "planta"),
            "ahorro": ajustes.bool(forKey: "ahorro"),
            "descanso": ajustes.integer(forKey: "descanso"),
            "idioma": espanol ? "es" : "en"
        ]
        if #available(macOS 13.0, *) { estado["inicio"] = SMAppService.mainApp.status == .enabled }
        guard let d = try? JSONSerialization.data(withJSONObject: estado),
              let s = String(data: d, encoding: .utf8) else { return }
        p.evaluateJavaScript("estado(\(s));0", completionHandler: nil)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let texto = message.body as? String, let d = texto.data(using: .utf8),
              let m = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any] else { return }
        if let accion = m["accion"] as? String {
            switch accion {
            case "listo": enviarEstado()
            case "ven": ven()
            case "comer": comer()
            case "pelota": pelota()
            case "laser": laser()
            case "rascar": rascar()
            case "dormir": dormir()
            case "limpiar": limpiar()
            case "cerrar": cerrar()
            default: break
            }
            return
        }
        guard let clave = m["ajuste"] as? String, let valor = m["valor"] else { return }
        switch clave {
        case "color", "talla", "ventanas", "planta", "ahorro", "descanso":
            ajustes.set(valor, forKey: clave)
            aplicarAjustes()
        case "nombre":
            ajustes.set(String("\(valor)".prefix(24)), forKey: clave)
            aplicarAjustes(saludar: true)
        case "inicio":
            alternaInicio()
            enviarEstado()
        default: break
        }
    }
}
