# -*- coding: utf-8 -*-
"""
ADN · Ingesta de personas clave y señales de riesgo (iteración 7).

Personas (semilla en datos/semilla/personas_*.json):
  OpenAlex          perfil de autor (citas, índice h) y últimos trabajos       (API pública, sin clave)
  YouTube           menciones por nombre en los videos de tus 50 canales       (youtube_snapshot.json)
  Blogs / Substack  RSS de sus blogs personales                                (RSS)
  Bluesky           últimas publicaciones                                      (API pública AT Protocol)
  GitHub            repos con actividad reciente                               (API pública)
  X                 solo si existe X_BEARER_TOKEN (API de pago); si no, enlaces directos en el panel
  LinkedIn          sin API de lectura: enlace directo / búsqueda en el panel

Riesgos (ARCS): RSS de organizaciones de seguridad y arXiv (alineamiento, interpretabilidad, control).

Cada fuente es independiente: si una falla, se conservan los datos anteriores.
Salida: datos/personas_snapshot.json
"""
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from ingesta_fuentes import bajar, fecha_iso, limpiar, parse_feed  # noqa: E402

DATOS = AQUI.parent / "datos"
SEMILLA = DATOS / "semilla"
SNAP = DATOS / "personas_snapshot.json"
CACHE_OA = DATOS / "openalex_autores.json"
AHORA = datetime.now(timezone.utc)

RSS_RIESGO = {
    "Alignment Forum": "https://www.alignmentforum.org/feed.xml",
    "Redwood Research": "https://blog.redwoodresearch.org/feed",
    "AI Futures Project": "https://blog.ai-futures.org/feed",
    "CAIS · AI Safety Newsletter": "https://newsletter.safe.ai/feed",
    "Import AI (Jack Clark)": "https://importai.substack.com/feed",
    "Epoch AI (Gradient Updates)": "https://epochai.substack.com/feed",
    "LessWrong · curados": "https://www.lesswrong.com/feed.xml?view=curated-rss",
    "AI Incident Database": "https://incidentdatabase.ai/rss.xml",
    "Don't Worry About the Vase (Zvi)": "https://thezvi.substack.com/feed",
    "METR": "https://metr.org/feed.xml",
}
ARXIV_RIESGO = ('(abs:alignment OR abs:interpretability OR abs:"AI safety" OR abs:"reward hacking" OR abs:scheming '
                'OR abs:"AI control" OR abs:sycophancy OR abs:jailbreak) AND (cat:cs.AI OR cat:cs.LG OR cat:cs.CL)')
KW_ARCS = {
    "ALI": r"align|interpretab|sycophan|reward hack|scheming|deceptive|constitution|rlhf|honest|faking|sandbag|spec\b|values|welfare|oversight|debate|circuit|sae\b|sparse autoenc",
    "RIE": r"risk|incident|misuse|bio|cyber|deepfake|fraud|disinform|harm|catastroph|extinction|job|labor|employment|danger|attack|jailbreak",
    "CON": r"control|monitor|sandbox|contain|secur|weight|exfiltrat|eval|red.?team|preparedness|rsp\b|asl|frontier safety|shutdown|permission|chain.of.thought|cot\b",
    "SOB": r"sovereign|soberan|export control|chip|china|national|government|regulat|law|act\b|policy|eu\b|congress|bill|sb.?53|nvidia h20|stargate|geopolit",
}


def get_json(url, headers=None, timeout=30):
    h = {"User-Agent": "Mozilla/5.0 (IA-Dominio-ADN)"}
    h.update(headers or {})
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def plano(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s or "") if not unicodedata.combining(c)).lower()


def cargar_personas():
    from personas_arcs import cargar_personas as _cp
    return list(_cp().values())


def clasificar(texto):
    t = plano(texto)
    return [c for c, pat in KW_ARCS.items() if re.search(pat, t)]


