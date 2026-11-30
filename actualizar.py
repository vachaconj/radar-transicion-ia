# -*- coding: utf-8 -*-
"""
ADN · Actualización completa (un comando).
  python actualizar.py            ingesta GitHub + grafo + Centro de Mando local
  python actualizar.py --sin-red  solo reconstruye el grafo y el portal con los datos ya descargados
  python actualizar.py --publico  versión pública (GitHub Actions): sin suscripciones de YouTube, sin Excel ni OneDrive
Genera ADN_Centro_de_Mando.html (doble clic, sin servidor) y portal/adn_grafo.json (para la versión web).
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
MOTOR = AQUI / "motor"


def run(script):
    print(f"> {script}")
    subprocess.run([sys.executable, "-I", str(MOTOR / script)], check=True)


def externos():
    """Copia los insumos que viven fuera de ADN (framework AOF e inventario) a ADN/externo/ para que el repo sea autónomo."""
    raiz = AQUI.parent
    ext = AQUI / "externo"
    for src, dst in [(raiz / "AOF" / "portal" / "aof_data.json", ext / "aof_data.json"),
                     (raiz / "01_Inventario_IA.xlsx", ext / "01_Inventario_IA.xlsx")]:
        if src.exists():
            ext.mkdir(exist_ok=True)
            if not dst.exists() or src.stat().st_mtime > dst.stat().st_mtime:
                shutil.copy2(src, dst)


def main():
    publico = "--publico" in sys.argv
    externos()
    if "--sin-red" not in sys.argv:
        if not publico:
            run("ingesta_youtube.py")
        run("ingesta_fuentes.py")
        run("ingesta_personas.py")
        run("ingesta_github.py")
        run("ingesta_radar.py")
        run("ingesta_registros.py")
    run("construir_grafo.py")
    run("radar.py")
    run("consultoria.py")
    if not publico:
        run("construir_excel_personas.py")
    datos = (AQUI / "datos" / "adn_grafo.json").read_text(encoding="utf-8")
    shutil.copy2(AQUI / "datos" / "adn_grafo.json", AQUI / "portal" / "adn_grafo.json")
    reg = AQUI / "datos" / "registros_publicos.json"
    if reg.exists():
        shutil.copy2(reg, AQUI / "portal" / "registros_publicos.json")
    plantilla = (AQUI / "portal" / "index.html").read_text(encoding="utf-8")
    js = datos.replace("</", "<\\/")
    regjs = reg.read_text(encoding="utf-8").replace("</", "<\\/") if reg.exists() else "null"
    cuerpo = plantilla.replace("<script>\n(function(){", f"<script>window.__ADN__={js};window.__REG__={regjs};</script>\n<script>\n(function(){{", 1)

    def documento(c):
        return ('<!doctype html>\n<html lang="es">\n<head>\n'
                + c.replace('<div class="wrap">', '</head>\n<body>\n<div class="wrap">', 1) + "\n</body>\n</html>\n")

    html = documento(cuerpo)  # archivo autónomo: doble clic, sin servidor
    (AQUI / "ADN_Centro_de_Mando.html").write_text(html, encoding="utf-8")
    atlas = AQUI / "portal" / "atlas.html"  # sección Atlas (página propia cargada en un iframe)
    if atlas.exists():
        shutil.copy2(atlas, AQUI / "atlas.html")
    print("OK ->", AQUI / "ADN_Centro_de_Mando.html")
    if publico:  # sitio estático para GitHub Pages: carga adn_grafo.json y registros_publicos.json por fetch
        sitio = AQUI / "sitio"
        sitio.mkdir(exist_ok=True)
        (sitio / "index.html").write_text(documento(plantilla), encoding="utf-8")
        shutil.copy2(AQUI / "datos" / "adn_grafo.json", sitio / "adn_grafo.json")
        if reg.exists():
            shutil.copy2(reg, sitio / "registros_publicos.json")
        if atlas.exists():
            shutil.copy2(atlas, sitio / "atlas.html")
        (sitio / ".nojekyll").write_text("", encoding="utf-8")
        print("OK sitio ->", sitio)
        return
    # Copia para el móvil vía OneDrive (si existe): OneDrive\IA-Dominio\ADN_Centro_de_Mando.html
    import os
    od = os.environ.get("OneDrive")
    if od and Path(od).exists():
        destino = Path(od) / "IA-Dominio"
        destino.mkdir(exist_ok=True)
        shutil.copy2(AQUI / "ADN_Centro_de_Mando.html", destino / "ADN_Centro_de_Mando.html")
        if atlas.exists():
            shutil.copy2(atlas, destino / "atlas.html")
        print("Copia en OneDrive ->", destino / "ADN_Centro_de_Mando.html")


if __name__ == "__main__":
    main()
