# -*- coding: utf-8 -*-
"""
ADN · Radar de la transición (iteración 9) — cálculo del Índice de Transición Agéntica (ITA) e informe semanal.

Método (público y reproducible):
  1. Para cada indicador se calcula su variación interanual g (logarítmica si transf=log, absoluta si transf=dif).
  2. g se compara con la historia del propio indicador: z robusto = (g - mediana) / (1,4826 · MAD).
  3. Ritmo = 50 + 50 · tanh(sentido · z / 1,5)  ->  50 = ritmo histórico normal; >55 acelera; <45 frena.
  4. Sector = media de sus indicadores con sentido ≠ 0; capa = media de sus sectores; ITA = media ponderada de capas.
  5. El histórico del ITA se reconstruye trimestralmente usando solo los datos disponibles hasta cada fecha
     (con cifras ya revisadas: es una aproximación, no lo que se habría visto en tiempo real).
Entrada: datos/radar_series.json + datos/adn_grafo.json.  Salida: clave "radar" en adn_grafo.json,
datos/radar_historia.json (una foto por corrida) y datos/informes/AAAA-Www.md (informe de la semana).
"""
import bisect
import json
import math
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

AQUI = Path(__file__).resolve().parent
DATOS = AQUI.parent / "datos"
SERIES = DATOS / "radar_series.json"
GRAFO = DATOS / "adn_grafo.json"
HIST = DATOS / "radar_historia.json"
INFORMES = DATOS / "informes"
HOY = date.today()

PESOS = {"IA": 0.40, "Economía": 0.35, "Civilización": 0.25}
ANILLOS = [(70, "Acelera fuerte"), (55, "Acelera"), (45, "Ritmo normal"), (30, "Frena"), (-1, "Frena fuerte")]
CADENAS = [
    ("Capacidad → costo → adopción → productividad", ["c1", "a4", "a5", "t1"],
     "Si los agentes hacen tareas más largas y el cómputo se abarata, las empresas adoptan y debería verse en la productividad."),
    ("Cómputo → energía → inversión", ["k2", "k9", "i7", "i8"],
     "Más clusters exigen más electricidad y más centros de datos; los ingresos de NVIDIA miden la demanda."),
    ("Capacidad económica → trabajo → sociedad", ["c7", "a6", "t3", "g1"],
     "Cuando la IA gana a expertos en tareas reales, cambian las vacantes, el empleo expuesto y la preocupación social."),
    ("Difusión → soberanía", ["v1", "v4", "v3", "v2"],
     "Si se cierran las brechas abierto/cerrado y EE.UU./China, y el cómputo se reparte, la IA es más multipolar."),
]
ACCION = {  # qué hacer en el framework AOF cuando un sector acelera
    "capacidad": "Revisar en eAOM los procesos con autonomía AAL ≥ 3 prevista: lo que hoy es piloto puede pasar a producción.",
    "computo": "Recalcular costos de inferencia en la capa A1–A2 (ARA): el costo por tarea cae y cambia el caso de negocio.",
    "inversion": "Vigilar concentración de proveedores (AIC) y planes de salida; el capital sigue entrando a la infraestructura.",
    "adopcion": "Priorizar casos de uso con KPIs AKM medibles: la adopción ya es masiva y la ventaja está en ejecutar.",
    "trabajo": "Mapear roles expuestos en tu organización (pestaña Mi exposición) y planear reconversión antes que recorte.",
    "ciencia": "Revisar el directorio de Personas y los papers recientes: el conocimiento nuevo llega más rápido que antes.",
    "seguridad": "Reforzar las puertas G3 (evaluación) y G5 (operación) del ALC y revisar los riesgos ARCS que suben.",
    "soberania": "Evaluar modelos de pesos abiertos y opciones locales (IA soberana) para reducir dependencia.",
}


def od(f):
    return date.fromisoformat(f[:10]).toordinal()


def crecimientos(serie, transf):
    """[(ordinal, g)] variación contra el punto de ~12 meses antes."""
    fs = [od(f) for f, _ in serie]
    vs = [v for _, v in serie]
    out = []
    for i, (d, v) in enumerate(zip(fs, vs)):
        j = bisect.bisect_right(fs, d - 360) - 1
        if j < 0 or d - fs[j] > 430 or v is None or vs[j] is None:
            continue
        if transf == "log":
            if v <= 0 or vs[j] <= 0:
                continue
            g = math.log(v / vs[j])
        elif transf == "logit":  # porcentajes que se saturan cerca de 100
            lg = lambda x: math.log(min(max(x, 0.5), 99.5) / (100 - min(max(x, 0.5), 99.5)))
            g = lg(v) - lg(vs[j])
        else:
            g = v - vs[j]
        out.append((d, g))
    return out


