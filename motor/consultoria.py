# -*- coding: utf-8 -*-
"""
ADN · Módulo de consultoría (iteración 10): biblioteca documental, bitácora de casos por sector
y evaluación de IA soberana. Se ejecuta después de radar.py y escribe la clave "consultoria" en adn_grafo.json.

Entradas (todo curado y con fuente):
  datos/semilla/sectores.json            19 sectores WACLIQ, reguladores, normas, procesos automatizables
  datos/semilla/fuentes_base.json        normas y marcos de referencia (EUR-Lex, OCDE, UNESCO, NIST, ISO…)
  datos/semilla/soberania_marco.json     instrumento ESIA: 7 pilares, preguntas por nivel, evidencia exigida
  datos/semilla/investigacion/*.json     casos curados, fuentes de soberanía y perfiles de país
  datos/registros_publicos.json          registros oficiales (EE. UU., Reino Unido): solo resumen aquí
Además recoge todas las URL de fuente ya presentes en el grafo (AOF, ARCS, AI 2027, radar) para verificarlas.
"""
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import verificar_fuentes  # noqa: E402

DATOS = AQUI.parent / "datos"
SEM = DATOS / "semilla"
INV = SEM / "investigacion"
GRAFO = DATOS / "adn_grafo.json"

AAL = {"asistida": "L1", "parcial": "L2", "condicional": "L3", "alta": "L4"}
PAISES = {"PER": "Perú", "CHL": "Chile", "BRA": "Brasil", "MEX": "México", "COL": "Colombia", "ARG": "Argentina",
          "URY": "Uruguay", "ECU": "Ecuador", "BOL": "Bolivia", "CRI": "Costa Rica", "PAN": "Panamá", "PRY": "Paraguay",
          "ESP": "España", "FRA": "Francia", "DEU": "Alemania", "PRT": "Portugal", "ITA": "Italia", "GBR": "Reino Unido",
          "USA": "Estados Unidos", "EU": "Unión Europea", "LATAM": "América Latina", "GLOBAL": "Global",
          "NLD": "Países Bajos", "SWE": "Suecia", "DNK": "Dinamarca", "FIN": "Finlandia", "IRL": "Irlanda",
          "BEL": "Bélgica", "CHE": "Suiza", "NOR": "Noruega", "AUT": "Austria", "POL": "Polonia", "EST": "Estonia",
          "MULTI": "Multinacional", "GLB": "Global", "SGP": "Singapur", "IND": "India", "CHN": "China", "JPN": "Japón", "KOR": "Corea del Sur", "ISR": "Israel",
          "ARE": "Emiratos Árabes Unidos", "SAU": "Arabia Saudita", "CAN": "Canadá", "AUS": "Australia", "DOM": "Rep. Dominicana",
          "GTM": "Guatemala", "SLV": "El Salvador", "HND": "Honduras", "NIC": "Nicaragua", "VEN": "Venezuela", "CUB": "Cuba"}


def leer(p, defecto):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return defecto
    except json.JSONDecodeError as e:
        print(f"  AVISO {Path(p).name}: JSON inválido ({e}); se ignora")
        return defecto


def norm_url(u):
    u = (u or "").strip()
    return u[:-1] if u.endswith("/") and u.count("/") > 3 else u


def dominio(u):
    m = re.match(r"https?://(?:www\.)?([^/]+)", u or "")
    return m.group(1) if m else ""


class Biblioteca:
    def __init__(self):
        self.por_url, self.por_id = {}, {}

    def agregar(self, f, uso=None, origen="curada"):
        url = (f.get("url") or "").strip()  # se conserva tal cual (algunas webs exigen la barra final)
        clave = norm_url(url)  # solo para detectar duplicados
        if not url.startswith("http"):
            return None
        e = self.por_url.get(clave)
        if not e:
            fid = f.get("id") or "F-" + hashlib.sha1(url.encode()).hexdigest()[:8].upper()
            while fid in self.por_id and self.por_id[fid]["url"] != url:
                fid += "x"
            e = {"id": fid, "titulo": f.get("titulo") or dominio(url), "emisor": f.get("emisor") or dominio(url),
                 "ambito": f.get("ambito", ""), "tipo": f.get("tipo", "referencia"), "nivel": f.get("nivel", ""),
                 "fecha": str(f.get("fecha", "") or ""), "url": url, "resumen": f.get("resumen", ""),
                 "pilares": list(f.get("pilares", [])), "sectores": list(f.get("sectores", [])), "aof": list(f.get("aof", [])),
                 "origen": origen, "usos": []}
            self.por_url[clave] = e
            self.por_id[fid] = e
        else:  # completa campos vacíos y une etiquetas
            for k in ("titulo", "emisor", "ambito", "nivel", "fecha", "resumen"):
                if not e.get(k) and f.get(k):
                    e[k] = str(f[k])
            if f.get("id") and f["id"] not in self.por_id:
                self.por_id[f["id"]] = e
            for k in ("pilares", "sectores", "aof"):
                e[k] = sorted(set(e[k]) | set(f.get(k, [])))
            if e["origen"] != "curada" and origen == "curada":
                e["origen"] = "curada"
        if uso and uso not in e["usos"]:
            e["usos"].append(uso)
        return e["id"]

    def id_de(self, ref):
        if not ref:
            return None
        if ref in self.por_id:
            return self.por_id[ref]["id"]
        u = norm_url(ref)
        if u in self.por_url:
            return self.por_url[u]["id"]
        if u.startswith("http"):
            return self.agregar({"url": ref.strip()})
        return None


