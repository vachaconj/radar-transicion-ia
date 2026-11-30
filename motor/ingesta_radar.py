# -*- coding: utf-8 -*-
"""
ADN · Radar de la transición (iteración 9) — ingesta de indicadores.

Descarga series de tiempo de fuentes públicas y gratuitas (sin claves):
  FRED (St. Louis Fed)            economía y trabajo de EE.UU. (fredgraph.csv)
  Epoch AI                        benchmarks (METR, ECI, SWE-bench, FrontierMath, GPQA, GDPval), modelos, clusters, hardware
  Our World in Data               inversión privada en IA, robots, publicaciones, sistemas a gran escala
  Banco Mundial (API v2)          capa por país (internet, I+D, investigadores, exportaciones TIC, ...)
  Anthropic Economic Index (HF)   exposición observada de ocupaciones a la IA
Salida: datos/radar_series.json  (si una fuente falla se conserva la serie anterior)
"""
import csv
import io
import json
import sys
import time
import urllib.request
import zipfile
from datetime import date, datetime, timezone
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

AQUI = Path(__file__).resolve().parent
DATOS = AQUI.parent / "datos"
SALIDA = DATOS / "radar_series.json"
UA = {"User-Agent": "Mozilla/5.0 (IA-Dominio-Radar)"}
HOY = date.today()