def mediana(xs):
    s = sorted(xs)
    n = len(s)
    return 0.0 if not n else (s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2)


def ritmo_en(gs, t, sentido, max_edad):
    """Ritmo del indicador en la fecha t (ordinal) usando solo datos ≤ t."""
    k = bisect.bisect_right([d for d, _ in gs], t)
    hist = [g for _, g in gs[:k]]
    if not hist or t - gs[k - 1][0] > max_edad:
        return None
    g = hist[-1]
    if len(hist) < 4:
        return {"score": 50.0, "z": 0.0, "g": g, "corta": True}
    med = mediana(hist)
    mad = mediana([abs(x - med) for x in hist]) * 1.4826
    if mad <= 1e-12:
        m = sum(hist) / len(hist)
        mad = (sum((x - m) ** 2 for x in hist) / len(hist)) ** 0.5
    z = 0.0 if mad <= 1e-12 else max(-3.0, min(3.0, (g - med) / mad))
    s = sentido if sentido else 1
    return {"score": round(50 + 50 * math.tanh(s * z / 1.5), 1), "z": round(z, 2), "g": g, "corta": False}


def anillo(score):
    return next(n for lim, n in ANILLOS if score >= lim)


def reducir(serie, n=140):
    if len(serie) <= n:
        return serie
    paso = len(serie) / n
    idx = sorted({int(i * paso) for i in range(n)} | {len(serie) - 1})
    return [serie[i] for i in idx]


def agregar(estados, sectores):
    """estados {id: (indicador, ritmo)} -> (sectores, capas, ita)."""
    sec = {}
    for i, r in estados.values():
        if i["sentido"] and r:
            sec.setdefault(i["sector"], []).append(r["score"])
    sec = {k: round(sum(v) / len(v), 1) for k, v in sec.items() if v}
    cap = {}
    for k, v in sec.items():
        cap.setdefault(sectores[k][1], []).append(v)
    cap = {k: round(sum(v) / len(v), 1) for k, v in cap.items()}
    w = sum(PESOS[k] for k in cap)
    ita = round(sum(PESOS[k] * v for k, v in cap.items()) / w, 1) if w else None
    return sec, cap, ita