# ---------------------------------------------------------------- fuentes por persona
OA_CAMPOS_CIENCIA = {"Computer Science", "Mathematics", "Engineering", "Neuroscience", "Physics and Astronomy", "Decision Sciences"}
OA_CAMPOS_SOCIAL = OA_CAMPOS_CIENCIA | {"Social Sciences", "Arts and Humanities", "Economics, Econometrics and Finance", "Business, Management and Accounting"}
OA_FILTRO_OBRAS = "primary_topic.field.id:17|26|33|18|12|28,type:article|preprint|book-chapter|review"
IA_RE = re.compile(r"model|learn|neural|ai|artificial|language|agent|align|safety|intelligen|reinforc|transformer|comput|robot|vision|deep|risk|govern|policy|interpret|reason", re.I)


class SinPresupuesto(Exception):
    pass


def oa_get(ruta, params):
    """OpenAlex: sin clave hay un presupuesto diario compartido por IP. Con OPENALEX_API_KEY (gratuita) el presupuesto es propio."""
    key = os.environ.get("OPENALEX_API_KEY")
    if key:
        params = {**params, "api_key": key}
    try:
        return get_json(f"https://api.openalex.org/{ruta}?" + urllib.parse.urlencode(params))
    except urllib.error.HTTPError as e:
        if e.code == 429:
            raise SinPresupuesto()
        raise


def openalex(personas, previo, err):
    cache = json.loads(CACHE_OA.read_text(encoding="utf-8")) if CACHE_OA.exists() else {}
    out = dict(previo)
    busquedas_max = 10 ** 6 if os.environ.get("OPENALEX_API_KEY") else 35
    busquedas = 0
    # primero los que aún no tienen datos, luego el resto (rotación)
    orden = sorted(personas, key=lambda p: (p["id"] in out, (out.get(p["id"]) or {}).get("actualizado", "")))
    try:
        for p in orden:
            if p.get("tipo") not in ("pionero", "cientifico", "ingeniero", "seguridad") and p.get("relevancia", 3) < 4:
                continue
            pid = p["id"]
            aid = cache.get(pid)
            if aid is None:
                if busquedas >= busquedas_max:
                    continue
                busquedas += 1
                res = oa_get("authors", {"search": p["nombre"], "per-page": 8})["results"]
                objetivo = plano(p["nombre"]).split()
                campos = OA_CAMPOS_SOCIAL if p.get("tipo") in ("seguridad", "politica", "lider") else OA_CAMPOS_CIENCIA
                cand = [a for a in res if all(t in plano(a["display_name"]) for t in (objetivo[0], objetivo[-1]))
                        and any((t.get("field") or {}).get("display_name") in campos for t in (a.get("topics") or [])[:3])]
                aid = max(cand, key=lambda a: a.get("cited_by_count", 0))["id"].rsplit("/", 1)[-1] if cand else ""
                cache[pid] = aid
                time.sleep(0.3)
            if not aid:
                continue
            a = oa_get(f"authors/{aid}", {"select": "cited_by_count,summary_stats,works_count"})
            w = oa_get("works", {"filter": f"author.id:{aid},{OA_FILTRO_OBRAS}", "sort": "publication_date:desc", "per-page": 6,
                                 "select": "title,publication_date,doi,id,cited_by_count"})["results"]
            out[pid] = {"openalex": aid, "citas": a.get("cited_by_count", 0), "h": (a.get("summary_stats") or {}).get("h_index"),
                        "obras": a.get("works_count", 0), "actualizado": AHORA.isoformat(timespec="seconds"),
                        "recientes": [{"titulo": limpiar(x.get("title"), 200), "fecha": x.get("publication_date") or "",
                                       "url": x.get("doi") or x.get("id"), "citas": x.get("cited_by_count", 0)} for x in w if x.get("title")]}
            time.sleep(0.3)
    except SinPresupuesto:
        err.append("OpenAlex: presupuesto diario agotado (se reanuda mañana; con OPENALEX_API_KEY gratuita no hay este límite)")
    except Exception as e:
        err.append(f"OpenAlex: {e}")
    CACHE_OA.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")
    return out


