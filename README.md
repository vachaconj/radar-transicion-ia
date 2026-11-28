# Radar de la transición · AOF · ADN

Observatorio abierto, en español, del avance de la IA y de su efecto en la economía y la civilización.
Se actualiza solo cada día con GitHub Actions y se publica en GitHub Pages.

## Qué mide
- **Índice de Transición Agéntica (ITA)**: 45 indicadores de fuentes públicas en 8 sectores (capacidad, cómputo,
  inversión, adopción, trabajo, ciencia, seguridad, soberanía) agrupados en 3 capas (IA, economía, civilización).
- Cada indicador se compara con **su propio ritmo histórico**: 50 = ritmo normal, más de 55 acelera, menos de 45 frena.
  Los pesos de las capas (40/35/25) son un juicio y se pueden mover en el portal.
- Además: framework AOF (procesos, arquitectura, ciclo de vida, autonomía), grafo vivo de repositorios, directorio de
  202 personas clave, 120 riesgos ARCS, contraste con el escenario AI 2027, exposición de ocupaciones a la IA y capa por país.

## Fuentes
FRED (St. Louis Fed), Epoch AI (METR, ECI, benchmarks, modelos, hardware, centros de datos), Our World in Data,
Banco Mundial, Anthropic Economic Index, GitHub, Hugging Face, arXiv, Bluesky y fuentes oficiales de laboratorios.
Cada número del portal enlaza a su fuente. Las semillas curadas marcadas con "verificar" requieren revisión humana.

## Cómo se construye
```
pip install openpyxl
python actualizar.py --publico     # genera sitio/index.html
```
El método completo está en `motor/radar.py` y en la pestaña Radar → Metodología.

_No es asesoría financiera ni de inversión._