def main():
    S = json.loads(SERIES.read_text(encoding="utf-8"))
    G = json.loads(GRAFO.read_text(encoding="utf-8"))
    sectores = {k: tuple(v) for k, v in S["sectores"].items()}
    inds = [i for i in S["indicadores"] if i["serie"]]
    gs = {i["id"]: crecimientos(i["serie"], i["transf"]) for i in inds}
    edad = {i["id"]: (800 if i["freq"] == "anual" else 420) for i in inds}
    t_hoy = HOY.toordinal()

    def foto(t):
        return {i["id"]: (i, ritmo_en(gs[i["id"]], t, i["sentido"], edad[i["id"]])) for i in inds}

    ahora, antes, hace12 = foto(t_hoy), foto(t_hoy - 91), foto(t_hoy - 365)
    sec, cap, ita = agregar(ahora, sectores)
    sec_a, cap_a, ita_a = agregar(antes, sectores)
    _, _, ita_12 = agregar(hace12, sectores)

    # histórico trimestral reconstruido
    historia, hist_ind = [], []
    ids_ind = [i["id"] for i in inds]
    y, q = 2018, 1
    while date(y, 3 * q, 1) <= HOY:
        t = (date(y + (q == 4), (3 * q) % 12 + 1, 1) - timedelta(days=1))
        t = min(t, HOY)
        f_ = foto(t.toordinal())
        s_, c_, i_ = agregar(f_, sectores)
        hist_ind.append([(f_[k][1] or {}).get("score") for k in ids_ind])
        historia.append([t.isoformat(), i_, c_.get("IA"), c_.get("Economía"), c_.get("Civilización"), s_])
        y, q = (y + 1, 1) if q == 4 else (y, q + 1)
    if historia[-1][0] != HOY.isoformat():
        historia.append([HOY.isoformat(), ita, cap.get("IA"), cap.get("Economía"), cap.get("Civilización"), sec])
        hist_ind.append([(ahora[k][1] or {}).get("score") for k in ids_ind])

    salida_ind = []
    for i in inds:
        r, ra = ahora[i["id"]][1], antes[i["id"]][1]
        ult = i["serie"][-1]
        g = r["g"] if r else None
        if g is None:
            crec = None
        elif i["transf"] == "log":
            crec = round(100 * (math.exp(g) - 1), 1)
        elif i["transf"] == "logit":  # se informa en puntos porcentuales
            ant = [v for f, v in i["serie"] if od(f) <= od(ult[0]) - 360]
            crec = round(ult[1] - ant[-1], 2) if ant else None
        else:
            crec = round(g, 3)
        salida_ind.append({k: i[k] for k in ("id", "nombre", "sector", "capa", "unidad", "transf", "sentido", "fuente", "url", "nota", "tipo", "freq")} | {
            "ultimo": ult, "crec": crec, "score": r["score"] if r else None, "antes": ra["score"] if ra else None,
            "z": r["z"] if r else None, "corta": bool(r and r["corta"]), "anillo": anillo(r["score"]) if r else "Sin dato reciente",
            "desactualizado": (t_hoy - od(ult[0])) > edad[i["id"]], "serie": reducir(i["serie"])})

    # contexto interno (no entra al índice: sin series comparables)
    arcs = G.get("arcs", [])
    feed = G.get("arcs_feed", [])
    lim30 = (HOY - timedelta(days=30)).isoformat()
    sube = sorted([a for a in arcs if str(a.get("tendencia", "")).lower().startswith(("sube", "al alza", "crec", "aument"))],
                  key=lambda a: -((a.get("severidad") or 0) * (a.get("probabilidad") or 0)))
    top_riesgo = sorted(arcs, key=lambda a: -((a.get("severidad") or 0) * (a.get("probabilidad") or 0)))[:5]
    contexto = {
        "centros": S.get("centros"),
        "aei": S.get("aei"),
        "arcs": {"total": len(arcs), "senales30": sum(1 for f in feed if (f.get("fecha") or "") >= lim30),
                 "riesgo_medio": round(sum((a.get("severidad") or 0) * (a.get("probabilidad") or 0) for a in arcs) / max(1, len(arcs)), 1),
                 "suben": [{"id": a["id"], "nombre": a["nombre"], "cat": a.get("cat"), "sp": (a.get("severidad") or 0) * (a.get("probabilidad") or 0)} for a in sube[:6]],
                 "top": [{"id": a["id"], "nombre": a["nombre"], "cat": a.get("cat"), "sp": (a.get("severidad") or 0) * (a.get("probabilidad") or 0)} for a in top_riesgo]},
        "ai2027": G.get("ai2027_tally"),
    }
    por_id = {i["id"]: i for i in salida_ind}
    cadenas = [{"nombre": n, "nodos": [x for x in ids if x in por_id], "texto": t} for n, ids, t in CADENAS]

    radar = {"generado": datetime.now(timezone.utc).isoformat(timespec="seconds"), "series_generadas": S.get("generado"),
             "ita": {"valor": ita, "antes": ita_a, "hace12m": ita_12, "estado": anillo(ita) if ita is not None else ""},
             "capas": {k: {"score": v, "antes": cap_a.get(k), "peso": PESOS[k]} for k, v in cap.items()},
             "sectores": {k: {"nombre": sectores[k][0], "capa": sectores[k][1], "score": sec.get(k), "antes": sec_a.get(k),
                              "accion": ACCION.get(k, "")} for k in sectores},
             "pesos": PESOS, "anillos": [n for _, n in ANILLOS], "historia": historia, "historia_ind": {"ids": ids_ind, "s": hist_ind}, "indicadores": salida_ind,
             "cadenas": cadenas, "contexto": contexto, "pais": S.get("pais"), "estado_fuentes": S.get("estado"),
             "metodologia": (__doc__ or "").split("Método (público y reproducible):")[-1].split("Entrada:")[0].strip()}
    radar["informe"] = informe(radar, G)

    G["radar"] = radar
    G.setdefault("kpis", {})["ita"] = ita
    GRAFO.write_text(json.dumps(G, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    h = json.loads(HIST.read_text(encoding="utf-8")) if HIST.exists() else []
    h = [x for x in h if x["fecha"] != HOY.isoformat()] + [{"fecha": HOY.isoformat(), "ita": ita, "capas": cap, "sectores": sec}]
    HIST.write_text(json.dumps(h[-800:], ensure_ascii=False, indent=0), encoding="utf-8")
    print(f"OK radar -> ITA {ita} ({anillo(ita)}) · hace 3 meses {ita_a} · hace 12 meses {ita_12} · {len(salida_ind)} indicadores")


def fmt(v):
    if v is None:
        return "—"
    a = abs(v)
    for lim, suf in ((1e12, " billones"), (1e9, " mil M"), (1e6, " M")):
        if a >= lim:
            return f"{v / lim:.1f}{suf}".replace(".", ",")
    if a >= 1000:
        return f"{v:,.0f}".replace(",", ".")
    return (f"{v:.2f}" if a < 10 else f"{v:.1f}").replace(".", ",")


def informe(R, G):
    iso = HOY.isocalendar()
    semana = f"{iso[0]}-W{iso[1]:02d}"
    ita, I = R["ita"], R["indicadores"]
    delta = None if ita["antes"] is None else round(ita["valor"] - ita["antes"], 1)
    movs = sorted([i for i in I if i["score"] is not None and i["antes"] is not None and i["sentido"] and not i["desactualizado"]],
                  key=lambda i: i["score"] - i["antes"])
    suben, bajan = movs[::-1][:3], movs[:2]
    por = {i["id"]: i for i in I}
    sec = sorted([(k, v) for k, v in R["sectores"].items() if v["score"] is not None], key=lambda kv: -kv[1]["score"])
    c1 = por.get("c1")
    horas = c1["ultimo"][1] / 60 if c1 else None
    tres = []
    if c1:
        tres.append(f"En tareas de ingeniería de software, el mejor modelo medido por METR ({c1['ultimo'][0][:7]}) completa con 50 % de éxito tareas que a un experto le toman **{fmt(horas)} horas** (con un intervalo de confianza amplio).")
    if por.get("i8"):
        tres.append(f"Ingresos de NVIDIA por centros de datos: **{fmt(por['i8']['ultimo'][1])} USD** en el trimestre fiscal que cerró en {por['i8']['ultimo'][0][:7]} ({'+' if (por['i8']['crec'] or 0) >= 0 else ''}{fmt(por['i8']['crec'])} % interanual).")
    if por.get("c7"):
        tres.append(f"En GDPval (dato de {por['c7']['ultimo'][0][:7]}) el mejor modelo **supera al experto humano en el {fmt(por['c7']['ultimo'][1])} %** de las tareas, sin contar empates.")
    arcs = R["contexto"]["arcs"]
    feed = sorted(G.get("arcs_feed", []), key=lambda f: f.get("fecha") or "", reverse=True)
    alerta = None
    if arcs["suben"]:
        a = arcs["suben"][0]
        alerta = f"Riesgo ARCS al alza: **{a['nombre']}** (severidad × probabilidad = {a['sp']})."
    elif arcs["top"]:
        a = arcs["top"][0]
        alerta = f"Riesgo ARCS más alto: **{a['nombre']}** (S×P = {a['sp']})."
    nuevos = sorted(G.get("frontera", []), key=lambda m: m.get("fecha") or "", reverse=True)[:4]
    L = [f"# Informe semanal del radar · {semana}", "",
         f"**Índice de Transición Agéntica: {fmt(ita['valor'])}** — {ita['estado'].lower()}"
         + (f" ({delta:+.1f} frente a hace 3 meses).".replace(".", ",", 1) if delta is not None else "."), "",
         "50 = ritmo histórico normal de cada indicador. Más de 55: acelera. Menos de 45: frena.", "",
         "## Tres números", *[f"- {t}" for t in tres], ""]
    if alerta:
        L += ["## Una alerta", f"- {alerta}"]
        if feed:
            L.append(f"- Última señal de riesgo: [{feed[0]['titulo']}]({feed[0]['url']}) · {feed[0]['fuente']}")
        L.append("")
    L += ["## Qué se movió (últimos 3 meses)"]
    L += [f"- ▲ **{i['nombre']}**: ritmo {i['antes']:.0f} → {i['score']:.0f}" for i in suben]
    L += [f"- ▼ **{i['nombre']}**: ritmo {i['antes']:.0f} → {i['score']:.0f}" for i in bajan]
    L += ["", "## Sectores", *[f"- {v['nombre']}: **{v['score']:.0f}** ({anillo(v['score']).lower()})" for k, v in sec], ""]
    if nuevos:
        L += ["## Frontera reciente", *[f"- {m['nombre']} ({m.get('org', '')}, {m.get('fecha', '')})" for m in nuevos], ""]
    if R["contexto"].get("ai2027"):
        t = R["contexto"]["ai2027"]
        L += ["## Pronóstico AI 2027", f"- En línea: {t.get('en linea', 0)} · no ocurrido: {t.get('no ocurrido', 0)} · pendientes: {t.get('pendiente', 0)}", ""]
    L += ["## Qué hacer"]
    L += [f"- **{v['nombre']}** ({v['score']:.0f}): {v['accion']}" for k, v in sec[:3]]
    L += ["", "_Generado automáticamente por el radar AOF · ADN. Fuentes y método en la pestaña Radar → Metodología. No es asesoría financiera._"]
    md = "\n".join(L)
    INFORMES.mkdir(exist_ok=True)
    (INFORMES / f"{semana}.md").write_text(md, encoding="utf-8")
    archivo = sorted(p.stem for p in INFORMES.glob("*.md"))
    return {"semana": semana, "markdown": md, "archivo": archivo[-26:]}


if __name__ == "__main__":
    main()