def casos_curados(bib, sectores_ids):
    casos, descartados = [], 0
    for p in sorted(INV.glob("casos_*.json")):
        for c in leer(p, []):
            fuentes = [f for f in c.get("fuentes", []) if str(f.get("url", "")).startswith("http")]
            if not fuentes or c.get("sector") not in sectores_ids:
                descartados += 1
                continue
            ids = []
            for f in fuentes:
                f = dict(f, sectores=[c["sector"]], ambito=f.get("ambito") or c.get("pais", ""))
                ids.append(bib.agregar(f, {"t": "caso", "id": c["id"]}))
            res = []
            for r in c.get("resultados", []) or []:
                i = r.get("fuente", 1)
                res.append({"metrica": r.get("metrica", ""), "valor": r.get("valor", ""),
                            "fuente": ids[i - 1] if isinstance(i, int) and 0 < i <= len(ids) else ids[0]})
            niveles = [f.get("nivel", "C") for f in fuentes]
            casos.append({
                "id": c["id"], "sector": c["sector"], "titulo": c.get("titulo", ""), "org": c.get("organizacion", ""),
                "tipo_org": c.get("tipo_org", ""), "pais": c.get("pais", ""), "anio": c.get("anio"),
                "problema": c.get("problema", ""), "solucion": c.get("solucion", ""), "tec": c.get("tecnologia", []),
                "proceso": c.get("proceso", ""), "autonomia": c.get("autonomia", ""), "aal": AAL.get(c.get("autonomia", ""), ""),
                "estado": c.get("estado", ""), "resultados": res, "riesgos": c.get("riesgos", ""), "fuentes": ids,
                "evidencia": "A" if "A" in niveles else ("B" if "B" in niveles else "C")})
    return casos, descartados