# ---------------------------------------------------------------- catálogo de indicadores
# sector: capacidad, computo, inversion, adopcion, trabajo, ciencia, seguridad, soberania
# transf: log (crecimiento %) | dif (cambio absoluto) ; sentido: +1 / -1 entra al índice, 0 = contexto
SECTORES = {
    "capacidad": ("Capacidad", "IA"), "computo": ("Cómputo", "IA"), "inversion": ("Inversión", "Economía"),
    "adopcion": ("Adopción", "Economía"), "trabajo": ("Trabajo y productividad", "Economía"),
    "ciencia": ("Ciencia y conocimiento", "Civilización"), "seguridad": ("Seguridad y riesgo", "Civilización"),
    "soberania": ("Soberanía y difusión", "Civilización"),
}
FRED = [  # id, serie, nombre, sector, unidad, transf, sentido, nota
    ("k5", "IPG3344S", "Producción de semiconductores (EE.UU.)", "computo", "índice 2022=100", "log", 1, "Producción industrial, semiconductores y componentes."),
    ("k6", "PCU33443344", "Precio de semiconductores (PPI EE.UU.)", "computo", "índice", "log", -1, "Si baja, el cómputo se abarata."),
    ("k7", "IPG2211S", "Producción del sector eléctrico: generación, transmisión y distribución (EE.UU.)", "computo", "índice 2022=100", "log", 1, "La IA tira de la demanda eléctrica."),
    ("k8", "APU000072610", "Precio de la electricidad (EE.UU.)", "computo", "USD/kWh", "log", 0, "Contexto: presión de costo energético."),
    ("i1", "A679RC1Q027SBEA", "Inversión en equipos y software de información (EE.UU.)", "inversion", "mil M USD anual", "log", 1, "BEA, inversión fija privada."),
    ("i2", "B985RC1Q027SBEA", "Inversión en software (EE.UU.)", "inversion", "mil M USD anual", "log", 1, "BEA, productos de propiedad intelectual."),
    ("i3", "Y033RC1Q027SBEA", "Inversión en equipo no residencial (EE.UU.)", "inversion", "mil M USD anual", "log", 1, "Incluye servidores y equipo informático; los edificios de centros de datos no (están en estructuras)."),
    ("i5", "NASDAQCOM", "Índice NASDAQ Composite", "inversion", "puntos (cierre)", "log", 0, "Contexto: termómetro del mercado tecnológico; que suba no significa necesariamente que la transición acelere. No es recomendación de inversión."),
    ("a3", "CES5051800001", "Empleo en infraestructura de cómputo y hosting (EE.UU.)", "adopcion", "miles", "log", 1, "Proveedores de cómputo, procesamiento de datos y hosting."),
    ("a4", "PCU518210518210", "Precio del procesamiento de datos y hosting (PPI EE.UU.)", "adopcion", "índice", "log", -1, "Si baja, adoptar cuesta menos."),
    ("t1", "OPHNFB", "Productividad laboral (EE.UU.)", "trabajo", "índice 2017=100", "log", 1, "Producto por hora, sector empresarial no agrícola."),
    ("t2", "GDPC1", "PIB real (EE.UU.)", "trabajo", "mil M USD 2017", "log", 1, "Crecimiento económico agregado."),
    ("t3", "CES6054150001", "Empleo en diseño de sistemas informáticos (EE.UU.)", "trabajo", "miles", "log", 0, "Contexto: primera línea de exposición a agentes de código."),
    ("t4", "USINFO", "Empleo en el sector información (EE.UU.)", "trabajo", "miles", "log", 0, "Contexto: medios, software, telecom, datos."),
    ("t5", "JTS540099JOL", "Vacantes en servicios profesionales y empresariales (EE.UU.)", "trabajo", "miles", "log", 0, "Contexto: JOLTS, sector de servicios profesionales y empresariales."),
    ("t6", "UNRATE", "Tasa de desempleo (EE.UU.)", "trabajo", "%", "dif", 0, "Contexto macro."),
]
OWID = [  # id, slug, entidad, columna(s), nombre, sector, unidad, transf, sentido, nota
    ("i4", "private-investment-in-artificial-intelligence", "World", "private_investment", "Inversión privada mundial en IA", "inversion", "USD constantes de 2021", "log", 1, "Stanford AI Index vía OWID (anual). Financiamiento externo a empresas de IA no cotizadas (rondas > 1,5 M USD); excluye la inversión propia de las grandes tecnológicas."),
    ("i6", "global-investment-in-generative-ai", "World", "generative_ai", "Inversión privada en empresas de IA generativa no cotizadas (mundo)", "inversion", "USD constantes de 2021", "log", 1, "Stanford AI Index vía OWID (anual). Excluye la inversión propia de las grandes tecnológicas."),
    ("i7", "monthly-spending-data-center-us", "United States", "datacenter_construction_spending_real", "Construcción de centros de datos (EE.UU.)", "inversion", "USD constantes de 2021/mes", "log", 1, "Census Bureau vía OWID. Solo obra civil; excluye servidores y equipos."),
    ("i8", "nvidia-quarterly-revenue-segment", "Data centers and AI", "revenue", "Ingresos de NVIDIA por centros de datos e IA", "inversion", "USD/trimestre fiscal", "log", 1, "Proxy de la demanda mundial de cómputo de IA. Trimestres fiscales de NVIDIA (p. ej. may–jul). No es recomendación de inversión."),
    ("k9", "data-centers-share-electricity-demand", "World", "total_electricity_consumption__share_of_total_electricity_demand__historical", "Centros de datos en la demanda eléctrica mundial", "computo", "% del total", "dif", 1, "IEA vía OWID (anual)."),
    ("a2", "annual-industrial-robots-installed", "World", "industrial_robot_installations", "Robots industriales instalados (mundo)", "adopcion", "unidades/año", "log", 1, "IFR vía OWID (anual)."),
    ("a5", "share-companies-using-artificial-intelligence", "North America", "pct_of_respondents", "Empresas que usan IA (Norteamérica)", "adopcion", "% de encuestadas", "logit", 1, "Encuesta McKinsey vía OWID (anual)."),
    ("a6", "share-artificial-intelligence-job-postings", "United States", "ai_job_postings_share", "Vacantes que piden habilidades de IA (EE.UU.)", "adopcion", "% de vacantes", "dif", 1, "Lightcast vía OWID (anual)."),
    ("a7", "passenger-kilometers-traveled-self-driving-taxis", "California", "totalpmt", "Robotaxis: pasajeros-km recorridos en California (servicio comercial)", "adopcion", "pasajeros-km/mes", "log", 1, "CPUC vía OWID. Adopción física de agentes autónomos."),
    ("s1", "annual-scholarly-publications-on-artificial-intelligence", "World", "num_articles__field_all", "Publicaciones científicas sobre IA (mundo)", "ciencia", "artículos/año", "log", 1, "CSET vía OWID (anual)."),
    ("s2", "cumulative-number-of-large-scale-ai-systems-by-country", "All large-scale AI systems", "cumulative_count", "Sistemas de IA a gran escala (acumulado mundial)", "ciencia", "sistemas", "log", 1, "Epoch vía OWID: modelos entrenados con más de 10^23 FLOP."),
    ("s3", "attendance-major-artificial-intelligence-conferences", "Total", "attendees", "Asistencia a grandes conferencias de IA", "ciencia", "personas/año", "log", 1, "NeurIPS, ICML, IROS... vía OWID."),
    ("g1", "americans-worry-work-being-automated", "All working adults", "fairly_worried+very_worried", "Trabajadores preocupados por la automatización (EE.UU.)", "seguridad", "% bastante o muy preocupados", "dif", 0, "Contexto: YouGov vía OWID, encuesta semestral (n≈500): preocupación porque su tipo de trabajo se automatice durante su vida. Una sola encuesta con margen de error amplio no basta para mover el índice."),
]
WB_IND = {  # Banco Mundial: capa por país · (nombre, unidad, definición oficial resumida, lo que NO mide)
    "IT.NET.USER.ZS": ("Usuarios de internet", "% población", "Personas que usaron internet en los últimos 3 meses, desde cualquier lugar o dispositivo.", "No mide calidad ni velocidad de la conexión."),
    "IT.NET.BBND.P2": ("Banda ancha fija", "por 100 hab.", "Suscripciones fijas a internet de al menos 256 kbit/s.", "No mide la velocidad real ni la cobertura móvil."),
    "GB.XPD.RSDV.GD.ZS": ("Gasto en I+D", "% del PIB", "Gasto interno bruto en investigación y desarrollo (empresas, Estado, universidades y sin fines de lucro).", "No mide la productividad ni los resultados de esa inversión."),
    "SP.POP.SCIE.RD.P6": ("Investigadores en I+D", "por millón hab.", "Profesionales dedicados a investigación y desarrollo por millón de habitantes.", "No mide la calidad ni el impacto de lo que investigan."),
    "IP.JRN.ARTC.SC.PM": ("Artículos científicos y técnicos", "por millón hab.", "Artículos en revistas arbitradas y congresos de ciencia e ingeniería (Scopus, vía NSF), divididos por la población.", "Cuenta publicaciones, no citas ni impacto."),
    "IP.PAT.RESD.PM": ("Patentes solicitadas por residentes", "por millón hab.", "Solicitudes de patente presentadas por residentes del país (vía PCT u oficina nacional), divididas por la población.", "Son solicitudes, no patentes concedidas ni explotadas."),
    "TX.VAL.TECH.MF.ZS": ("Exportaciones de alta tecnología", "% manufacturas", "Productos con alta intensidad de I+D (aeroespacial, computadoras, farmacia, instrumentos, maquinaria eléctrica) sobre las exportaciones manufactureras.", "Puede reflejar ensambladoras extranjeras, no tecnología propia; en economías primarias la base manufacturera es pequeña."),
    "BX.GSR.CCIS.ZS": ("Exportaciones de servicios TIC", "% servicios", "Servicios de informática, comunicaciones e información sobre el total de servicios exportados.", "Es una proporción: no indica el volumen absoluto."),
    "SE.TER.ENRR": ("Matrícula bruta en educación superior", "% bruto", "Matriculados en educación superior, de cualquier edad, frente a la población en edad oficial de cursarla.", "Mide cantidad de matriculados, no calidad, graduación ni competencias."),
    "EG.ELC.ACCS.ZS": ("Acceso a electricidad", "% población", "Población con acceso a electricidad.", "No mide la confiabilidad ni el costo del suministro."),
    "NY.GDP.PCAP.PP.KD": ("PIB per cápita (PPA)", "USD 2021", "Producto interno bruto por habitante en paridad de poder adquisitivo, dólares constantes de 2021.", "No mide la distribución del ingreso."),
}
WB_POR_MILLON = {"IP.JRN.ARTC.SC.PM": "IP.JRN.ARTC.SC", "IP.PAT.RESD.PM": "IP.PAT.RESD"}  # se dividen por SP.POP.TOTL
WB_PAISES = ("ARG;BOL;CHL;COL;CRI;CUB;DOM;ECU;SLV;GTM;HND;MEX;NIC;PAN;PRY;PER;PRI;ESP;URY;VEN;GNQ;BRA;PRT;"
             "USA;CAN;CHN;IND;JPN;KOR;DEU;FRA;GBR;ISR;ARE;SAU;SGP;WLD;LCN;EUU;HIC;MIC")


