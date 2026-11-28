# -*- coding: utf-8 -*-
"""
ADN · Ingesta de fuentes oficiales (iteración 2).

  Hugging Face Hub   modelos en tendencia + últimos de los laboratorios abiertos      (API pública)
  arXiv              papers recientes de agentes y sistemas multiagente               (API pública)
  Epoch AI           modelos de frontera y cómputo de entrenamiento                   (CSV abierto, CC BY)
  METR               publicaciones                                                     (RSS)
  NVIDIA             blog técnico y blog corporativo                                   (RSS/Atom)
  Laboratorios       OpenAI, Google DeepMind, Google AI, Microsoft Research,
                     Hugging Face, MCP, Linux Foundation (RSS) y Anthropic (página de noticias)

Cada fuente es independiente: si una falla, se conservan sus datos anteriores.
Salida: datos/fuentes_snapshot.json
"""
import csv
import html
import io
import json
import re
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

AQUI = Path(__file__).resolve().parent
DATOS = AQUI.parent / "datos"
SNAP = DATOS / "fuentes_snapshot.json"
UA = {"User-Agent": "Mozilla/5.0 (IA-Dominio-ADN)"}
AHORA = datetime.now(timezone.utc)

HF_AUTORES = ["deepseek-ai", "Qwen", "moonshotai", "zai-org", "MiniMaxAI", "nvidia", "meta-llama", "google",
              "mistralai", "openai", "microsoft", "XiaomiMiMo", "meituan-longcat", "inclusionAI", "stepfun-ai",
              "tencent", "baidu", "allenai", "ibm-granite", "thinkingmachines"]
RSS = {
    "OpenAI": "https://openai.com/news/rss.xml",
    "Google DeepMind": "https://deepmind.google/blog/rss.xml",
    "Google AI": "https://blog.google/technology/ai/rss/",
    "Microsoft Research": "https://www.microsoft.com/en-us/research/feed/",
    "Hugging Face": "https://huggingface.co/blog/feed.xml",
    "Model Context Protocol": "https://blog.modelcontextprotocol.io/index.xml",
    "Linux Foundation": "https://www.linuxfoundation.org/blog/rss.xml",
    "NVIDIA Technical Blog": "https://developer.nvidia.com/blog/feed/",
    "NVIDIA Blog": "https://blogs.nvidia.com/feed/",
    "METR": "https://metr.org/feed.xml",
}
CATEGORIA_RSS = {"NVIDIA Technical Blog": "NVIDIA", "NVIDIA Blog": "NVIDIA", "METR": "METR"}


def bajar(url, timeout=40):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def fecha_iso(txt):
    if not txt:
        return ""
    txt = txt.strip()
    for f in (lambda s: datetime.fromisoformat(s.replace("Z", "+00:00")), parsedate_to_datetime):
        try:
            d = f(txt)
            if d.tzinfo is None:
                d = d.replace(tzinfo=timezone.utc)
            return d.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        except Exception:
            continue
    return ""


def limpiar(s, n=260):
    s = re.sub(r"<[^>]+>", " ", html.unescape(s or ""))
    return re.sub(r"\s+", " ", s).strip()[:n]


def parse_feed(data, fuente, max_items=15):
    raiz = ET.fromstring(data)
    out = []
    if raiz.tag.endswith("rss") or raiz.find("channel") is not None:
        for it in raiz.iter("item"):
            out.append({"fuente": fuente, "titulo": limpiar(it.findtext("title"), 200), "url": (it.findtext("link") or "").strip(),
                        "fecha": fecha_iso(it.findtext("pubDate") or it.findtext("{http://purl.org/dc/elements/1.1/}date")),
                        "resumen": limpiar(it.findtext("description"))})
    else:
        ns = "{http://www.w3.org/2005/Atom}"
        for e in raiz.iter(ns + "entry"):
            link = e.find(ns + "link")
            out.append({"fuente": fuente, "titulo": limpiar(e.findtext(ns + "title"), 200),
                        "url": link.get("href") if link is not None else "",
                        "fecha": fecha_iso(e.findtext(ns + "published") or e.findtext(ns + "updated")),
                        "resumen": limpiar(e.findtext(ns + "summary") or e.findtext(ns + "content"))})
    out.sort(key=lambda x: x["fecha"], reverse=True)
    return out[:max_items]


def fuente_huggingface():
    def get(q):
        return json.loads(bajar("https://huggingface.co/api/models?" + q))
    campos = lambda m: {"id": m["id"], "autor": m["id"].split("/")[0], "likes": m.get("likes", 0), "descargas": m.get("downloads", 0),
                        "tarea": m.get("pipeline_tag") or "", "creado": (m.get("createdAt") or "")[:19],
                        "url": f"https://huggingface.co/{m['id']}"}
    tendencia = [campos(m) for m in get("sort=trendingScore&limit=30")]
    recientes = []
    for a in HF_AUTORES:
        try:
            recientes += [campos(m) for m in get(f"author={urllib.parse.quote(a)}&sort=createdAt&direction=-1&limit=4")]
        except Exception as e:
            print(f"   HF {a}: {e}")
        time.sleep(0.2)
    recientes.sort(key=lambda m: m["creado"], reverse=True)
    return {"tendencia": tendencia, "recientes": recientes[:40]}


