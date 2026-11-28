# -*- coding: utf-8 -*-
"""
ADN · Ingesta de YouTube (fuente viva nº 2).

Lee el feed RSS público de cada canal configurado en datos/canales_youtube.json (no necesita cuenta
ni clave de API) y guarda los videos de los últimos 21 días en datos/youtube_snapshot.json,
etiquetados por categoría de canal y por tema del framework (heurística sobre el título).
"""
import json
import re
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

AQUI = Path(__file__).resolve().parent
DATOS = AQUI.parent / "datos"
CFG = DATOS / "canales_youtube.json"
SNAP = DATOS / "youtube_snapshot.json"
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015",
      "media": "http://search.yahoo.com/mrss/"}
DIAS = 21
TEMAS = [  # (patrón en el título, tema)
    (r"agent|agente|swarm|enjambre|orchestr|orquest|mcp|a2a|codex|claude code|copilot", "Agentes"),
    (r"gpt|claude|gemini|grok|kimi|qwen|deepseek|llama|model|modelo|opus|sonnet|fable|mythos|llm", "Modelos"),
    (r"gpu|chip|nvidia|tpu|data ?cent|centro de datos|compute|cómputo|energ|nuclear|rubin|blackwell|fábrica|factor", "Cómputo"),
    (r"safety|segur|align|risk|riesgo|regul|ley|policy|ética|ethic", "Seguridad y política"),
    (r"robot|humanoid|física|physical|world model", "Robótica"),
    (r"invest|inversi|startup|funding|vc|valuation|ipo|mercado|market|econom", "Economía e inversión"),
    (r"science|ciencia|research|investigación|math|matem|biolog|drug|fármaco", "Ciencia"),
    (r"agi|asi|superintelig|superintellig|singularit|rsi|self-improv|auto-mejora", "AGI y superinteligencia"),
]


def tema(titulo):
    t = titulo.lower()
    return [n for p, n in TEMAS if re.search(p, t)][:3]


def main():
    cfg = json.loads(CFG.read_text(encoding="utf-8"))
    limite = datetime.now(timezone.utc) - timedelta(days=DIAS)
    videos, canales, errores = [], [], []
    for cat, lista in cfg.items():
        if cat.startswith("_"):
            continue
        for handle, cid, nombre in lista:
            url = f"https://www.youtube.com/feeds/videos.xml?channel_id={cid}"
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "IA-Dominio-ADN"})
                with urllib.request.urlopen(req, timeout=30) as r:
                    raiz = ET.fromstring(r.read())
                n = 0
                for e in raiz.findall("a:entry", NS):
                    pub = e.findtext("a:published", default="", namespaces=NS)
                    try:
                        fecha = datetime.fromisoformat(pub.replace("Z", "+00:00"))
                    except ValueError:
                        continue
                    if fecha < limite:
                        continue
                    titulo = e.findtext("a:title", default="", namespaces=NS)
                    vid = e.findtext("yt:videoId", default="", namespaces=NS)
                    stats = e.find("media:group/media:community/media:statistics", NS)
                    vistas = int(stats.get("views", 0)) if stats is not None else 0
                    videos.append({"id": vid, "titulo": titulo, "canal": nombre, "handle": handle, "categoria": cat,
                                   "fecha": fecha.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
                                   "vistas": vistas, "url": f"https://www.youtube.com/watch?v={vid}", "temas": tema(titulo)})
                    n += 1
                canales.append({"canal": nombre, "handle": handle, "categoria": cat, "recientes": n})
            except Exception as ex:
                errores.append(f"{nombre}: {ex}")
                canales.append({"canal": nombre, "handle": handle, "categoria": cat, "recientes": 0, "error": True})
            time.sleep(0.3)
    videos.sort(key=lambda v: v["fecha"], reverse=True)
    snap = {"generado": datetime.now(timezone.utc).isoformat(timespec="seconds"), "dias": DIAS,
            "canales": canales, "videos": videos, "errores": errores}
    SNAP.write_text(json.dumps(snap, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"OK {len(canales)} canales, {len(videos)} videos en {DIAS} días, errores={len(errores)} -> {SNAP}")
    for e in errores[:5]:
        print("  ", e)


if __name__ == "__main__":
    main()
