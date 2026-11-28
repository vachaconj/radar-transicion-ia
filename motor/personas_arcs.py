# -*- coding: utf-8 -*-
"""
ADN · Ensamblado de Personas, ARCS y Pronóstico vs. Realidad (iteración 7).
Lo usa construir_grafo.py: combina la semilla curada (datos/semilla) con la ingesta viva (personas_snapshot.json).
"""
import json
import re
import unicodedata
from pathlib import Path
from urllib.parse import quote

AQUI = Path(__file__).resolve().parent
DATOS = AQUI.parent / "datos"
SEMILLA = DATOS / "semilla"

FAMILIA = {  # color de la genealogía
    "Anthropic": "usa", "OpenAI": "usa", "Google DeepMind": "usa", "Meta": "usa", "xAI": "usa", "Microsoft": "usa",
    "NVIDIA": "usa", "SSI": "usa", "Thinking Machines": "usa", "Otros labs": "usa",
    "Mistral": "eur", "Sakana": "eur",
    "DeepSeek": "china", "Qwen/Alibaba": "china", "Moonshot": "china", "Zhipu": "china", "ByteDance": "china", "Otros China": "china",
    "Pioneros y academia": "academia", "Seguridad y gobernanza": "seguridad",
}
CAT_ARCS = {"ALI": "Alineamiento", "RIE": "Riesgos", "CON": "Contención", "SOB": "IA Soberana"}


def _leer(nombre):
    f = SEMILLA / nombre
    if not f.exists():
        return []
    try:
        return json.loads(f.read_text(encoding="utf-8"))
    except Exception as e:
        print("  semilla inválida", nombre, e)
        return []


def _plano(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s or "") if not unicodedata.combining(c)).lower()


def _canales(p):
    c = {k: v for k, v in (p.get("canales") or {}).items() if v}
    n = quote(p["nombre"])
    out = []
    x = c.get("x")
    out.append({"red": "X", "url": f"https://x.com/{x.lstrip('@')}" if x else f"https://x.com/search?q=%22{n}%22&f=user",
                "directo": bool(x), "handle": ("@" + x.lstrip("@")) if x else None})
    li = c.get("linkedin")
    out.append({"red": "LinkedIn", "url": (li if str(li).startswith("http") else f"https://www.linkedin.com/in/{li}/") if li
                else f"https://www.linkedin.com/search/results/people/?keywords={n}", "directo": bool(li)})
    if c.get("bluesky"):
        out.append({"red": "Bluesky", "url": f"https://bsky.app/profile/{c['bluesky'].lstrip('@')}", "directo": True})
    if c.get("web"):
        out.append({"red": "Web", "url": c["web"], "directo": True})
    if c.get("substack"):
        s = c["substack"]
        out.append({"red": "Substack", "url": s if s.startswith("http") else f"https://{s}.substack.com", "directo": True})
    if c.get("github"):
        out.append({"red": "GitHub", "url": f"https://github.com/{c['github']}", "directo": True})
    if c.get("youtube"):
        y = c["youtube"]
        out.append({"red": "YouTube", "url": y if y.startswith("http") else f"https://www.youtube.com/@{y.lstrip('@')}", "directo": True})
    out.append({"red": "Charlas", "url": f"https://www.youtube.com/results?search_query={n}+AI", "directo": False})
    out.append({"red": "Scholar", "url": f"https://scholar.google.com/scholar?q=author%3A%22{n}%22", "directo": False})
    return out


def cargar_personas():
    """Une las semillas; si una persona aparece en varios archivos, conserva la ficha más rica y suma vínculos y temas."""
    personas = {}
    for f in sorted(SEMILLA.glob("personas_*.json")):
        for p in _leer(f.name):
            pid = p.get("id")
            if not pid:
                continue
            if pid not in personas:
                personas[pid] = p
                continue
            a = personas[pid]
            rico, otro = (p, a) if len(p.get("aportes") or []) + len(p.get("trayectoria") or []) > len(a.get("aportes") or []) + len(a.get("trayectoria") or []) else (a, p)
            m = dict(rico)
            vis = {v["id"] for v in m.get("vinculos") or []}
            m["vinculos"] = list(m.get("vinculos") or []) + [v for v in otro.get("vinculos") or [] if v.get("id") not in vis]
            m["temas"] = list(dict.fromkeys((m.get("temas") or []) + (otro.get("temas") or [])))
            m["arcs"] = sorted(set(m.get("arcs") or []) | set(otro.get("arcs") or []))
            m["canales"] = {**{k: v for k, v in (otro.get("canales") or {}).items() if v}, **{k: v for k, v in (m.get("canales") or {}).items() if v}}
            m["verificar"] = bool(m.get("verificar") or otro.get("verificar"))
            personas[pid] = m
    return personas