def menciones_youtube(personas):
    ruta = DATOS / "youtube_snapshot.json"
    if not ruta.exists():
        return {}
    videos = json.loads(ruta.read_text(encoding="utf-8"))["videos"]
    out = {}
    for p in personas:
        claves = [plano(p["nombre"])] + [plano(a) for a in p.get("alias", [])]
        hits = [v for v in videos if any(k and k in plano(v["titulo"]) for k in claves)]
        if hits:
            out[p["id"]] = [{"titulo": v["titulo"], "canal": v["canal"], "fecha": v["fecha"], "url": v["url"]} for v in hits[:8]]
    return out


def blogs(personas, previo, err):
    out = {}
    for p in personas:
        c = p.get("canales") or {}
        feeds = [c["blog_rss"]] if c.get("blog_rss") else []
        if c.get("substack"):
            s = c["substack"].strip().rstrip("/")
            feeds.append(s + "/feed" if s.startswith("http") else f"https://{s}.substack.com/feed")
        items = []
        for f in feeds:
            try:
                items += parse_feed(bajar(f, 25), p["nombre"], 5)
            except Exception as e:
                err.append(f"Blog {p['nombre']}: {e}")
                items += (previo.get(p["id"]) or [])
        if items:
            out[p["id"]] = sorted(items, key=lambda x: x["fecha"], reverse=True)[:5]
    return out


CACHE_BS = DATOS / "bluesky_cuentas.json"


def descubrir_bluesky(personas, err):
    """Busca la cuenta de Bluesky por nombre. Solo acepta coincidencia exacta del nombre visible y >= 1500 seguidores
    (filtra homónimos y suplantaciones). Resultado en caché; se reintenta cada 30 días."""
    cache = json.loads(CACHE_BS.read_text(encoding="utf-8")) if CACHE_BS.exists() else {}
    for p in personas:
        if (p.get("canales") or {}).get("bluesky"):
            continue
        c = cache.get(p["id"])
        if c and c.get("fecha", "") > (AHORA - timedelta(days=30)).isoformat():
            continue
        handle = None
        try:
            r = get_json("https://public.api.bsky.app/xrpc/app.bsky.actor.searchActors?" + urllib.parse.urlencode({"q": p["nombre"], "limit": 5}))
            cand = [a["did"] for a in r.get("actors", []) if plano(a.get("displayName")).strip() == plano(p["nombre"])]
            if cand:
                prof = get_json("https://public.api.bsky.app/xrpc/app.bsky.actor.getProfiles?" + urllib.parse.urlencode([("actors", d) for d in cand]))
                ok = [a for a in prof.get("profiles", []) if a.get("followersCount", 0) >= 1500]
                if ok:
                    handle = max(ok, key=lambda a: a["followersCount"])["handle"]
            time.sleep(0.15)
        except Exception as e:
            err.append(f"Bluesky búsqueda {p['nombre']}: {e}")
            continue
        cache[p["id"]] = {"handle": handle, "fecha": AHORA.isoformat()}
    CACHE_BS.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")
    for p in personas:
        h = (cache.get(p["id"]) or {}).get("handle")
        if h and not (p.get("canales") or {}).get("bluesky"):
            p.setdefault("canales", {})["bluesky"] = h
            p["bluesky_auto"] = True
    return {k: v["handle"] for k, v in cache.items() if v.get("handle")}