def main():
    t0 = datetime.now(timezone.utc)
    G = leer(GRAFO, None)
    if G is None:
        print("Falta adn_grafo.json; ejecute construir_grafo.py antes")
        return
    sect = leer(SEM / "sectores.json", {"sectores": []})["sectores"]
    sids = {s["id"] for s in sect}
    marco = leer(SEM / "soberania_marco.json", {})
    bib = Biblioteca()

    for f in leer(SEM / "fuentes_base.json", []):
        bib.agregar(f)
    for f in leer(INV / "fuentes_soberania.json", []):
        bib.agregar(f)

    casos, desc = casos_curados(bib, sids)

    # normas de cada sector -> ids de la biblioteca
    for s in sect:
        s["normas_ok"] = [x for x in (bib.id_de(n) for n in s.get("normas", [])) if x]
        s["normas_pend"] = [n for n in s.get("normas", []) if not bib.id_de(n)]
        for n in s["normas_ok"]:
            bib.por_id[n]["sectores"] = sorted(set(bib.por_id[n]["sectores"]) | {s["id"]})
            u = {"t": "sector", "id": s["id"]}
            if u not in bib.por_id[n]["usos"]:
                bib.por_id[n]["usos"].append(u)

    # preguntas del instrumento ESIA -> referencias
    for modo, qs in marco.get("preguntas", {}).items():
        for q in qs:
            q["refs"] = [x for x in (bib.id_de(r) for r in q.get("refs", [])) if x]
            for r in q["refs"]:
                u = {"t": "pregunta", "id": q["id"]}
                if u not in bib.por_id[r]["usos"]:
                    bib.por_id[r]["usos"].append(u)
                bib.por_id[r]["pilares"] = sorted(set(bib.por_id[r]["pilares"]) | {q["pilar"]})

    # perfiles de país
    paises = leer(INV / "soberania_paises.json", {})
    for cod, p in paises.items():
        p.setdefault("nombre", PAISES.get(cod, cod))
        for h in p.get("hechos", []):
            h["fuente"] = bib.id_de(h.get("fuente"))
            if h["fuente"]:
                u = {"t": "pais", "id": cod}
                e = bib.por_id[h["fuente"]]
                if u not in e["usos"]:
                    e["usos"].append(u)
                e["pilares"] = sorted(set(e["pilares"]) | {h.get("pilar", "")} - {""})
        for i in p.get("indices", []):
            i["fuente"] = bib.id_de(i.get("fuente"))

    # todas las fuentes ya citadas por el resto del framework
    aof = G.get("aof", {})
    for k, v in (aof.get("inventario") or {}).items():
        bib.agregar({"url": v.get("fuente"), "titulo": v.get("nombre"), "emisor": v.get("org"), "fecha": v.get("fecha"),
                     "aof": ["AFM"]}, {"t": "aof", "id": k}, origen="AOF · inventario")
    for a in G.get("arcs", []):
        bib.agregar({"url": a.get("fuente"), "titulo": a.get("nombre"), "aof": ["ARCS"]}, {"t": "arcs", "id": a.get("id")},
                    origen="ARCS")
    for a in G.get("ai2027", []):
        for k in ("fuente", "fuente_realidad", "url"):
            if isinstance(a.get(k), str):
                bib.agregar({"url": a[k], "titulo": a.get("titulo")}, {"t": "ai2027", "id": a.get("id")}, origen="AI 2027")
    ri = G.get("radar", {}).get("indicadores") or []
    for i in (ri.values() if isinstance(ri, dict) else ri):
        bib.agregar({"url": i.get("url"), "titulo": (i.get("fuente") or "") + " · " + i.get("nombre", ""), "emisor": i.get("fuente"),
                     "tipo": "dataset", "nivel": "B"}, {"t": "indicador", "id": i.get("id")}, origen="Radar")

    # verificación de enlaces
    ver = verificar_fuentes.verificar([e["url"] for e in bib.por_url.values()])
    for e in bib.por_url.values():
        v = ver.get(e["url"], {})
        e["ver"] = {k: v.get(k, "") for k in ("estado", "codigo", "fecha", "archivo", "archivo_fecha")}

    # resumen de registros públicos por sector (el detalle se carga aparte)
    reg = leer(DATOS / "registros_publicos.json", {"fuentes": {}})
    reg_sector = defaultdict(Counter)
    for k, f in reg.get("fuentes", {}).items():
        for r in f.get("registros", []):
            reg_sector[r["s"]][k] += 1
    reg_meta = {k: {"fuente": f["fuente"], "url": f["url"], "total": f.get("total"), "n": len(f.get("registros", []))}
                for k, f in reg.get("fuentes", {}).items()}

    por_sector = Counter(c["sector"] for c in casos)
    for s in sect:
        s["n_casos"] = por_sector.get(s["id"], 0)
        s["n_registros"] = dict(reg_sector.get(s["id"], {}))

    lib = sorted(bib.por_url.values(), key=lambda e: (e["origen"] != "curada", e["ambito"] or "~", e["titulo"]))
    est = Counter(e["ver"]["estado"] or "pendiente" for e in lib)
    salida = {
        "generado": t0.isoformat(timespec="seconds"),
        "sectores": sect, "casos": casos, "marco": marco, "paises": paises, "nombres_pais": PAISES,
        "biblioteca": lib, "registros": reg_meta,
        "stats": {"casos": len(casos), "descartados": desc, "paises_caso": len({c["pais"] for c in casos}),
                  "fuentes": len(lib), "curadas": sum(e["origen"] == "curada" for e in lib), "verificacion": dict(est),
                  "registros": sum(m["n"] for m in reg_meta.values()),
                  "evidencia": dict(Counter(c["evidencia"] for c in casos))}}
    G["consultoria"] = salida
    G.setdefault("kpis", {})["casos"] = len(casos)
    GRAFO.write_text(json.dumps(G, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    s = salida["stats"]
    print(f"OK consultoría: {s['casos']} casos ({desc} descartados), {s['fuentes']} fuentes "
          f"({s['curadas']} curadas) · verificación {s['verificacion']} · {s['registros']} registros oficiales")


if __name__ == "__main__":
    main()
