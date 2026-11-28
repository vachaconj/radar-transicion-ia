# -*- coding: utf-8 -*-
"""
ADN · Constructor del grafo vivo.

Une en un solo grafo: el framework AOF (capas, procesos, estándares), el inventario IA-Dominio
(tecnologías) y la foto viva de GitHub (organizaciones, repos, releases). Calcula señales
(actividad reciente), deltas de estrellas y los datos de cada panel del Centro de Mando.
Salida: datos/adn_grafo.json
"""
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

from openpyxl import load_workbook

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent.parent  # E:\IA-Dominio
DATOS = AQUI.parent / "datos"
AOF = RAIZ / "AOF" / "portal" / "aof_data.json"
INV = RAIZ / "01_Inventario_IA.xlsx"
EXT = AQUI.parent / "externo"  # copia autónoma para el repositorio público (GitHub Actions)
if not AOF.exists():
    AOF = EXT / "aof_data.json"
if not INV.exists():
    INV = EXT / "01_Inventario_IA.xlsx"
GH = DATOS / "github_snapshot.json"
HIST = DATOS / "github_historial.jsonl"
SALIDA = DATOS / "adn_grafo.json"

# Grupo visual de cada capa (racimos de color)
GRUPO = {"A1": "infra", "A2": "infra", "A3": "modelos", "A4": "modelos", "A5": "modelos", "A6": "herramientas",
         "A7": "herramientas", "A8": "memoria", "A9": "agentes", "A10": "agentes", "A11": "experiencia",
         "T1": "gobierno", "T2": "gobierno", "T3": "gobierno"}
# Capa del inventario (hoja Stack) -> capa ARA
INV_A_ARA = {"01": "A2", "02": "A3", "03": "A4", "04": "A4", "05": "A5", "06": "A8", "07": "A7", "08": "A9",
             "09": "A10", "10": "T2", "11": "T1", "12": "T2", "13": "A11", "14": "A4"}
# Anillos de la referencia "Agentic AI Concepts 101" (del centro hacia fuera)
ANILLOS = [("LLMs", ["A4", "A5"]), ("Agentes", ["A9"]), ("Orquestadores", ["A10"]), ("Herramientas", ["A7", "A6"]),
           ("Memoria", ["A8", "A3"]), ("Entorno", ["A11", "T1", "T2", "T3", "A1", "A2"])]
# Repos clave -> producto del inventario
REPO_A_PRODUCTO = {
    "anthropics/claude-code": "Claude Code", "anthropics/skills": "Agent Skills",
    "anthropics/claude-agent-sdk-python": "Claude Agent SDK", "anthropics/claude-agent-sdk-typescript": "Claude Agent SDK",
    "openai/codex": "Codex (agente de software)", "openai/openai-agents-python": "OpenAI Agents SDK",
    "openai/openai-agents-js": "OpenAI Agents SDK", "openai/gpt-oss": "gpt-oss (120b / 20b)",
    "NVIDIA/TensorRT-LLM": "TensorRT-LLM", "NVIDIA/Megatron-LM": "Megatron-LM / NeMo", "NVIDIA/NeMo": "Megatron-LM / NeMo",
    "NVIDIA/Isaac-GR00T": "NVIDIA GR00T + Cosmos", "NVIDIA/Cosmos": "NVIDIA GR00T + Cosmos",
    "modelcontextprotocol/servers": "Model Context Protocol (MCP)", "modelcontextprotocol/python-sdk": "Model Context Protocol (MCP)",
    "modelcontextprotocol/typescript-sdk": "Model Context Protocol (MCP)", "modelcontextprotocol/modelcontextprotocol": "Model Context Protocol (MCP)",
    "modelcontextprotocol/ext-apps": "MCP Apps", "a2aproject/A2A": "Agent2Agent (A2A)", "a2aproject/a2a-python": "Agent2Agent (A2A)",
    "google-deepmind/gemma": "Gemma 3", "google-deepmind/alphafold3": "AlphaFold 3", "google-deepmind/alphafold": "AlphaFold 3",
}
KW_CAPA = [  # heurística de clasificación de repos por nombre/descripción/temas
    (r"\bmcp\b|model context protocol|mcp-|-mcp", "A7"), (r"\ba2a\b|agent2agent", "A10"),
    (r"orchestrat|multi-agent|swarm|workflow", "A10"), (r"agent|codex|claude-code|assistant", "A9"),
    (r"skill|plugin|tool|connector|sdk", "A7"), (r"memory|retriev|rag\b|vector|knowledge", "A8"),
    (r"tensorrt|inference|serving|triton|kernel|cutlass|cuda|nccl|dynamo", "A5"),
    (r"gpu|container|driver|k8s|kubernetes|dgx|cluster", "A2"), (r"dataset|data|benchmark|eval", "T2"),
    (r"safety|security|guardrail|alignment|red.?team", "T1"), (r"robot|isaac|cosmos|gr00t|physics|world", "A4"),
    (r"cookbook|quickstart|tutorial|example|demo|course|notebook", "A11"),
    (r"model|llm|gpt|gemma|whisper|clip|diffusion|transformer|megatron|nemo|alphafold", "A4"),
]