def bluesky(personas, previo, err):
    out = {}
    for p in personas:
        h = (p.get("canales") or {}).get("bluesky")
        if not h:
            continue
        try:
            d = get_json("https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?" + urllib.parse.urlencode(
                {"actor": h.lstrip("@"), "limit": 6, "filter": "posts_no_replies"}))
            posts = []
            for it in d.get("feed", []):
                po = it["post"]
                rk = po["uri"].rsplit("/", 1)[-1]
                posts.append({"texto": limpiar(po["record"].get("text"), 280), "fecha": fecha_iso(po["record"].get("createdAt")),
                              "url": f"https://bsky.app/profile/{po['author']['handle']}/post/{rk}", "likes": po.get("likeCount", 0)})
            out[p["id"]] = posts
            time.sleep(0.2)
        except Exception as e:
            err.append(f"Bluesky {p['nombre']}: {e}")
            if p["id"] in previo:
                out[p["id"]] = previo[p["id"]]
    return out


def github(personas, previo, err):
    out = {}
    tok = os.environ.get("GITHUB_TOKEN")
    hdr = {"Accept": "application/vnd.github+json", **({"Authorization": f"Bearer {tok}"} if tok else {})}
    for p in personas:
        u = (p.get("canales") or {}).get("github")
        if not u:
            continue
        try:
            rs = get_json(f"https://api.github.com/users/{u}/repos?sort=pushed&per_page=4", hdr)
            out[p["id"]] = [{"repo": r["full_name"], "desc": limpiar(r.get("description"), 160), "push": r["pushed_at"],
                             "estrellas": r["stargazers_count"], "url": r["html_url"]} for r in rs if not r.get("fork")]
        except Exception as e:
            err.append(f"GitHub {p['nombre']}: {e}")
            if p["id"] in previo:
                out[p["id"]] = previo[p["id"]]
    return out


def x_api(personas, previo, err):
    """Conector de X (API v2). Solo se activa si existe la variable de entorno X_BEARER_TOKEN (de pago)."""
    tok = os.environ.get("X_BEARER_TOKEN")
    if not tok:
        return previo, False
    out = {}
    hdr = {"Authorization": f"Bearer {tok}"}
    for p in personas:
        h = (p.get("canales") or {}).get("x")
        if not h:
            continue
        try:
            u = get_json(f"https://api.x.com/2/users/by/username/{h.lstrip('@')}", hdr)["data"]["id"]
            d = get_json(f"https://api.x.com/2/users/{u}/tweets?max_results=5&exclude=replies,retweets&tweet.fields=created_at", hdr)
            out[p["id"]] = [{"texto": limpiar(t["text"], 280), "fecha": fecha_iso(t.get("created_at")),
                             "url": f"https://x.com/{h.lstrip('@')}/status/{t['id']}"} for t in d.get("data", [])]
            time.sleep(1)
        except Exception as e:
            err.append(f"X {p['nombre']}: {e}")
            if p["id"] in previo:
                out[p["id"]] = previo[p["id"]]
    return out, True