def fuente_arxiv():
    q = "cat:cs.MA OR (cat:cs.AI AND (abs:agent OR abs:agentic OR abs:multi-agent)) OR (cat:cs.CL AND abs:agentic)"
    url = "https://export.arxiv.org/api/query?" + urllib.parse.urlencode(
        {"search_query": q, "sortBy": "submittedDate", "sortOrder": "descending", "max_results": 50})
    ns = "{http://www.w3.org/2005/Atom}"
    raiz = ET.fromstring(bajar(url, 60))
    papers = []
    for e in raiz.iter(ns + "entry"):
        cats = [c.get("term") for c in e.findall("{http://www.w3.org/2005/Atom}category")]
        papers.append({"id": (e.findtext(ns + "id") or "").rsplit("/", 1)[-1], "titulo": limpiar(e.findtext(ns + "title"), 220),
                       "resumen": limpiar(e.findtext(ns + "summary"), 400), "fecha": fecha_iso(e.findtext(ns + "published")),
                       "autores": [a.findtext(ns + "name") for a in e.findall(ns + "author")][:4], "categorias": cats[:4],
                       "url": e.findtext(ns + "id") or ""})
    return papers


def fuente_epoch():
    data = bajar("https://epoch.ai/data/frontier_ai_models.csv", 90).decode("utf-8", "replace")
    filas = list(csv.DictReader(io.StringIO(data)))
    modelos = []
    for r in filas:
        try:
            flop = float(r.get("Training compute (FLOP)") or 0)
        except ValueError:
            flop = 0
        f = (r.get("Publication date") or "")[:10]
        if flop > 0 and f:
            modelos.append({"modelo": r.get("Model", ""), "org": (r.get("Organization") or "")[:60], "fecha": f, "flop": flop})
    modelos.sort(key=lambda m: m["fecha"])
    top = max(modelos, key=lambda m: m["flop"]) if modelos else None
    return {"modelos": modelos[-400:], "total": len(filas), "mayor": top,
            "fuente": "https://epoch.ai/data/frontier_ai_models.csv"}


def fuente_anthropic():
    page = bajar("https://www.anthropic.com/news").decode("utf-8", "replace")
    slugs = list(dict.fromkeys(re.findall(r'href="/news/([a-z0-9][a-z0-9-]{3,120})"', page)))
    return [{"fuente": "Anthropic", "titulo": s.replace("-", " ").capitalize(), "url": f"https://www.anthropic.com/news/{s}",
             "fecha": "", "resumen": ""} for s in slugs[:15]]


def main():
    previo = json.loads(SNAP.read_text(encoding="utf-8")) if SNAP.exists() else {}
    snap = {"generado": AHORA.isoformat(timespec="seconds"), "estado": {}, "noticias": []}

    def paso(nombre, fn, clave):
        t0 = time.time()
        try:
            snap[clave] = fn()
            n = len(snap[clave]) if isinstance(snap[clave], list) else sum(len(v) for v in snap[clave].values() if isinstance(v, list))
            snap["estado"][nombre] = {"ok": True, "items": n, "seg": round(time.time() - t0, 1), "fecha": snap["generado"]}
            print(f"  {nombre:<20} OK  {n} elementos")
        except Exception as e:
            snap[clave] = previo.get(clave, [] if clave != "huggingface" else {})
            ant = previo.get("estado", {}).get(nombre, {})
            snap["estado"][nombre] = {"ok": False, "error": str(e)[:160], "items": ant.get("items", 0), "fecha": ant.get("fecha", "")}
            print(f"  {nombre:<20} ERROR {e}")

    paso("Hugging Face Hub", fuente_huggingface, "huggingface")
    paso("arXiv", fuente_arxiv, "arxiv")
    paso("Epoch AI", fuente_epoch, "epoch")
    noticias, est_rss = [], {}
    for nombre, url in RSS.items():
        try:
            items = parse_feed(bajar(url), nombre)
            for it in items:
                it["categoria"] = CATEGORIA_RSS.get(nombre, "Laboratorios y estándares")
            noticias += items
            est_rss[nombre] = {"ok": True, "items": len(items), "fecha": snap["generado"]}
            print(f"  {nombre:<20} OK  {len(items)} entradas")
        except Exception as e:
            ant = [n for n in previo.get("noticias", []) if n["fuente"] == nombre]
            noticias += ant
            est_rss[nombre] = {"ok": False, "error": str(e)[:160], "items": len(ant)}
            print(f"  {nombre:<20} ERROR {e}")
    try:
        an = fuente_anthropic()
        for it in an:
            it["categoria"] = "Laboratorios y estándares"
        noticias += an
        est_rss["Anthropic"] = {"ok": True, "items": len(an), "fecha": snap["generado"]}
        print(f"  {'Anthropic':<20} OK  {len(an)} entradas")
    except Exception as e:
        est_rss["Anthropic"] = {"ok": False, "error": str(e)[:160], "items": 0}
    noticias.sort(key=lambda x: x["fecha"] or "0", reverse=True)
    snap["noticias"] = noticias
    snap["estado_rss"] = est_rss
    SNAP.write_text(json.dumps(snap, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"OK -> {SNAP}")


if __name__ == "__main__":
    main()
