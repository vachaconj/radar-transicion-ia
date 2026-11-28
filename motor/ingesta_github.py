# -*- coding: utf-8 -*-
"""
ADN · Ingesta de GitHub (fuente viva nº 1).

Lee la API pública de GitHub para las organizaciones de la frontera agéntica y guarda:
  datos/github_snapshot.json   foto actual (repos top por estrellas, actividad reciente, releases)
  datos/github_historial.jsonl una línea por ejecución (estrellas por repo) para calcular deltas

Sin token funciona con los límites públicos (60 llamadas/h núcleo, 10/min búsqueda).
Si existe la variable de entorno GITHUB_TOKEN se usa para subir los límites (opcional).
Uso: python ingesta_github.py
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

AQUI = Path(__file__).resolve().parent
DATOS = AQUI.parent / "datos"
DATOS.mkdir(exist_ok=True)
SNAP = DATOS / "github_snapshot.json"
HIST = DATOS / "github_historial.jsonl"

ORGS = {
    "anthropics": "Anthropic",
    "openai": "OpenAI",
    "google-deepmind": "Google DeepMind",
    "NVIDIA": "NVIDIA",
    "modelcontextprotocol": "Model Context Protocol",
    "a2aproject": "A2A Project (Linux Foundation)",
}
TOP_POR_ORG = 40
RELEASES_POR_ORG = 3
HEADERS = {"User-Agent": "IA-Dominio-ADN", "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"}
if os.environ.get("GITHUB_TOKEN"):
    HEADERS["Authorization"] = f"Bearer {os.environ['GITHUB_TOKEN']}"


def get(url, intentos=2):
    for i in range(intentos):
        req = urllib.request.Request(url, headers=HEADERS)
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read().decode("utf-8")), int(r.headers.get("X-RateLimit-Remaining", "-1"))
        except urllib.error.HTTPError as e:
            if e.code in (403, 429) and i + 1 < intentos:
                espera = 65
                print(f"  límite alcanzado ({e.code}); espero {espera}s…")
                time.sleep(espera)
                continue
            raise
    return None, 0


def main():
    ahora = datetime.now(timezone.utc)
    hace7 = (ahora - timedelta(days=7)).strftime("%Y-%m-%d")
    previo = json.loads(SNAP.read_text(encoding="utf-8")) if SNAP.exists() else None
    snap = {"generado": ahora.isoformat(timespec="seconds"), "fuente": "api.github.com", "orgs": [], "repos": [], "releases": [], "errores": []}
    for login, nombre in ORGS.items():
        try:
            org, _ = get(f"https://api.github.com/orgs/{login}")
            res, _ = get(f"https://api.github.com/search/repositories?q=org:{login}+archived:false&sort=stars&order=desc&per_page={TOP_POR_ORG}")
            time.sleep(7)  # la búsqueda sin token admite 10 llamadas por minuto
            act, _ = get(f"https://api.github.com/search/repositories?q=org:{login}+pushed:%3E{hace7}&per_page=1")
            time.sleep(7)
            snap["orgs"].append({"login": login, "nombre": nombre, "repos_publicos": org.get("public_repos"),
                                 "seguidores": org.get("followers"), "activos_7d": act.get("total_count", 0),
                                 "url": org.get("html_url")})
            for r in res.get("items", []):
                snap["repos"].append({
                    "id": r["full_name"], "org": login, "nombre": r["name"], "descripcion": (r.get("description") or "")[:200],
                    "estrellas": r["stargazers_count"], "forks": r["forks_count"], "lenguaje": r.get("language"),
                    "temas": r.get("topics", [])[:8], "creado": r["created_at"][:10], "push": r["pushed_at"][:19],
                    "url": r["html_url"], "issues": r.get("open_issues_count", 0)})
            tops = sorted(res.get("items", []), key=lambda r: r["pushed_at"], reverse=True)[:RELEASES_POR_ORG]
            for r in tops:
                try:
                    rel, rest = get(f"https://api.github.com/repos/{r['full_name']}/releases?per_page=2")
                    for x in rel or []:
                        snap["releases"].append({"repo": r["full_name"], "org": login, "tag": x.get("tag_name"),
                                                 "nombre": (x.get("name") or x.get("tag_name") or "")[:120],
                                                 "fecha": (x.get("published_at") or "")[:19], "url": x.get("html_url")})
                except urllib.error.HTTPError as e:
                    snap["errores"].append(f"releases {r['full_name']}: {e.code}")
            print(f"  {login:<22} top={len(res.get('items', []))} activos_7d={act.get('total_count', 0)}")
        except Exception as e:  # una org que falla no tumba la ingesta
            snap["errores"].append(f"{login}: {e}")
            print(f"  {login}: ERROR {e}")
            if previo:  # conservar los datos anteriores de esa org
                snap["orgs"] += [o for o in previo["orgs"] if o["login"] == login]
                snap["repos"] += [r for r in previo["repos"] if r["org"] == login]
    snap["releases"].sort(key=lambda x: x["fecha"], reverse=True)
    SNAP.write_text(json.dumps(snap, ensure_ascii=False, indent=1), encoding="utf-8")
    with HIST.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps({"t": snap["generado"], "estrellas": {r["id"]: r["estrellas"] for r in snap["repos"]}}) + "\n")
    print(f"OK {len(snap['repos'])} repos, {len(snap['releases'])} releases, errores={len(snap['errores'])} -> {SNAP}")


if __name__ == "__main__":
    main()