# ---------------------------------------------------------------- señales de riesgo
def riesgo(previo, err, estado):
    items = []
    for nombre, url in RSS_RIESGO.items():
        try:
            nuevos = parse_feed(bajar(url, 30), nombre, 12)
            estado[nombre] = {"ok": True, "items": len(nuevos), "fecha": AHORA.isoformat(timespec="seconds")}
            items += nuevos
        except Exception as e:
            estado[nombre] = {"ok": False, "items": 0, "error": str(e)[:120], "fecha": AHORA.isoformat(timespec="seconds")}
            items += [x for x in previo if x.get("fuente") == nombre]
    # Anthropic Alignment Science blog (sin RSS): se lee la portada; la fecha es la de primera detección
    try:
        pagina = bajar("https://alignment.anthropic.com/", 30).decode("utf-8", "replace")
        conocidos = {x["url"]: x["fecha"] for x in previo if x.get("fuente") == "Anthropic Alignment"}
        n = 0
        for href, tit, desc in re.findall(r'<a href="(20\d\d/[^"]+)" class="note">\s*<h3>(.*?)</h3>\s*<div class="description">(.*?)</div>', pagina, re.S)[:15]:
            url = "https://alignment.anthropic.com/" + href
            items.append({"fuente": "Anthropic Alignment", "titulo": limpiar(tit, 200), "url": url,
                          "fecha": conocidos.get(url, AHORA.isoformat(timespec="seconds").replace("+00:00", "Z") if conocidos else ""),
                          "resumen": limpiar(desc)})
            n += 1
        estado["Anthropic Alignment"] = {"ok": n > 0, "items": n, "fecha": AHORA.isoformat(timespec="seconds")}
    except Exception as e:
        estado["Anthropic Alignment"] = {"ok": False, "items": 0, "error": str(e)[:120]}
        items += [x for x in previo if x.get("fuente") == "Anthropic Alignment"]
    try:
        q = urllib.parse.urlencode({"search_query": ARXIV_RIESGO, "sortBy": "submittedDate", "sortOrder": "descending", "max_results": 30})
        raiz = ET.fromstring(bajar("http://export.arxiv.org/api/query?" + q, 60))
        ns = "{http://www.w3.org/2005/Atom}"
        n = 0
        for e in raiz.iter(ns + "entry"):
            items.append({"fuente": "arXiv · seguridad", "titulo": limpiar(e.findtext(ns + "title"), 200), "url": e.findtext(ns + "id"),
                          "fecha": fecha_iso(e.findtext(ns + "published")), "resumen": limpiar(e.findtext(ns + "summary"))})
            n += 1
        estado["arXiv · seguridad"] = {"ok": True, "items": n, "fecha": AHORA.isoformat(timespec="seconds")}
    except Exception as e:
        estado["arXiv · seguridad"] = {"ok": False, "items": 0, "error": str(e)[:120]}
        items += [x for x in previo if x.get("fuente") == "arXiv · seguridad"]
    vistos, out = set(), []
    for x in sorted(items, key=lambda x: (x.get("fecha") or "0", x["fuente"] == "Anthropic Alignment"), reverse=True):
        if x["url"] in vistos:
            continue
        vistos.add(x["url"])
        x["arcs"] = clasificar(x["titulo"] + " " + x.get("resumen", "")) or ["RIE"]
        out.append(x)
    return out[:220]


def main():
    personas = cargar_personas()
    previo = json.loads(SNAP.read_text(encoding="utf-8")) if SNAP.exists() else {}
    err, estado = [], {}

    def paso(nombre, fn):
        t = time.time()
        r = fn()
        print(f"  {nombre:<14} {len(r[0] if isinstance(r, tuple) else r):>4} personas/elementos  ({time.time()-t:.0f}s)")
        return r

    oa = paso("OpenAlex", lambda: openalex(personas, previo.get("openalex", {}), err))
    yt = paso("YouTube", lambda: menciones_youtube(personas))
    bl = paso("Blogs", lambda: blogs(personas, previo.get("blogs", {}), err))
    bs_cuentas = paso("Bluesky · cuentas", lambda: descubrir_bluesky(personas, err))
    bs = paso("Bluesky", lambda: bluesky(personas, previo.get("bluesky", {}), err))
    gh = paso("GitHub", lambda: github(personas, previo.get("github", {}), err))
    xx, x_on = x_api(personas, previo.get("x", {}), err)
    rg = paso("Riesgo (ARCS)", lambda: riesgo(previo.get("riesgo", []), err, estado))

    snap = {"generado": AHORA.isoformat(timespec="seconds"), "personas": len(personas), "x_activo": x_on,
            "openalex": oa, "bluesky_cuentas": bs_cuentas, "youtube": yt, "blogs": bl, "bluesky": bs, "github": gh, "x": xx,
            "riesgo": rg, "estado_riesgo": estado, "errores": err[:80]}
    SNAP.write_text(json.dumps(snap, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"OK {len(personas)} personas · {len(oa)} con OpenAlex · {len(yt)} con videos · {len(bs)} en Bluesky · "
          f"{len(rg)} señales de riesgo · X {'activo' if x_on else 'sin clave (enlaces directos)'} · errores={len(err)} -> {SNAP}")


if __name__ == "__main__":
    main()