def ensamblar(nombre_a_inv=None):
    personas = cargar_personas()
    snap = json.loads((DATOS / "personas_snapshot.json").read_text(encoding="utf-8")) if (DATOS / "personas_snapshot.json").exists() else {}
    for pid, h in (snap.get("bluesky_cuentas") or {}).items():
        if pid in personas and not (personas[pid].get("canales") or {}).get("bluesky"):
            personas[pid] = {**personas[pid], "canales": {**(personas[pid].get("canales") or {}), "bluesky": h}}
    arcs = _leer("arcs.json")
    ai27 = _leer("ai2027.json")
    ai27.sort(key=lambda h: (h.get("fecha") or "9999", h.get("id") or ""))

    # ------------------------------------------------ actividad por persona y feed de voces
    voces = []
    salida = []
    menciona_arcs = {}
    for a in arcs:
        for pid in a.get("personas") or []:
            menciona_arcs.setdefault(pid, []).append(a["id"])
    for pid, p in personas.items():
        act = []
        oa = (snap.get("openalex") or {}).get(pid) or {}
        for w in oa.get("recientes", []):
            act.append({"tipo": "paper", "fecha": w["fecha"], "txt": w["titulo"], "url": w["url"], "src": "OpenAlex"})
        for v in (snap.get("youtube") or {}).get(pid, []):
            act.append({"tipo": "video", "fecha": v["fecha"][:19], "txt": v["titulo"], "url": v["url"], "src": v["canal"]})
        for b in (snap.get("blogs") or {}).get(pid, []):
            act.append({"tipo": "blog", "fecha": b["fecha"][:19], "txt": b["titulo"], "url": b["url"], "src": "blog"})
        for b in (snap.get("bluesky") or {}).get(pid, []):
            act.append({"tipo": "bluesky", "fecha": b["fecha"][:19], "txt": b["texto"], "url": b["url"], "src": "Bluesky"})
        for t in (snap.get("x") or {}).get(pid, []):
            act.append({"tipo": "x", "fecha": t["fecha"][:19], "txt": t["texto"], "url": t["url"], "src": "X"})
        for g in (snap.get("github") or {}).get(pid, []):
            act.append({"tipo": "github", "fecha": g["push"][:19], "txt": f"{g['repo']} · {g['desc']}".strip(" ·"), "url": g["url"], "src": "GitHub"})
        _u = set()
        act = [x for x in act if not (x["url"] in _u or _u.add(x["url"]))]
        act.sort(key=lambda x: x["fecha"] or "", reverse=True)
        for x in act[:12]:
            voces.append({**x, "pid": pid, "nombre": p["nombre"], "grupo": p.get("grupo")})
        salida.append({
            "id": pid, "nombre": p["nombre"], "org": p.get("org"), "grupo": p.get("grupo") or "Otros labs",
            "familia": FAMILIA.get(p.get("grupo"), "usa"), "rol": p.get("rol"), "tipo": p.get("tipo"), "postura": p.get("postura"),
            "pais": p.get("pais"), "trayectoria": p.get("trayectoria") or [], "aportes": sorted(p.get("aportes") or [], key=lambda a: a.get("anio") or 0),
            "canales": _canales(p), "vinculos": [v for v in p.get("vinculos") or [] if v.get("id")], "temas": p.get("temas") or [],
            "arcs": p.get("arcs") or [], "arcs_items": menciona_arcs.get(pid, []), "relevancia": p.get("relevancia", 3),
            "confianza": p.get("confianza"), "verificar": bool(p.get("verificar")), "fuente": p.get("fuente"),
            "metricas": {"citas": oa.get("citas"), "h": oa.get("h"), "obras": oa.get("obras"), "openalex": oa.get("openalex")},
            "actividad": act[:14],
        })
    salida.sort(key=lambda p: (-(p["relevancia"] or 0), p["nombre"]))
    voces = [v for v in voces if v["fecha"]]
    voces.sort(key=lambda x: x["fecha"], reverse=True)

    # ------------------------------------------------ genealogía (personas + organizaciones)
    ids = set(personas)
    gn, ge = [], []
    org_cuenta = {}
    for p in salida:
        orgs = {p["org"]} | {t.get("org") for t in p["trayectoria"]}
        for o in orgs:
            if o:
                org_cuenta[o] = org_cuenta.get(o, 0) + 1
    hubs = {o for o, n in org_cuenta.items() if n >= 3}
    for o in sorted(hubs):
        gn.append({"id": "G:" + o, "tipo": "org", "nombre": o, "n": org_cuenta[o]})
    for p in salida:
        gn.append({"id": p["id"], "tipo": "persona", "nombre": p["nombre"], "familia": p["familia"], "grupo": p["grupo"],
                   "rel": p["relevancia"], "act": sum(1 for a in p["actividad"][:20] if a["fecha"] >= "2026-10")})
        if p["org"] in hubs:
            ge.append([p["id"], "G:" + p["org"], "actual"])
        for t in p["trayectoria"]:
            o = t.get("org")
            if o in hubs and o != p["org"]:
                ge.append([p["id"], "G:" + o, "antes"])
        for v in p["vinculos"]:
            if v["id"] in ids and v["id"] != p["id"]:
                ge.append([p["id"], v["id"], v.get("rel") or "colega"])
    vistos, ge2 = set(), []
    for a, b, r in ge:
        k = tuple(sorted((a, b)))
        if k in vistos:
            continue
        vistos.add(k)
        ge2.append([a, b, r])

    # ------------------------------------------------ ARCS: elementos + señales vivas
    for a in arcs:
        a["cat_nombre"] = CAT_ARCS.get(a.get("cat"), a.get("cat"))
        a["personas"] = [x for x in a.get("personas") or [] if x in ids]
    feed = snap.get("riesgo") or []
    for x in feed:
        x["resumen"] = (x.get("resumen") or "")[:220]

    # ------------------------------------------------ ai-2027: tally
    tally = {}
    for h in ai27:
        tally[h.get("veredicto", "pendiente")] = tally.get(h.get("veredicto", "pendiente"), 0) + 1

    fuentes = []
    if snap:
        fuentes.append({"fuente": "Personas · OpenAlex", "estado": "sincronizado", "pct": 100,
                        "detalle": f"{len(snap.get('openalex') or {})} perfiles con citas y trabajos", "fecha": snap.get("generado", "")})
        fuentes.append({"fuente": "Personas · menciones YouTube", "estado": "sincronizado", "pct": 100,
                        "detalle": f"{len(snap.get('youtube') or {})} personas aparecen en tus videos", "fecha": snap.get("generado", "")})
        fuentes.append({"fuente": "Personas · Bluesky / blogs / GitHub", "estado": "sincronizado", "pct": 100,
                        "detalle": f"{len(snap.get('bluesky') or {})} Bluesky · {len(snap.get('blogs') or {})} blogs · {len(snap.get('github') or {})} GitHub", "fecha": snap.get("generado", "")})
        fuentes.append({"fuente": "Personas · X", "estado": "sincronizado" if snap.get("x_activo") else "enlace directo (sin API)",
                        "pct": 100 if snap.get("x_activo") else 40,
                        "detalle": "API de X activa" if snap.get("x_activo") else "define X_BEARER_TOKEN para leer publicaciones", "fecha": snap.get("generado", "")})
        for nombre, e in (snap.get("estado_riesgo") or {}).items():
            fuentes.append({"fuente": f"ARCS · {nombre}", "estado": "sincronizado" if e.get("ok") else "error · datos previos",
                            "pct": 100 if e.get("ok") else 40, "detalle": f"{e.get('items', 0)} publicaciones", "fecha": e.get("fecha", "")})

    eventos = []
    for v in voces[:20]:
        eventos.append({"t": v["fecha"], "tipo": "voz", "txt": f"{v['nombre']} · {v['tipo']}: {v['txt'][:140]}", "url": v["url"]})
    for x in feed[:12]:
        eventos.append({"t": (x.get("fecha") or "")[:19], "tipo": "riesgo", "txt": f"ARCS · {x['fuente']}: {x['titulo']}", "url": x["url"]})

    return {
        "personas": salida, "voces": voces[:260], "genealogia": {"nodos": gn, "enlaces": ge2},
        "arcs": arcs, "arcs_feed": feed[:180], "arcs_cats": CAT_ARCS, "ai2027": ai27, "ai2027_tally": tally,
        "personas_meta": {"generado": snap.get("generado"), "x_activo": snap.get("x_activo", False),
                          "x_handles": sorted({c["handle"] for p in salida for c in p["canales"] if c["red"] == "X" and c.get("handle")})},
    }, fuentes, eventos
