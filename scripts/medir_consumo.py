"""Mide la CPU del gato en marcha y dibuja recursos/consumo-{claro,oscuro}.svg.

Necesita Linux y Playwright con Chromium. Suma la CPU de todos los procesos del
navegador, en % de un núcleo; repite cada medida tres veces y usa la mediana.
"""
import glob, os, pathlib, statistics, time
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
HZ = os.sysconf("SC_CLK_TCK")
ESTADOS = [("duerme", "Sleeping"), ("tumbado", "Lying down"), ("sentado", "Sitting"),
           ("lava", "Grooming"), ("anda", "Walking"), ("corre", "Running")]


def cpu():
    total = {}
    for d in glob.glob("/proc/[0-9]*"):
        try:
            if "chrom" not in os.readlink(d + "/exe"):
                continue
            campos = open(d + "/stat").read().rsplit(")", 1)[1].split()
            total[d] = (int(campos[11]) + int(campos[12])) / HZ
        except OSError:
            pass
    return total


def medir(segundos=10):
    a, t = cpu(), time.time()
    time.sleep(segundos)
    b = cpu()
    return sum(v - a.get(k, 0) for k, v in b.items()) / (time.time() - t) * 100


def grafico(datos, oscuro):
    fondo, tinta, gris, linea, barra = (("#191919", "#efefef", "#9c9c9c", "#333333", "#338ced") if oscuro
                                        else ("#ffffff", "#191919", "#666666", "#e4e4e4", "#257de0"))
    x0, ancho, tope = 190, 440, 30
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="720" height="372" viewBox="0 0 720 372" role="img" '
         f'font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif">',
         "<title>CPU use by activity: " + ", ".join(f"{n} {v:.0f}%" for n, _, v in datos) + " of one core</title>",
         f'<rect width="720" height="372" rx="10" fill="{fondo}"/>',
         f'<text x="24" y="36" font-size="18" font-weight="600" fill="{tinta}">CPU use by activity</text>',
         f'<text x="24" y="58" font-size="13" fill="{gris}">Share of one CPU core. Lower is better.</text>']
    for i, (nombre, fps, v) in enumerate(datos):
        y, w = 80 + i * 38, v / tope * ancho
        s += [f'<text x="24" y="{y + 15}" font-size="14" fill="{tinta}">{nombre}</text>',
              f'<text x="{x0 - 16}" y="{y + 15}" font-size="12" text-anchor="end" fill="{gris}">{fps} fps</text>',
              f'<path d="M{x0} {y}h{w - 4:.1f}a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-{w - 4:.1f}z" fill="{barra}"/>',
              f'<text x="{x0 + w + 8:.1f}" y="{y + 15}" font-size="14" font-weight="600" fill="{tinta}">{v:.0f}%</text>']
    s += [f'<path d="M{x0} 74v226" stroke="{linea}"/>',
          f'<text x="24" y="330" font-size="12" fill="{gris}">Whole browser process, median of 3 runs. Headless Chromium on a 2-core Linux server</text>',
          f'<text x="24" y="348" font-size="12" fill="{gris}">without a GPU, mouse still, one cat. Not measured on a Mac.</text>', "</svg>"]
    (RAIZ / f"recursos/consumo-{'oscuro' if oscuro else 'claro'}.svg").write_text("\n".join(s) + "\n")


with sync_playwright() as p:
    navegador = p.chromium.launch()
    pagina = navegador.new_page(viewport={"width": 1440, "height": 815}, device_scale_factor=2)
    pagina.goto((RAIZ / "web/gato.html").as_uri())
    datos = []
    for estado, nombre in ESTADOS:
        # al andar y correr va y viene sin parar, así que los giros también cuentan
        pagina.evaluate("""e=>{clearInterval(window.iv);x=300;y=0;enc=null;obj=1300;luego=null;seguir='';pon(e,1e9);
          if(e=='anda'||e=='corre')window.iv=setInterval(()=>{if(est!=e||Math.abs(obj-x)<60){obj=x>700?100:1340;est=e;fin=1e9;t=0}},100)}""", estado)
        time.sleep(3)
        n, t = pagina.evaluate("cuadros"), time.time()
        v = statistics.median(medir() for _ in range(3))
        fps = round((pagina.evaluate("cuadros") - n) / (time.time() - t))
        datos.append((nombre, fps, v))
        print(f"{nombre:12} {fps:3} fps  {v:5.1f} %", flush=True)
    navegador.close()
for oscuro in (False, True):
    grafico(datos, oscuro)
