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

## Consultoría (iteración 10)
- **IA soberana**: instrumento ESIA de 7 pilares (cómputo y energía, datos, modelos y talento, regulación, seguridad,
  adopción, alianzas) con modo país y modo organización; perfiles de Perú, América Latina y Europa con hechos citados.
  Las evaluaciones de clientes se guardan solo en el navegador de quien las hace: nunca se publican.
- **Bitácora de casos** de automatización en los 19 sectores, cada caso con fuentes de nivel A/B/C, y los registros
  oficiales de algoritmos de EE. UU. y Reino Unido.
- **Biblioteca documental**: todas las fuentes del framework, verificadas cada semana, con copia en archive.org.

## Experiencia (iteración 11)
- **Observatorio 3D** de portada: cada indicador es una columna luminosa sobre un radar de 8 frentes (three.js, WebGL);
  el grafo ADN de 572 nodos también se puede explorar en 3D. Sin WebGL, el portal vuelve a la vista 2D.
- **Navegación por capas**: 4 dominios (Pulso, Consultoría, Framework, Ecosistema), entrada explicativa en cada
  pestaña, índice de paneles fijo, botón para ampliar cualquier panel, buscador global (Ctrl + K) y recorrido guiado.
- Benchmark y criterios de diseño en [DISENO_VISUAL.md](DISENO_VISUAL.md).
- **Integridad de datos**: auditoría completa del 30-11-2026 (radar, casos, soberanía y Banco Mundial) en [AUDITORIA_2026-11-30.md](AUDITORIA_2026-11-30.md).
- **Máquina del tiempo**: el radar 3D recorre los trimestres desde 2018, con hitos marcados y su fuente.
- **Modo presentación**: láminas para clientes (país frente a EE. UU. y China, brechas, sector, casos, hoja de ruta y fuentes), con exportación a PDF y PNG.
- **Atlas de Arquitectura Agéntica** (dominio 5): pila L0–L13 del transistor al enjambre, cronología, currículo doctoral, algoritmos, modelos, laboratorios, científicos, herramientas, skills y fuentes, con papers verificados en arXiv.
- **Mapas**: soberanía IA por país (ESIA o por pilar), casos por país y matriz sector × autonomía.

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
