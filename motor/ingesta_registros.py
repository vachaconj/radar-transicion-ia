# -*- coding: utf-8 -*-
"""
ADN · Registros públicos oficiales de casos de uso de IA (iteración 10).

Fuentes (oficiales, sin clave):
  - EE. UU.: Federal Agency AI Use Case Inventory 2025 (OMB, repositorio ombegov en GitHub).
  - Reino Unido: Algorithmic Transparency Recording Standard (API de búsqueda de GOV.UK).

Salida: datos/registros_publicos.json (compacto; el portal lo carga al abrir la pestaña Casos).
No guarda correos ni datos de contacto de funcionarios. Si una fuente falla, conserva lo anterior.
"""
import csv
import re
import io
import json
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
DATOS = Path(__file__).resolve().parent.parent / "datos"
SALIDA = DATOS / "registros_publicos.json"
UA = {"User-Agent": "Mozilla/5.0 (radar-transicion-ia; datos publicos)"}

US_CSV = "https://raw.githubusercontent.com/ombegov/2025-Federal-Agency-AI-Use-Case-Inventory/main/Data/2025_individually_reported_AI_use_cases.csv"
US_REPO = "https://github.com/ombegov/2025-Federal-Agency-AI-Use-Case-Inventory"
UK_API = "https://www.gov.uk/api/search.json?filter_format=algorithmic_transparency_record&count=100&start={}&fields=title,description,link,public_timestamp,organisations"

US_AGENCIA = {"HHS": "S7", "VA": "S7", "DOE": "S9", "DOT": "S14", "USDA": "S15", "TREAS": "S12", "SEC": "S12",
              "FDIC": "S12", "FHFA": "S12", "CFPB": "S12", "FRB": "S12", "NCUA": "S12", "ED": "S13", "FCC": "S11",
              "HUD": "S8", "NRC": "S9"}
US_TEMA = {"Health and Medical": "S7", "Energy and Environment": "S9", "Transportation": "S14",
           "Education and Workforce": "S13", "Education & Workforce": "S13", "Agriculture": "S15"}
US_ETAPA = {"Deployed": "produccion", "Pilot": "piloto", "Pre-deployment": "desarrollo", "Retired": "retirado"}
UK_ORG = [("NHS", "S7"), ("Health", "S7"), ("Medicines", "S7"), ("Care Quality", "S7"), ("Education", "S13"), ("Ofsted", "S13"),
          ("Ofqual", "S13"), ("Transport", "S14"), ("Driver", "S14"), ("Vehicle", "S14"), ("Highways", "S14"), ("Rail", "S14"),
          ("Maritime", "S14"), ("Energy", "S9"), ("Ofgem", "S9"), ("Nuclear", "S9"), ("Water", "S10"), ("Ofwat", "S10"),
          ("Environment Agency", "S10"), ("Ofcom", "S11"), ("Financial", "S12"), ("Bank", "S12"), ("Food", "S18"),
          ("Land Registry", "S8"), ("Planning", "S8")]


def bajar(url, t=90):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=t) as r:
        return r.read()


def corto(s, n=300):
    s = re.sub(r"[\w.%+-]+@[\w.-]+\.[a-z]{2,}", "[correo]", " ".join((s or "").split()))
    return s if len(s) <= n else s[:n - 1].rsplit(" ", 1)[0] + "…"


def ee_uu():
    filas = list(csv.DictReader(io.StringIO(bajar(US_CSV).decode("utf-8-sig"))))
    etapas, salida = {}, []
    for f in filas:
        e = US_ETAPA.get(f.get("development_stage", ""), "")
        etapas[e or "sin dato"] = etapas.get(e or "sin dato", 0) + 1
        if e not in ("produccion", "piloto") or f.get("is_withheld", "").strip().lower() in ("yes", "true", "1"):
            continue
        ag = f.get("agency", "").strip()
        sec = US_AGENCIA.get(ag) or US_TEMA.get(f.get("topic_area", "").strip()) or "S19"
        salida.append({
            "n": corto(f.get("use_case_name"), 140), "o": ag, "b": corto(f.get("agency_bureau"), 80),
            "e": e, "hi": f.get("is_high_impact", "") == "High-impact", "t": f.get("topic_area", ""),
            "d": corto(f.get("problem_solved") or f.get("benefits"), 320), "v": corto(f.get("vendor_name"), 60),
            "f": (f.get("operational_date") or "")[:10], "s": sec})
    return {"pais": "USA", "fuente": "Federal Agency AI Use Case Inventory 2025 (OMB)", "url": US_REPO,
            "total": len(filas), "etapas": etapas, "registros": salida}


def uk():
    out, start, total = [], 0, None
    while total is None or start < total:
        d = json.loads(bajar(UK_API.format(start), 60))
        total = d.get("total", 0)
        for r in d.get("results", []):
            orgs = [o.get("title", "") for o in r.get("organisations", [])]
            org = orgs[0] if orgs else ""
            txt = " ".join(orgs) + " " + r.get("title", "")
            sec = next((s for k, s in UK_ORG if k.lower() in txt.lower()), "S19")
            out.append({"n": corto(r.get("title"), 140), "o": corto(org, 80), "d": corto(r.get("description"), 320),
                        "f": (r.get("public_timestamp") or "")[:10], "u": "https://www.gov.uk" + r.get("link", ""), "s": sec,
                        "e": "produccion"})
        start += 100
        if not d.get("results"):
            break
    return {"pais": "GBR", "fuente": "Algorithmic Transparency Recording Standard (GOV.UK)",
            "url": "https://www.gov.uk/algorithmic-transparency-records", "total": total, "registros": out}


def main():
    prev = json.loads(SALIDA.read_text(encoding="utf-8")) if SALIDA.exists() else {"fuentes": {}}
    res = {"generado": datetime.now(timezone.utc).isoformat(timespec="seconds"), "fuentes": dict(prev.get("fuentes", {}))}
    for clave, fn in (("USA", ee_uu), ("GBR", uk)):
        try:
            res["fuentes"][clave] = fn()
            print(f"OK {clave}: {len(res['fuentes'][clave]['registros'])} registros")
        except Exception as e:  # conserva lo anterior
            print(f"AVISO {clave}: {e} (se conserva la versión previa)")
    SALIDA.write_text(json.dumps(res, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("->", SALIDA, SALIDA.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
