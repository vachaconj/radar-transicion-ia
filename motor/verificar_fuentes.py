# -*- coding: utf-8 -*-
"""
ADN · Verificación automática de fuentes (iteración 10).

Para cada URL de la biblioteca: pide la página (GET, sigue redirecciones) y clasifica
  ok          responde 2xx/3xx
  bloqueado   401/403/429/451 o desafío anti-robots: la página existe pero no deja verificar automáticamente
  caido       404/410, 5xx, DNS o tiempo agotado
y busca la copia más reciente en archive.org (Wayback Machine) para que la evidencia sobreviva
aunque la página original cambie. Caché en datos/verificacion_fuentes.json; se reverifica cada 7 días.
"""
import json
import ssl
import sys
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path

DATOS = Path(__file__).resolve().parent.parent / "datos"
CACHE = DATOS / "verificacion_fuentes.json"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8", "Accept-Language": "es,en;q=0.8"}
CTX = ssl.create_default_context()
CTX_LAXO = ssl._create_unverified_context()  # solo para clasificar; algunos sitios públicos tienen cadenas TLS incompletas


def ahora():
    return datetime.now(timezone.utc)


def _pedir(url, ctx):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=20, context=ctx) as r:
        r.read(2048)
        return r.status, r.geturl()


def comprobar(url):
    try:
        try:
            cod, final = _pedir(url, CTX)
        except urllib.error.URLError as e:
            if isinstance(getattr(e, "reason", None), ssl.SSLError):
                cod, final = _pedir(url, CTX_LAXO)
            else:
                raise
        estado = "bloqueado" if cod == 202 else ("ok" if cod < 400 else "caido")
    except urllib.error.HTTPError as e:
        cod, final = e.code, url
        estado = "bloqueado" if e.code in (400, 401, 403, 405, 406, 429, 451, 503, 202) else "caido"
    except Exception as e:  # DNS, tiempo, TLS
        razon = getattr(e, "reason", None)
        n = type(razon).__name__ if razon is not None and not isinstance(razon, str) else type(e).__name__
        cod, final = n, url
        # solo un dominio inexistente cuenta como caído; conexiones rechazadas o cortadas = servidor que no responde
        estado = "caido" if n == "gaierror" else "sin_respuesta"
    return {"estado": estado, "codigo": cod, "final": final if final != url else "", "fecha": ahora().isoformat(timespec="seconds")}


def archivo(url):
    try:
        q = "https://archive.org/wayback/available?url=" + urllib.parse.quote(url, safe="")
        with urllib.request.urlopen(urllib.request.Request(q, headers=UA), timeout=20) as r:
            s = json.loads(r.read()).get("archived_snapshots", {}).get("closest") or {}
        return {"archivo": s.get("url", "").replace("http://", "https://"), "archivo_fecha": s.get("timestamp", "")[:8]}
    except Exception:
        return None


def verificar(urls, max_dias=7, presupuesto=900, hilos=24):
    cache = json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.exists() else {}
    limite = ahora() - timedelta(days=max_dias)
    pend = []
    for u in sorted(set(urls)):
        c = cache.get(u)
        if not c or datetime.fromisoformat(c["fecha"]) < limite or c["estado"] in ("caido", "sin_respuesta"):
            pend.append(u)
    pend = pend[:presupuesto]
    if pend:
        print(f"  verificando {len(pend)} enlaces…")
        with ThreadPoolExecutor(hilos) as ex:
            for u, r in zip(pend, ex.map(comprobar, pend)):
                viejo = cache.get(u, {})
                r["archivo"], r["archivo_fecha"] = viejo.get("archivo", ""), viejo.get("archivo_fecha", "")
                cache[u] = r
    sin_arch = [u for u in urls if u in cache and not cache[u].get("archivo") and not cache[u].get("sin_archivo")][:200]
    if sin_arch:
        with ThreadPoolExecutor(8) as ex:
            for u, a in zip(sin_arch, ex.map(archivo, sin_arch)):
                if a is None:
                    continue
                cache[u].update(a)
                if not a["archivo"]:
                    cache[u]["sin_archivo"] = ahora().date().isoformat()
    CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")
    return cache


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    r = verificar(sys.argv[1:])
    for u in sys.argv[1:]:
        print(r[u]["estado"], r[u]["codigo"], u)
