# -*- coding: utf-8 -*-
"""
ADN · Excel 04_Personas_y_Riesgos.xlsx (iteración 7). Se regenera en cada actualización desde adn_grafo.json.
Hojas: Resumen, Personas, Trayectoria, Aportes, Vinculos, Canales, Actividad, ARCS, Señales_ARCS, AI2027.
"""
import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import ColorScaleRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.table import Table, TableStyleInfo

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent.parent
D = json.loads((AQUI.parent / "datos" / "adn_grafo.json").read_text(encoding="utf-8"))
SALIDA = RAIZ / "04_Personas_y_Riesgos.xlsx"
CAB = PatternFill("solid", fgColor="1F2937")


def hoja(wb, nombre, cols, filas, anchos=None):
    ws = wb.create_sheet(nombre)
    ws.append(cols)
    for f in filas:
        ws.append([("; ".join(map(str, x)) if isinstance(x, list) else x) for x in f])
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = CAB
    for i, w in enumerate(anchos or [18] * len(cols), 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A2"
    if filas:
        t = Table(displayName="T_" + nombre.replace(" ", "_").replace("ñ", "n"), ref=f"A1:{get_column_letter(len(cols))}{len(filas) + 1}")
        t.tableStyleInfo = TableStyleInfo(name="TableStyleMedium2", showRowStripes=True)
        ws.add_table(t)
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = Alignment(vertical="top", wrap_text=False)
    return ws


def main():
    P, A, F, H = D.get("personas", []), D.get("arcs", []), D.get("arcs_feed", []), D.get("ai2027", [])
    wb = Workbook()
    ws = wb.active
    ws.title = "Resumen"
    ws["A1"] = "IA-Dominio · Personas clave y trazabilidad de riesgos (ARCS)"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = f"Generado {D['meta']['generado']} · se regenera con cada actualización del ADN"
    filas = [("Personas", len(P)), ("Organizaciones", len({p['grupo'] for p in P})), ("Aportes trazados", sum(len(p["aportes"]) for p in P)),
             ("Vínculos", len(D.get("genealogia", {}).get("enlaces", []))), ("Intervenciones recientes", len(D.get("voces", []))),
             ("Elementos ARCS", len(A))] + [(f"  · {v}", sum(1 for a in A if a.get("cat") == k)) for k, v in (D.get("arcs_cats") or {}).items()] + \
            [("Señales vivas ARCS", len(F)), ("Hitos AI 2027", len(H))] + [(f"  · {k}", v) for k, v in (D.get("ai2027_tally") or {}).items()]
    for i, (k, v) in enumerate(filas, 4):
        ws.cell(i, 1, k)
        ws.cell(i, 2, v)
    ws.column_dimensions["A"].width = 34

    hoja(wb, "Personas", ["ID", "Nombre", "Grupo", "Organización", "Rol", "Tipo", "Postura", "País", "Relevancia", "ARCS", "Temas",
                          "Citas", "Índice h", "Trabajos", "Señales recientes", "Confianza", "Verificar", "Fuente"],
         [[p["id"], p["nombre"], p["grupo"], p["org"], p["rol"], p["tipo"], p["postura"], p["pais"], p["relevancia"], p["arcs"], p["temas"],
           p["metricas"].get("citas"), p["metricas"].get("h"), p["metricas"].get("obras"), len(p["actividad"]), p["confianza"],
           "sí" if p["verificar"] else "", p["fuente"]] for p in P],
         [18, 24, 20, 24, 36, 11, 13, 14, 10, 12, 40, 11, 9, 10, 10, 10, 9, 40])
    hoja(wb, "Trayectoria", ["ID", "Nombre", "Organización", "Rol", "Desde", "Hasta"],
         [[p["id"], p["nombre"], t.get("org"), t.get("rol"), t.get("desde"), t.get("hasta") or "actual"] for p in P for t in p["trayectoria"]],
         [18, 24, 28, 40, 9, 9])
    hoja(wb, "Aportes", ["ID", "Nombre", "Año", "Título", "Tipo", "Capa ARA"],
         [[p["id"], p["nombre"], a.get("anio"), a.get("titulo"), a.get("tipo"), a.get("capa")] for p in P for a in p["aportes"]],
         [18, 24, 7, 70, 10, 9])
    nom = {p["id"]: p["nombre"] for p in P}
    hoja(wb, "Vinculos", ["Origen", "Relación", "Destino"],
         [[nom.get(a, a), r, nom.get(b, b.replace("G:", ""))] for a, b, r in D.get("genealogia", {}).get("enlaces", [])], [26, 14, 30])
    hoja(wb, "Canales", ["ID", "Nombre", "Red", "Enlace", "Directo"],
         [[p["id"], p["nombre"], c["red"], c["url"], "sí" if c["directo"] else "búsqueda"] for p in P for c in p["canales"]], [18, 24, 10, 60, 9])
    hoja(wb, "Actividad", ["Fecha", "Persona", "Tipo", "Fuente", "Título / texto", "Enlace"],
         [[v["fecha"][:10], v["nombre"], v["tipo"], v.get("src"), v["txt"], v["url"]] for v in D.get("voces", [])], [11, 24, 9, 18, 70, 50])
    ws = hoja(wb, "ARCS", ["ID", "Categoría", "Subcategoría", "Nombre", "Descripción", "Situación 2026", "Madurez", "Severidad", "Probabilidad",
                           "Riesgo (S×P)", "Tendencia", "Marcos", "Actores", "Personas", "Puerta ALC", "Capa ARA", "Confianza", "Verificar", "Fuente"],
              [[a["id"], a.get("cat_nombre"), a.get("sub"), a.get("nombre"), a.get("desc"), a.get("estado_2026"), a.get("madurez"), a.get("severidad"),
                a.get("probabilidad"), (a.get("severidad") or 0) * (a.get("probabilidad") or 0), a.get("tendencia"), a.get("marcos") or [],
                a.get("actores") or [], [nom.get(x, x) for x in a.get("personas") or []], a.get("gate_alc"), a.get("capa"), a.get("confianza"),
                "sí" if a.get("verificar") else "", a.get("fuente")] for a in A],
              [14, 14, 22, 36, 60, 50, 12, 9, 10, 10, 10, 30, 30, 30, 9, 8, 9, 8, 40])
    if A:
        ws.conditional_formatting.add(f"J2:J{len(A) + 1}", ColorScaleRule(start_type="num", start_value=1, start_color="4EE0A0",
                                                                         mid_type="num", mid_value=10, mid_color="FFD34D", end_type="num", end_value=25, end_color="FF5A5A"))
    hoja(wb, "Señales_ARCS", ["Fecha", "Categorías", "Fuente", "Título", "Enlace"],
         [[(f.get("fecha") or "")[:10], f.get("arcs"), f.get("fuente"), f.get("titulo"), f.get("url")] for f in F], [11, 14, 26, 80, 50])
    hoja(wb, "AI2027", ["ID", "Periodo", "Fecha", "Título", "Tema", "Predicción", "Realidad", "Veredicto", "Evidencia", "Fuente"],
         [[h.get("id"), h.get("periodo"), h.get("fecha"), h.get("titulo"), h.get("tema"), h.get("prediccion"), h.get("realidad"),
           h.get("veredicto"), h.get("evidencia") or [], h.get("fuente")] for h in H], [8, 12, 9, 30, 12, 60, 60, 12, 40, 40])
    wb.save(SALIDA)
    print("OK ->", SALIDA)


if __name__ == "__main__":
    main()