def capa_repo(r):
    texto = f"{r['nombre']} {r['descripcion']} {' '.join(r['temas'])}".lower()
    for patron, capa in KW_CAPA:
        if re.search(patron, texto):
            return capa
    return {"modelcontextprotocol": "A7", "a2aproject": "A10"}.get(r["org"], "A4")


def horas_desde(iso, ahora):
    try:
        t = datetime.fromisoformat(iso.replace("Z", "")).replace(tzinfo=timezone.utc)
        return (ahora - t).total_seconds() / 3600
    except Exception:
        return 1e9


def main():
    ahora = datetime.now(timezone.utc)
    aof = json.loads(AOF.read_text(encoding="utf-8"))
    gh = json.loads(GH.read_text(encoding="utf-8"))
    hist = [json.loads(x) for x in HIST.read_text(encoding="utf-8").splitlines() if x.strip()] if HIST.exists() else []
    previo = hist[-2]["estrellas"] if len(hist) >= 2 else {}

    inv = []
    for r in load_workbook(INV, read_only=True)["Inventario"].iter_rows(min_row=2, values_only=True):
        if r[0] and r[16] not in ("Superado", "Obsoleto"):
            inv.append({"id": r[0], "nombre": r[1], "tipo": r[2], "capa_inv": (r[3] or "")[:2], "org": r[4], "region": r[5],
                        "fecha": r[7], "desc": (r[8] or "")[:220], "relevancia": int(r[11] or 3), "fuente": r[13],
                        "confianza": r[15], "estado": r[16]})
    nombre_a_inv = {p["nombre"]: p for p in inv}

    # ---- línea de tiempo de modelos de frontera (incluye superados y radar)
    CARRILES = [("OpenAI", r"openai"), ("Anthropic", r"anthropic"), ("Google", r"google|deepmind"), ("Meta", r"\bmeta\b"),
                ("xAI", r"xai"), ("DeepSeek", r"deepseek"), ("Qwen", r"alibaba|qwen"), ("Kimi", r"moonshot"),
                ("GLM", r"zhipu|z\.ai"), ("Otros", r".")]
    frontera = []
    for r in load_workbook(INV, read_only=True)["Inventario"].iter_rows(min_row=2, values_only=True):
        if not r[0] or r[2] not in ("Modelo", "Familia de modelos") or (r[3] or "")[:2] not in ("03", "04", "08"):
            continue
        f = str(r[7] or "")
        if not re.match(r"^(2025|2026)", f):
            continue
        org = r[4] or ""
        carril = next(n for n, pat in CARRILES if re.search(pat, org.lower()))
        frontera.append({"id": r[0], "nombre": r[1], "org": org, "carril": carril, "fecha": f + ("-07" if len(f) == 4 else ""),
                         "aprox": len(f) == 4, "estado": r[16], "confianza": r[15], "desc": (r[8] or "")[:300], "fuente": r[13]})
    frontera.sort(key=lambda m: m["fecha"])

    nodos, enlaces = [], []

    def nodo(id_, tipo, nombre, grupo, peso=1, **extra):
        nodos.append({"id": id_, "tipo": tipo, "nombre": nombre, "grupo": grupo, "peso": peso, **extra})

    for a in aof["ara"]:
        nodo(a["id"], "capa", a["capa"], GRUPO[a["id"]], 10, desc=a["proposito"])
    for p in aof["procesos"]:
        if p["nivel"] == 2 and p.get("capas"):
            c0 = p["capas"][0]
            nodo("P" + p["id"], "proceso", p["nombre"], GRUPO.get(c0, "gobierno"), 2, ref=p["id"], desc=p.get("descripcion", ""))
            for c in p["capas"][:2]:
                enlaces.append(["P" + p["id"], c, "proceso"])
    for i in aof["aic"]:
        nodo("S:" + i["sigla"], "estandar", i["sigla"], GRUPO[i["capa"]], 3, desc=f"{i['nombre']} · {i['estado']}")
        enlaces.append(["S:" + i["sigla"], i["capa"], "estandar"])
    for p in inv:
        capa = INV_A_ARA.get(p["capa_inv"], "A4")
        nodo(p["id"], "tecnologia", p["nombre"], GRUPO[capa], 1 + p["relevancia"] / 2, org=p["org"], desc=p["desc"],
             fecha=p["fecha"], fuente=p["fuente"], estado=p["estado"], radar=p["estado"] == "Radar - por verificar")
        enlaces.append([p["id"], capa, "tecnologia"])
    for o in gh["orgs"]:
        nodo("O:" + o["login"], "org", o["nombre"], "org", 6, desc=f"{o['repos_publicos']} repos públicos · {o['activos_7d']} activos en 7 días",
             url=o["url"])
    rel_por_repo = {}
    for x in gh["releases"]:
        rel_por_repo.setdefault(x["repo"], []).append(x)
    senales = []
    for r in gh["repos"]:
        capa = capa_repo(r)
        h = horas_desde(r["push"], ahora)
        rels = rel_por_repo.get(r["id"], [])
        rel_reciente = any(horas_desde(x["fecha"], ahora) < 24 * 14 for x in rels if x["fecha"])
        delta = r["estrellas"] - previo[r["id"]] if r["id"] in previo else None
        senal = "release" if rel_reciente else ("push" if h < 72 else None)
        nodo("R:" + r["id"], "repo", r["nombre"], GRUPO[capa], 1 + min(r["estrellas"], 200000) ** 0.25 / 4, org=r["org"],
             estrellas=r["estrellas"], delta=delta, push=r["push"], url=r["url"], desc=r["descripcion"], senal=senal, capa=capa)
        enlaces.append(["R:" + r["id"], "O:" + r["org"], "org"])
        prod = REPO_A_PRODUCTO.get(r["id"])
        if prod and prod in nombre_a_inv:
            enlaces.append(["R:" + r["id"], nombre_a_inv[prod]["id"], "implementa"])
        else:
            enlaces.append(["R:" + r["id"], capa, "capa"])
        if senal:
            senales.append({"tipo": senal, "repo": r["id"], "horas": round(h, 1), "estrellas": r["estrellas"]})

    # vínculos proceso L3 -> tecnología (del framework) agregados a nivel L2
    ids_nodos = {n["id"] for n in nodos}
    for p in aof["procesos"]:
        if p["nivel"] == 3:
            for t in p.get("inventario", []):
                if t in ids_nodos and "P" + p["padre"] in ids_nodos:
                    enlaces.append(["P" + p["padre"], t, "usa"])
    enlaces = [list(e) for e in {tuple(e) for e in enlaces} if e[0] in ids_nodos and e[1] in ids_nodos]

    # ------------- datos de paneles
    anillos = []
    for nombre, capas in ANILLOS:
        miembros = [n for n in nodos if n["tipo"] == "tecnologia" and INV_A_ARA.get(next((p["capa_inv"] for p in inv if p["id"] == n["id"]), ""), "") in capas]
        miembros.sort(key=lambda n: -n["peso"])
        capa_de = {p["id"]: INV_A_ARA.get(p["capa_inv"], "A4") for p in inv}
        anillos.append({"anillo": nombre, "capas": capas, "total": len(miembros),
                        "items": [{"id": n["id"], "nombre": n["nombre"], "radar": n.get("radar", False), "peso": n["peso"], "capa": capa_de.get(n["id"]),
                                   "org": n.get("org"), "fecha": str(n.get("fecha") or ""), "estado": n.get("estado")} for n in miembros]})
    L3 = [p for p in aof["procesos"] if p["nivel"] == 3]
    verts = aof["verticales"]
    heat = [{"vertical": verts[v]["nombre"], "v": v,
             "n2026": [sum(1 for p in L3 if p["vertical"] == v and p["aut2026"] == k) for k in range(6)],
             "n2028": [sum(1 for p in L3 if p["vertical"] == v and p["aut2028"] == k) for k in range(6)]} for v in verts]
    eventos = []
    for x in gh["releases"][:14]:
        eventos.append({"t": x["fecha"], "tipo": "release", "txt": f"{x['repo']} publicó {x['tag']}", "url": x["url"], "nodo": "R:" + x["repo"]})
    for r in sorted(gh["repos"], key=lambda r: r["push"], reverse=True)[:30]:
        eventos.append({"t": r["push"], "tipo": "push", "txt": f"actividad en {r['id']} ★{r['estrellas']:,}".replace(",", "."), "url": r["url"], "nodo": "R:" + r["id"]})
    for p in inv:
        if p["estado"] == "Radar - por verificar":
            eventos.append({"t": str(p["fecha"] or ""), "tipo": "radar", "txt": f"radar: {p['nombre']} ({p['org']}) pendiente de verificar", "url": p["fuente"], "nodo": p["id"]})
    yt = json.loads((DATOS / "youtube_snapshot.json").read_text(encoding="utf-8")) if (DATOS / "youtube_snapshot.json").exists() else {"videos": [], "canales": [], "generado": ""}
    for v in yt["videos"][:15]:
        eventos.append({"t": v["fecha"][:19], "tipo": "video", "txt": f"{v['canal']}: {v['titulo']}", "url": v["url"]})
    fs = json.loads((DATOS / "fuentes_snapshot.json").read_text(encoding="utf-8")) if (DATOS / "fuentes_snapshot.json").exists() else {}
    for n in [x for x in fs.get("noticias", []) if x.get("fecha")][:14]:
        eventos.append({"t": n["fecha"][:19], "tipo": "noticia", "txt": f"{n['fuente']}: {n['titulo']}", "url": n["url"]})
    for p in fs.get("arxiv", [])[:6]:
        eventos.append({"t": p["fecha"][:19], "tipo": "paper", "txt": f"arXiv {p['id']}: {p['titulo']}", "url": p["url"]})
    hf = fs.get("huggingface", {}) or {}
    for m in hf.get("recientes", [])[:8]:
        eventos.append({"t": m["creado"][:19], "tipo": "modelo", "txt": f"Hugging Face: nuevo modelo {m['id']}", "url": m["url"], "nodo": "H:" + m["id"]})
    for m in hf.get("recientes", [])[:25]:
        nid = "H:" + m["id"]
        if nid not in ids_nodos:
            nodo(nid, "modelo", m["id"].split("/")[-1], "modelos", 1.6, org=m["autor"], desc=f"Modelo abierto de {m['autor']} en Hugging Face · {m['tarea']} · ♥ {m['likes']}",
                 url=m["url"], senal="modelo" if horas_desde(m["creado"], ahora) < 24 * 7 else None)
            ids_nodos.add(nid)
            enlaces.append([nid, "A4", "capa"])
    import sys as _s
    _s.path.insert(0, str(AQUI))
    from personas_arcs import ensamblar
    pa, pa_fuentes, pa_eventos = ensamblar()
    eventos += pa_eventos
    eventos.sort(key=lambda e: e["t"], reverse=True)

    fuentes = [{"fuente": f"GitHub · {o['nombre']}", "estado": "sincronizado", "pct": 100, "detalle": f"{sum(1 for r in gh['repos'] if r['org']==o['login'])} repos top · {o['activos_7d']} activos 7d", "fecha": gh["generado"]} for o in gh["orgs"]]
    fuentes += [
        {"fuente": "Inventario IA-Dominio", "estado": "sincronizado", "pct": 100, "detalle": f"{len(inv)} tecnologías vigentes", "fecha": datetime.fromtimestamp(INV.stat().st_mtime, timezone.utc).isoformat(timespec="seconds")},
        {"fuente": "Framework AOF", "estado": "sincronizado", "pct": 100, "detalle": f"{sum(1 for p in aof['procesos'] if p['nivel']>=2)} procesos", "fecha": aof["meta"]["fecha"]},
    ]
    for cat in dict.fromkeys(c["categoria"] for c in yt["canales"]):
        cs = [c for c in yt["canales"] if c["categoria"] == cat]
        fuentes.append({"fuente": f"YouTube · {cat}", "estado": "sincronizado", "pct": 100,
                        "detalle": f"{len(cs)} canales · {sum(c['recientes'] for c in cs)} videos en {yt.get('dias', 21)} días", "fecha": yt["generado"]})
    detalle = {"Hugging Face Hub": lambda e: f"{len(hf.get('tendencia', []))} en tendencia · {len(hf.get('recientes', []))} nuevos de {len(set(m['autor'] for m in hf.get('recientes', [])))} laboratorios",
               "arXiv": lambda e: f"{e.get('items', 0)} papers de agentes y multiagente",
               "Epoch AI": lambda e: f"{(fs.get('epoch') or {}).get('total', 0)} modelos de frontera con cómputo"}
    for nombre, e in (fs.get("estado") or {}).items():
        fuentes.append({"fuente": nombre, "estado": "sincronizado" if e.get("ok") else "error · datos previos", "pct": 100 if e.get("ok") else 40,
                        "detalle": detalle.get(nombre, lambda e: f"{e.get('items', 0)} elementos")(e), "fecha": e.get("fecha", "")})
    for nombre, e in (fs.get("estado_rss") or {}).items():
        fuentes.append({"fuente": f"RSS · {nombre}", "estado": "sincronizado" if e.get("ok") else "error · datos previos", "pct": 100 if e.get("ok") else 40,
                        "detalle": f"{e.get('items', 0)} publicaciones", "fecha": e.get("fecha", "")})
    fuentes += pa_fuentes

    estrellas_tot = sum(r["estrellas"] for r in gh["repos"])
    salida = {
        "meta": {"nombre": "ADN · Arquitectura Dinámica de Negocios con agentes", "version": "1.0", "generado": ahora.isoformat(timespec="seconds"),
                 "github": gh["generado"], "framework": aof["meta"]["version"]},
        "kpis": {"repos": len(gh["repos"]), "orgs": len(gh["orgs"]), "estrellas": estrellas_tot,
                 "senales": len(senales), "releases14": sum(1 for x in gh["releases"] if horas_desde(x["fecha"], ahora) < 24 * 14),
                 "tecnologias": len(inv), "procesos": sum(1 for p in aof["procesos"] if p["nivel"] >= 2),
                 "nodos": len(nodos), "enlaces": len(enlaces), "radar": sum(1 for p in inv if p["estado"] == "Radar - por verificar"),
                 "personas": len(pa["personas"]), "arcs": len(pa["arcs"]), "voces7": sum(1 for v in pa["voces"] if horas_desde(v["fecha"][:19], ahora) < 24 * 7),
                 "aal2026": round(sum(p["aut2026"] for p in L3) / len(L3), 2), "aal2028": round(sum(p["aut2028"] for p in L3) / len(L3), 2)},
        "grupos": {"infra": "Infraestructura", "modelos": "Modelos e inferencia", "herramientas": "Herramientas y runtime",
                   "memoria": "Conocimiento y memoria", "agentes": "Agentes y orquestación", "experiencia": "Experiencia",
                   "gobierno": "Gobierno y evaluación", "org": "Organizaciones"},
        "nodos": nodos, "enlaces": enlaces, "senales": senales, "anillos": anillos, "heat": heat, "eventos": eventos[:80],
        "fuentes": fuentes, "orgs": gh["orgs"],
        "noticias": fs.get("noticias", [])[:160], "papers": fs.get("arxiv", [])[:50],
        "hf": {"tendencia": hf.get("tendencia", [])[:20], "recientes": hf.get("recientes", [])[:30]},
        "epoch": fs.get("epoch", {}),
        "frontera": frontera,
        **pa,
        "aof": aof,
        "extra": {"noticias7": sum(1 for n in fs.get("noticias", []) if n.get("fecha") and horas_desde(n["fecha"][:19], ahora) < 24 * 7),
                  "papers": len(fs.get("arxiv", [])), "hf_nuevos7": sum(1 for m in hf.get("recientes", []) if horas_desde(m["creado"], ahora) < 24 * 7),
                  "fuentes_ok": None},
        "videos": yt["videos"][:150], "youtube": {"generado": yt["generado"], "canales": len(yt["canales"]),
                                                  "videos7": sum(1 for v in yt["videos"] if horas_desde(v["fecha"][:19], ahora) < 24 * 7)},
        "top_repos": {o["login"]: sorted([{"nombre": r["nombre"], "estrellas": r["estrellas"], "url": r["url"], "delta": (r["estrellas"] - previo[r["id"]]) if r["id"] in previo else None}
                                           for r in gh["repos"] if r["org"] == o["login"]], key=lambda x: -x["estrellas"])[:12] for o in gh["orgs"]},
    }
    SALIDA.write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Grafo: {len(nodos)} nodos, {len(enlaces)} enlaces, {len(senales)} señales -> {SALIDA} ({round(SALIDA.stat().st_size/1024)} KB)")


if __name__ == "__main__":
    main()
