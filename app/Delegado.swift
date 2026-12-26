import Cocoa
import WebKit

/// Capa invisible que recibe los clics cuando el ratón está sobre el gato.
final class Capa: NSView {
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { return true }
}

final class Delegado: NSObject, NSApplicationDelegate, WKNavigationDelegate, NSMenuDelegate,
    NSWindowDelegate, WKScriptMessageHandler {
    var panel: NSPanel!
    var web: WKWebView!
    var icono: NSStatusItem!
    var ventana: NSWindow?      // la ventana de Deskitty, ver Ventana.swift
    var panelWeb: WKWebView?
    var reloj: Timer?
    var cargado = false
    var pantallaApagada = false
    var escondido = false       // lo has ocultado tú, desde el menú o la ventana
    var proximoRepaso = Date.distantPast
    var ventanasAntes = ""
    var vecinasAntes = ""
    let ajustes = UserDefaults.standard
    let prueba = CommandLine.arguments.contains("--autoprueba")
    let espanol = (Locale.preferredLanguages.first ?? "en").hasPrefix("es")

    func T(_ es: String, _ en: String) -> String { return espanol ? es : en }

    // MARK: - Pantallas: el gato vive en una y puede pasar andando a la de al lado

    func numero(_ p: NSScreen) -> Int {
        return (p.deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? NSNumber)?.intValue ?? 0
    }

    /// La pantalla del gato: la última en la que estuvo, o la principal si ya no está conectada.
    func pantalla() -> NSScreen? {
        let n = ajustes.integer(forKey: "pantalla")
        return NSScreen.screens.first { numero($0) == n } ?? NSScreen.screens.first
    }

    /// Zona útil de la pantalla del gato: sin la barra de menús ni el Dock.
    func zona() -> NSRect {
        return pantalla()?.visibleFrame ?? NSRect(x: 0, y: 0, width: 800, height: 600)
    }

    /// La pantalla pegada a la izquierda (-1) o a la derecha (1), si la hay.
    func vecina(_ lado: Int) -> NSScreen? {
        guard let p = pantalla(), lado == 1 || lado == -1 else { return nil }
        let f = p.frame
        return NSScreen.screens.first { o in
            let g = o.frame
            let pegada = lado > 0 ? abs(g.minX - f.maxX) < 2 : abs(f.minX - g.maxX) < 2
            return o != p && pegada && g.minY < f.maxY && g.maxY > f.minY
        }
    }

    /// Lleva al gato a otra pantalla; entra andando en el sentido de lado (1 hacia la derecha).
    func irA(_ p: NSScreen, lado: Int) {
        ajustes.set(numero(p), forKey: "pantalla")
        panel.setFrame(zona(), display: true)
        ventanasAntes = ""
        vecinasAntes = ""
        proximoRepaso = .distantPast
        js("llega(\(lado))")
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        ajustes.register(defaults: ["color": "naranja", "nombre": "Gatito", "cuello": "nada", "gorro": false,
                                    "dos": false, "color2": "siames", "nombre2": "Luna", "cuello2": "nada", "gorro2": false,
                                    "talla": 0.85, "ventanas": true, "planta": true, "sonido": true, "ahorro": false,
                                    "descanso": 0, "carino": 0,
                                    // en JSON: "mas" lo escribe la ventana (web/panel.js) y "vida" el gato (web/vida.js)
                                    "mas": "", "vida": ""])
        crearPanel()
        crearIcono()

        let centro = NSWorkspace.shared.notificationCenter
        centro.addObserver(self, selector: #selector(apagada), name: NSWorkspace.screensDidSleepNotification, object: nil)
        centro.addObserver(self, selector: #selector(encendida), name: NSWorkspace.screensDidWakeNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(cambiaEnergia),
                                               name: Notification.Name.NSProcessInfoPowerStateDidChange, object: nil)

        guard let carpeta = Bundle.main.resourceURL?.appendingPathComponent("web") else {
            NSApp.terminate(nil)
            return
        }
        web.loadFileURL(carpeta.appendingPathComponent("gato.html"), allowingReadAccessTo: carpeta)
        panel.orderFrontRegardless()
        if prueba { perform(#selector(falloPrueba), with: nil, afterDelay: 40) }
    }

    private func crearPanel() {
        let marco = zona()
        panel = NSPanel(contentRect: marco, styleMask: [.borderless, .nonactivatingPanel],
                        backing: .buffered, defer: false)
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.level = .floating
        panel.hidesOnDeactivate = false
        panel.ignoresMouseEvents = true
        panel.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]

        let base = NSView(frame: NSRect(origin: .zero, size: marco.size))
        let configuracion = WKWebViewConfiguration()
        configuracion.mediaTypesRequiringUserActionForPlayback = []   // para que pueda maullar sin tocar la página
        configuracion.userContentController.add(self, name: "deskitty")
        web = WKWebView(frame: base.bounds, configuration: configuracion)
        web.autoresizingMask = [.width, .height]
        web.setValue(false, forKey: "drawsBackground")
        web.navigationDelegate = self
        let capa = Capa(frame: base.bounds)
        capa.autoresizingMask = [.width, .height]
        base.addSubview(web)
        base.addSubview(capa)
        panel.contentView = base
        capa.menu = nuevoMenu()
    }

    private func crearIcono() {
        icono = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        icono.button?.title = "🐱"
        icono.menu = nuevoMenu()
    }

    // MARK: - Comunicación con el gato (web/principal.js)

    func js(_ codigo: String) {
        web.evaluateJavaScript(codigo + ";0", completionHandler: nil)
    }

    /// Todos los ajustes en un objeto, para el gato (configura) y para la ventana (estado).
    func estado(_ extra: [String: Any] = [:]) -> String {
        var e: [String: Any] = ["idioma": espanol ? "es" : "en"]
        for clave in ["color", "nombre", "cuello", "color2", "nombre2", "cuello2", "mas", "vida"] { e[clave] = ajustes.string(forKey: clave) ?? "" }
        for clave in ["gorro", "gorro2", "dos", "ventanas", "planta", "sonido", "ahorro"] { e[clave] = ajustes.bool(forKey: clave) }
        for clave in ["talla", "carino"] { e[clave] = ajustes.double(forKey: clave) }
        e["descanso"] = ajustes.integer(forKey: "descanso")
        for (clave, valor) in extra { e[clave] = valor }
        guard let d = try? JSONSerialization.data(withJSONObject: e),
              let s = String(data: d, encoding: .utf8) else { return "{}" }
        return s
    }

    /// saluda: 0 nadie, 1 el primer gato, 2 el segundo.
    func aplicarAjustes(saluda: Int = 0) {
        let ahorro = ajustes.bool(forKey: "ahorro") || ProcessInfo.processInfo.isLowPowerModeEnabled
        js("configura(\(estado(["saluda": saluda, "ahorro": ahorro])))")
        ventanasAntes = ""
        vecinasAntes = ""
        proximoRepaso = .distantPast
        enviarEstado()
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard webView === web else { return }
        cargado = true
        aplicarAjustes(saluda: 1)
        programar(0.1)
        if prueba {
            perform(#selector(hacerPrueba), with: nil, afterDelay: 4)
        } else if !ajustes.bool(forKey: "visto") {
            ajustes.set(true, forKey: "visto")
            abrirVentana()
        }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        if webView === web { cargado = false }
        webView.reload()
    }

    // MARK: - Reloj: va rápido cerca del gato y despacio el resto del tiempo

    func programar(_ segundos: Double) {
        reloj?.invalidate()
        let r = Timer(timeInterval: segundos, target: self, selector: #selector(paso), userInfo: nil, repeats: false)
        r.tolerance = segundos * 0.15
        RunLoop.main.add(r, forMode: .common)
        reloj = r
    }

    @objc func paso() {
        if escondido && !prueba {
            programar(2)
            guard cargado, !pantallaApagada else { return }
            web.evaluateJavaScript("toca()") { resultado, _ in   // ¿tiene algún recordatorio que darte?
                if self.escondido, (resultado as? NSNumber)?.intValue == 1 { self.muestra(true) }
            }
            return
        }
        guard cargado, !pantallaApagada, prueba || panel.occlusionState.contains(.visible) else {
            programar(1)
            return
        }
        let marco = zona()
        if panel.frame != marco { panel.setFrame(marco, display: true) }
        let v = "\(vecina(-1) != nil),\(vecina(1) != nil)"
        if v != vecinasAntes {
            vecinasAntes = v
            js("vecinas(\(v))")
        }
        let raton = NSEvent.mouseLocation
        let pulsado = (NSEvent.pressedMouseButtons & 1) == 1
        let mx = Double(raton.x - marco.minX), my = Double(raton.y - marco.minY)
        web.evaluateJavaScript("raton(\(mx),\(my),\(pulsado),\(sinTocar()))") { resultado, _ in
            let n = (resultado as? NSNumber)?.intValue ?? 100
            let captura = n >= 10000
            if self.panel.ignoresMouseEvents == captura { self.panel.ignoresMouseEvents = !captura }
            self.mirarVentanas(cada: (n % 10000) >= 1000 ? 0.25 : 1.5)
            self.programar(Double(max(16, n % 1000)) / 1000)
        }
    }

    /// Segundos desde la última vez que usaste el teclado o el ratón. Nunca qué has pulsado.
    func sinTocar() -> Double {
        guard let cualquiera = CGEventType(rawValue: ~0) else { return 0 }
        return CGEventSource.secondsSinceLastEventType(.combinedSessionState, eventType: cualquiera)
    }

    /// Muestra u oculta el gato a petición tuya.
    func muestra(_ si: Bool) {
        guard escondido == si else { return }
        escondido = !si
        if si { panel.orderFrontRegardless() } else { panel.orderOut(nil) }
        programar(0.05)
        enviarEstado()
    }

    /// Pasa al gato una orden en JSON: jugar, trucos, concentración o recordatorios (ver orden en web/vida.js).
    func orden(_ o: String) {
        if o.contains("\"truco\"") || o.contains("\"juguete\"") { muestra(true) }
        js("orden(\(o))")
    }

    /// Solo lee la posición y el tamaño de las ventanas; no necesita permisos ni ve su contenido.
    func mirarVentanas(cada segundos: Double) {
        guard ajustes.bool(forKey: "ventanas"), Date() >= proximoRepaso else { return }
        proximoRepaso = Date().addingTimeInterval(segundos)
        let opciones: CGWindowListOption = [.optionOnScreenOnly, .excludeDesktopElements]
        guard let lista = CGWindowListCopyWindowInfo(opciones, kCGNullWindowID) as? [[String: Any]],
              let principal = NSScreen.screens.first else { return }
        let marco = zona()
        var partes: [String] = []
        for v in lista {
            guard (v[kCGWindowLayer as String] as? Int) == 0,
                  (v[kCGWindowAlpha as String] as? Double ?? 1) > 0.1,
                  let id = v[kCGWindowNumber as String] as? Int,
                  let caja = v[kCGWindowBounds as String] as? [String: Any],
                  let r = CGRect(dictionaryRepresentation: caja as CFDictionary),
                  r.width > 200, r.height > 80 else { continue }
            let x = Int(r.minX - marco.minX)
            let arriba = Int(principal.frame.height - r.minY - marco.minY)
            partes.append("[\(id),\(x),\(arriba),\(Int(r.width)),\(Int(r.height))]")
        }
        let texto = partes.joined(separator: ",")
        if texto != ventanasAntes {
            ventanasAntes = texto
            js("ventanas([\(texto)])")
        }
    }

    @objc func apagada() { pantallaApagada = true }
    @objc func encendida() { pantallaApagada = false; programar(0.1) }

    @objc func cambiaEnergia() {
        DispatchQueue.main.async { if self.cargado { self.aplicarAjustes() } }
    }

    // MARK: - Autoprueba (la usa GitHub Actions): Deskitty --autoprueba

    @objc func falloPrueba() {
        print("FALLO: el gato no ha cargado a tiempo")
        exit(1)
    }

    @objc func hacerPrueba() {
        web.evaluateJavaScript("autoprueba()") { resultado, error in
            let texto = (resultado as? String) ?? "error: \(String(describing: error))"
            print("AUTOPRUEBA \(texto) visible=\(self.panel.occlusionState.contains(.visible))")
            exit(texto.contains("\"ok\":true") ? 0 : 1)
        }
    }
}