def bajar(url, timeout=90, intentos=3):
    for i in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
                return r.read()
        except Exception:
            if i == intentos - 1:
                raise
            time.sleep(2 + 3 * i)


def fnum(x):
    try:
        v = float(str(x).replace(",", ""))
        return v if v == v else None
    except (TypeError, ValueError):
        return None


def fin_de_mes(y, m):
    return (date(y + (m == 12), m % 12 + 1, 1).toordinal() - 1)


def mensual(puntos, modo="ultimo"):
    """[(fecha, v)] -> [[YYYY-MM-DD fin de mes, v]] (último valor del mes)."""
    por = {}
    for f, v in sorted(puntos):
        por[f[:7]] = v
    return [[date.fromordinal(fin_de_mes(int(k[:4]), int(k[5:7]))).isoformat(), v] for k, v in sorted(por.items())]


def maximo_corrido(eventos, desde=None):
    """eventos [(fecha, v)] -> serie mensual del máximo alcanzado hasta cada mes (frontera)."""
    ev = sorted((f[:10], v) for f, v in eventos if f and v is not None)
    if not ev:
        return []
    y, m = int(ev[0][0][:4]), int(ev[0][0][5:7])
    if desde:
        y, m = max((y, m), desde)
    out, i, mx = [], 0, None
    fin = (int(ev[-1][0][:4]), int(ev[-1][0][5:7]))  # termina en el mes del último resultado real
    while (y, m) <= fin:
        lim = date.fromordinal(fin_de_mes(y, m)).isoformat()
        while i < len(ev) and ev[i][0] <= lim:
            mx = ev[i][1] if mx is None else max(mx, ev[i][1])
            i += 1
        if mx is not None:
            out.append([lim, mx])
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return out


