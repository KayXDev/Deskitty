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
        let tamano = NSRect(x: 0, y: 0, width: 680, height: 500)
        let v = NSWindow(contentRect: tamano, styleMask: [.titled, .closable, .miniaturizable, .fullSizeContentView],
                         backing: .buffered, defer: false)
        v.title = "Deskitty"
        v.titleVisibility = .hidden
        v.titlebarAppearsTransparent = true
        v.isReleasedWhenClosed = false
        v.delegate = self
        v.appearance = NSAppearance(named: .darkAqua)
        v.backgroundColor = NSColor(red: 0.157, green: 0.125, blue: 0.224, alpha: 1)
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
        var extra: [String: Any] = ["oculto": escondido]
        if #available(macOS 13.0, *) { extra["inicio"] = SMAppService.mainApp.status == .enabled }
        p.evaluateJavaScript("estado(\(estado(extra)));0", completionHandler: nil)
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
            case "caja": caja()
            case "rascar": rascar()
            case "esconder": esconder()
            case "dormir": dormir()
            case "limpiar": limpiar()
            case "cerrar": cerrar()
            case "oculta": alternaOculto()
            case "cruza":   // el gato ha salido por un lado de la pantalla
                if let lado = m["lado"] as? Int, let otra = vecina(lado) { irA(otra, lado: lado) }
            default: break
            }
            return
        }
        if let o = m["orden"] as? [String: Any] {
            if let d = try? JSONSerialization.data(withJSONObject: o), let s = String(data: d, encoding: .utf8) { orden(s) }
            return
        }
        guard let clave = m["ajuste"] as? String, let valor = m["valor"] else { return }
        switch clave {
        case "color", "color2", "cuello", "cuello2", "gorro", "gorro2", "talla", "ventanas", "planta",
             "sonido", "ahorro", "descanso", "mas":
            ajustes.set(valor, forKey: clave)
            aplicarAjustes()
        case "nombre", "nombre2":
            ajustes.set(String("\(valor)".prefix(24)), forKey: clave)
            aplicarAjustes(saluda: clave == "nombre" ? 1 : 2)
        case "dos":
            ajustes.set(valor, forKey: clave)
            aplicarAjustes(saluda: ajustes.bool(forKey: "dos") ? 2 : 0)
        case "carino", "vida":   // los manda el propio gato
            ajustes.set(valor, forKey: clave)
            enviarEstado()
        case "inicio":
            alternaInicio()
            enviarEstado()
        default: break
        }
    }
}