def ventana_12m(fechas, desde=(2015, 1)):
    """Cuenta eventos en los 12 meses previos a cada fin de mes."""
    fs = sorted(f[:10] for f in fechas if f)
    out = []
    y, m = desde
    while (y, m) <= (HOY.year, HOY.month):
        fin = date.fromordinal(fin_de_mes(y, m))
        ini = date(fin.year - 1, fin.month, fin.day if fin.day <= 28 else 28).isoformat()
        out.append([fin.isoformat(), sum(1 for f in fs if ini < f <= fin.isoformat())])
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return out


def ind(id_, nombre, sector, unidad, transf, sentido, fuente, url, serie, nota="", tipo="dato", freq="mensual"):
    return {"id": id_, "nombre": nombre, "sector": sector, "capa": SECTORES[sector][1], "unidad": unidad, "transf": transf,
            "sentido": sentido, "fuente": fuente, "url": url, "nota": nota, "tipo": tipo, "freq": freq, "serie": serie}


# ---------------------------------------------------------------- fuentes
def fuente_fred():
    out = []
    for id_, s, nombre, sector, unidad, transf, sentido, nota in FRED:
        txt = bajar(f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={s}").decode("utf-8", "replace")
        pts = [(r[0], fnum(r[1])) for r in csv.reader(io.StringIO(txt)) if len(r) > 1 and r[0][:2] in ("19", "20")]
        pts = [(f, v) for f, v in pts if v is not None and f >= "2005"]
        freq = "trimestral" if s.endswith("SBEA") or s == "GDPC1" or s == "OPHNFB" else "mensual"
        serie = mensual(pts) if s == "NASDAQCOM" else [[f, v] for f, v in pts]
        out.append(ind(id_, nombre, sector, unidad, transf, sentido, "FRED · " + s, f"https://fred.stlouisfed.org/series/{s}",
                       serie, nota, freq=freq))
        time.sleep(0.3)
    return out


def fecha_owid(r, fiscal=False):
    if r.get("year"):
        return f"{r['year']}-12-31"
    if r.get("month"):
        y, m = int(r["month"][:4]), int(r["month"][5:7])
        return date.fromordinal(fin_de_mes(y, m)).isoformat()
    if r.get("quarter"):
        y, q = int(r["quarter"][:4]), int(r["quarter"][-1])
        return date.fromordinal(fin_de_mes(y, 3 * q - 2 if fiscal else 3 * q)).isoformat()
    return (r.get("day") or "")[:10]


def valor_owid(r, col):
    vs = [fnum(r.get(c)) for c in col.split("+")]
    return None if any(v is None for v in vs) else sum(vs)


def fuente_owid():
    out, extra = [], {}
    for id_, slug, ent, col, nombre, sector, unidad, transf, sentido, nota in OWID:
        txt = bajar(f"https://ourworldindata.org/grapher/{slug}.csv?v=1&csvType=full&useColumnShortNames=true").decode("utf-8", "replace")
        filas = list(csv.DictReader(io.StringIO(txt)))
        fis = slug.startswith("nvidia")
        serie = [[fecha_owid(r, fis), valor_owid(r, col)] for r in filas if r.get("entity") == ent and valor_owid(r, col) is not None]
        if not serie:  # sin fila "World": suma de todas las entidades por fecha
            suma = {}
            for r in filas:
                if valor_owid(r, col) is not None and not r.get("entity", "").startswith("All "):
                    suma[fecha_owid(r)] = suma.get(fecha_owid(r), 0) + valor_owid(r, col)
            serie = [[f, v] for f, v in suma.items()]
        if id_ == "s2":  # antes de 2021 la base es casi cero y distorsiona el ritmo
            serie = [x for x in serie if x[0] >= "2020"]
        freq = "anual" if filas and filas[0].get("year") else ("trimestral" if filas and filas[0].get("quarter") else "mensual")
        out.append(ind(id_, nombre, sector, unidad, transf, sentido, "Our World in Data", f"https://ourworldindata.org/grapher/{slug}",
                       sorted(serie), nota, freq=freq))
        if slug.startswith("cumulative-number"):
            extra["owid_gran_escala"] = filas
        time.sleep(0.2)
    # cuota de China en sistemas a gran escala
    f = extra.get("owid_gran_escala") or []
    w = {r["year"]: fnum(r["cumulative_count"]) for r in f if r.get("entity") == "All large-scale AI systems" and fnum(r.get("cumulative_count"))}
    c = {r["year"]: fnum(r["cumulative_count"]) for r in f if r["entity"] == "China"}
    serie = [[f"{y}-12-31", round(100 * c[y] / w[y], 2)] for y in sorted(w) if w[y] and c.get(y) is not None]
    out.append(ind("v2", "Cuota de China en sistemas de IA a gran escala", "soberania", "% del total mundial", "dif", 1,
                   "Our World in Data (Epoch)", "https://ourworldindata.org/grapher/cumulative-number-of-large-scale-ai-systems-by-country",
                   serie, "Sube = el poder de modelos se reparte entre más polos. Un modelo desarrollado por organizaciones de varios países cuenta para cada uno.", freq="anual"))
    return out


def fuente_epoch():
    out = []
    z = zipfile.ZipFile(io.BytesIO(bajar("https://epoch.ai/data/benchmark_data.zip", 120)))

    def tabla(nombre):
        return list(csv.DictReader(io.StringIO(z.read(nombre).decode("utf-8", "replace"))))

    url_b = "https://epoch.ai/benchmarks"
    m = tabla("metr_time_horizons_external.csv")
    out.append(ind("c1", "Horizonte de tareas autónomas (METR, 50 %)", "capacidad", "minutos de trabajo humano", "log", 1, "METR vía Epoch", url_b,
                   maximo_corrido([(r["Release date"], fnum(r["Time horizon"])) for r in m], (2019, 1)),
                   "Duración de las tareas que el mejor modelo completa con 50 % de éxito. Se duplica cada pocos meses."))
    out.append(ind("c2", "Horizonte de tareas autónomas (METR, 80 %)", "capacidad", "minutos", "log", 1, "METR vía Epoch", url_b,
                   maximo_corrido([(r["Release date"], fnum(r.get("Time Horizon (80%)"))) for r in m], (2019, 1)),
                   "Igual, con 80 % de éxito: más cercano a confiabilidad real."))
    e = tabla("epoch_capabilities_index/eci_scores.csv")
    out.append(ind("c3", "Índice de capacidades de Epoch (ECI, frontera)", "capacidad", "puntos ECI", "dif", 1, "Epoch AI", url_b,
                   maximo_corrido([(r["date"], fnum(r["eci"])) for r in e], (2020, 1)), "Combina decenas de benchmarks en una escala."))
    cerr = maximo_corrido([(r["date"], fnum(r["eci"])) for r in e if r.get("Accessibility group") != "Open weights"], (2021, 1))
    abie = dict(maximo_corrido([(r["date"], fnum(r["eci"])) for r in e if r.get("Accessibility group") == "Open weights"], (2021, 1)))
    out.append(ind("v1", "Brecha cerrado vs. abierto (ECI)", "soberania", "puntos ECI", "dif", 0, "Epoch AI", url_b,
                   [[f, round(v - abie[f], 2)] for f, v in cerr if f in abie],
                   "Contexto: si baja, los modelos de pesos abiertos alcanzan a la frontera. No entra al índice porque coincide con v4 cuando el mejor modelo abierto es chino."))
    usa = maximo_corrido([(r["date"], fnum(r["eci"])) for r in e if "United States" in (r.get("Country (of organization)") or "")], (2021, 1))
    chn = dict(maximo_corrido([(r["date"], fnum(r["eci"])) for r in e if "China" in (r.get("Country (of organization)") or "")], (2021, 1)))
    out.append(ind("v4", "Brecha EE.UU. vs. China (ECI)", "soberania", "puntos ECI", "dif", -1, "Epoch AI", url_b,
                   [[f, round(v - chn[f], 2)] for f, v in usa if f in chn], "Si baja, la frontera es más multipolar."))
    for id_, arch, col, nombre, nota, unidad_b in [
        ("c4", "swe_bench_verified.csv", "Best score (across scorers)", "SWE-bench Verified (mejor modelo)", "Resolver incidencias reales de software. Epoch dejó de evaluar modelos nuevos en este benchmark en junio de 2026.", "% de tareas resueltas"),
        ("c5", "frontiermath_tiers_1_3_v2.csv", "Best score (across scorers)", "FrontierMath v2, niveles 1–3 (mejor modelo)", "Matemática de investigación. Serie v2 (desde jun-2026): no se compara con la v1.", "% de problemas resueltos"),
        ("c6", "gpqa_diamond.csv", "Best score (across scorers)", "GPQA Diamond (mejor modelo)", "Ciencia de nivel doctorado.", "% de preguntas acertadas"),
        ("c7", "gdpval_external.csv", "Win Rate (%)", "GDPval: el modelo gana al experto humano", "Tareas de trabajo con valor económico, 44 ocupaciones. Excluye empates.", "% de tareas en que gana al experto (sin empates)"),
    ]:
        t = tabla(arch)
        out.append(ind(id_, nombre, "capacidad", unidad_b, "logit", 1, "Epoch AI", url_b,
                       [[f, round(100 * v, 2)] for f, v in maximo_corrido([(r["Release date"], fnum(r.get(col))) for r in t], (2022, 1))], nota))
    # modelos notables
    nm = list(csv.DictReader(io.StringIO(bajar("https://epoch.ai/data/notable_ai_models.csv", 120).decode("utf-8", "replace"))))
    out.append(ind("k1", "Mayor cómputo de entrenamiento", "computo", "FLOP", "log", 1, "Epoch AI", "https://epoch.ai/data/notable-ai-models",
                   maximo_corrido([(r["Publication date"], fnum(r.get("Training compute (FLOP)"))) for r in nm], (2012, 1)),
                   "Escala del mayor entrenamiento conocido."))
    out.append(ind("a1", "Modelos de IA notables publicados (12 meses)", "adopcion", "modelos", "log", 1, "Epoch AI",
                   "https://epoch.ai/data/notable-ai-models", ventana_12m([r["Publication date"] for r in nm], (2014, 1)),
                   "Ritmo de lanzamientos relevantes."))
    # clusters de GPU
    cl = list(csv.DictReader(io.StringIO(bajar("https://epoch.ai/data/gpu_clusters.csv", 120).decode("utf-8", "replace"))))
    cl = [r for r in cl if (r.get("Status") or "").startswith("Exist") and (r.get("First Operational Date") or "")[:4].isdigit()]
    out.append(ind("k2", "Cómputo instalado en clusters de IA", "computo", "H100 equivalentes", "log", 1, "Epoch AI",
                   "https://epoch.ai/data/gpu-clusters", acumulado([(r["First Operational Date"], fnum(r["H100 equivalents"])) for r in cl]),
                   "Suma acumulada de clusters operativos (sin dar de baja los antiguos). Epoch no registra clusters nuevos desde jul-2025."))
    tot = acumulado([(r["First Operational Date"], fnum(r["H100 equivalents"])) for r in cl])
    fuera = dict(acumulado([(r["First Operational Date"], fnum(r["H100 equivalents"])) for r in cl
                            if "United States" not in (r.get("Country") or "")]))
    out.append(ind("v3", "Cuota del cómputo de IA fuera de EE.UU.", "soberania", "% de H100e", "dif", 1, "Epoch AI",
                   "https://epoch.ai/data/gpu-clusters", [[f, round(100 * ult_menor(fuera, f) / v, 2)] for f, v in tot if v and f >= "2018"],
                   "Sube = el cómputo se reparte geográficamente."))
    # hardware
    hw = list(csv.DictReader(io.StringIO(bajar("https://epoch.ai/data/ml_hardware.csv", 120).decode("utf-8", "replace"))))
    out.append(ind("k3", "Eficiencia FP16 del mejor chip con TDP publicado", "computo", "FLOP/s por vatio (FP16)", "log", 0, "Epoch AI",
                   "https://epoch.ai/data/machine-learning-hardware",
                   maximo_corrido([(r["Release date"], (fnum(r.get("Tensor-FP16/BF16 performance (FLOP/s)")) or 0) / fnum(r["TDP (W)"]))
                                   for r in hw if fnum(r.get("TDP (W)")) and fnum(r.get("Tensor-FP16/BF16 performance (FLOP/s)"))], (2016, 1)),
                   "Contexto: solo mide FP16; no capta las mejoras en FP8/FP4 de los chips recientes, por eso no entra al índice."))
    out.append(ind("k4", "Rendimiento del mejor chip de IA", "computo", "FLOP/s (FP16)", "log", 1, "Epoch AI",
                   "https://epoch.ai/data/machine-learning-hardware",
                   maximo_corrido([(r["Release date"], fnum(r.get("Tensor-FP16/BF16 performance (FLOP/s)"))) for r in hw], (2016, 1)), ""))
    # centros de datos (solo foto actual)
    dc = list(csv.DictReader(io.StringIO(bajar("https://epoch.ai/data/data_centers/data_centers.csv", 120).decode("utf-8", "replace"))))
    centros = {"n": len(dc), "mw": round(sum(fnum(r.get("Current power (MW)")) or 0 for r in dc)),
               "capex": round(sum(fnum(r.get("Current total capital cost (2025 USD billions)")) or 0 for r in dc), 1),
               "h100e": round(sum(fnum(r.get("Current H100 equivalents")) or 0 for r in dc)),
               "top": sorted([{"nombre": r["Name"], "mw": fnum(r.get("Current power (MW)")) or 0, "pais": r.get("Country"),
                               "dueno": (r.get("Owner") or "").replace("#confident", "").replace("#likely", "").strip()} for r in dc],
                             key=lambda x: -x["mw"])[:12]}
    return out, centros


def ult_menor(d, f):
    ks = [k for k in d if k <= f]
    return d[max(ks)] if ks else 0


def acumulado(eventos):
    ev = sorted((f[:10], v) for f, v in eventos if f and v)
    if not ev:
        return []
    y, m = int(ev[0][0][:4]), int(ev[0][0][5:7])
    out, i, s = [], 0, 0.0
    fin = (int(ev[-1][0][:4]), int(ev[-1][0][5:7]))  # la serie termina en el último dato real (no se extiende)
    while (y, m) <= fin:
        lim = date.fromordinal(fin_de_mes(y, m)).isoformat()
        while i < len(ev) and ev[i][0] <= lim:
            s += ev[i][1]
            i += 1
        out.append([lim, round(s)])
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return out


def fuente_banco_mundial():
    paises, datos = {}, {}
    crudos = [WB_POR_MILLON.get(c, c) for c in WB_IND] + ["SP.POP.TOTL"]
    for cod in crudos:
        url = f"https://api.worldbank.org/v2/country/{WB_PAISES}/indicator/{cod}?format=json&date=2000:{HOY.year}&per_page=5000"
        j = json.loads(bajar(url))
        for r in j[1] or []:
            if r.get("value") is None:
                continue
            iso = r["countryiso3code"] or r["country"]["id"]
            paises[iso] = r["country"]["value"]
            datos.setdefault(cod, {}).setdefault(iso, []).append([int(r["date"]), round(r["value"], 3)])
        time.sleep(0.3)
    for cod in datos:
        for iso in datos[cod]:
            datos[cod][iso].sort()
    pob = {iso: dict((y, v) for y, v in serie) for iso, serie in datos.get("SP.POP.TOTL", {}).items()}
    for nuevo, base in WB_POR_MILLON.items():
        for iso, serie in datos.get(base, {}).items():
            pm = [[y, round(v / pob[iso][y] * 1e6, 1)] for y, v in serie if pob.get(iso, {}).get(y)]
            if pm:
                datos.setdefault(nuevo, {})[iso] = pm
    datos = {k: v for k, v in datos.items() if k in WB_IND}
    return {"indicadores": {k: {"nombre": v[0], "unidad": v[1], "def": v[2], "no_mide": v[3],
                                "url": "https://data.worldbank.org/indicator/" + WB_POR_MILLON.get(k, k)} for k, v in WB_IND.items()},
            "paises": paises, "datos": datos,
            "fuente": "Banco Mundial · World Development Indicators", "url": "https://data.worldbank.org/"}


def fuente_aei():
    base = "https://huggingface.co/datasets/Anthropic/EconomicIndex/resolve/main/labor_market_impacts/"
    filas = list(csv.DictReader(io.StringIO(bajar(base + "job_exposure.csv").decode("utf-8", "replace"))))
    ocup = [[r["occ_code"], r["title"], round(fnum(r["observed_exposure"]) or 0, 4)] for r in filas]
    tp = list(csv.DictReader(io.StringIO(bajar(base + "task_penetration.csv", 180).decode("utf-8", "replace"))))
    pen = [fnum(r["penetration"]) or 0 for r in tp]
    return {"ocupaciones": ocup, "media": round(sum(o[2] for o in ocup) / max(1, len(ocup)), 4),
            "tareas": len(pen), "tareas_con_uso": sum(1 for p in pen if p > 0),
            "fuente": "Anthropic Economic Index · labor_market_impacts", "url": "https://huggingface.co/datasets/Anthropic/EconomicIndex"}


def main():
    previo = json.loads(SALIDA.read_text(encoding="utf-8")) if SALIDA.exists() else {}
    prev_ind = {i["id"]: i for i in previo.get("indicadores", [])}
    nuevos, estado, extra = {}, {}, {k: previo.get(k) for k in ("centros", "pais", "aei")}

    def paso(nombre, fn):
        t0 = time.time()
        try:
            r = fn()
            estado[nombre] = {"ok": True, "seg": round(time.time() - t0, 1)}
            return r
        except Exception as e:
            estado[nombre] = {"ok": False, "error": str(e)[:160]}
            print(f"   ! {nombre}: {e}")
            return None

    for nombre, fn in [("FRED", fuente_fred), ("Our World in Data", fuente_owid)]:
        for i in paso(nombre, fn) or []:
            nuevos[i["id"]] = i
    r = paso("Epoch AI", fuente_epoch)
    if r:
        for i in r[0]:
            nuevos[i["id"]] = i
        extra["centros"] = r[1]
    extra["pais"] = paso("Banco Mundial", fuente_banco_mundial) or extra.get("pais")
    extra["aei"] = paso("Anthropic Economic Index", fuente_aei) or extra.get("aei")
    for k, v in prev_ind.items():  # conserva lo que no se pudo bajar
        if k not in nuevos or not nuevos[k]["serie"]:
            nuevos[k] = v
    salida = {"generado": datetime.now(timezone.utc).isoformat(timespec="seconds"), "sectores": SECTORES,
              "indicadores": sorted(nuevos.values(), key=lambda i: i["id"]), "estado": estado, **extra}
    SALIDA.write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    ok = sum(1 for v in estado.values() if v["ok"])
    print(f"OK -> {SALIDA}  ({len(nuevos)} indicadores, {ok}/{len(estado)} fuentes)")


if __name__ == "__main__":
    main()
