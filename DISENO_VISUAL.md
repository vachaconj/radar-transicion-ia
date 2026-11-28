# Diseño visual y experiencia de usuario · iteración 11

## 1. Diagnóstico del portal anterior

| Problema | Síntoma |
|---|---|
| Sin punto de entrada | Se abría directamente en una pestaña de datos, sin portada ni mapa. |
| 9 pestañas al mismo nivel | No había jerarquía ni orden de lectura: Radar, Soberanía, Casos, Biblioteca, AOF, Mando, Personas, ARCS y 2027 tenían el mismo peso. |
| Cabecera densa | 15 KPI y un bloque de marca ocupaban la primera pantalla de cada pestaña. |
| Paneles largos sin índice | En pestañas de 10 o más paneles se perdía la ubicación. No había forma de saltar ni de ampliar un gráfico. |
| Gráficos planos | El radar y el grafo eran lienzos 2D pequeños, sin profundidad, sin vuelo de cámara ni foco. |
| Búsqueda fragmentada | Cada pestaña tenía su propio filtro y no había búsqueda global. |

## 2. Benchmark: referentes de visualización de datos

| Referente | Qué hace muy bien | Qué adoptamos |
|---|---|---|
| **NASA Eyes / Google Earth** | Escena 3D orbitable, vuelo de cámara al objeto, zoom semántico | Radar 3D con órbita, zoom y vuelo al indicador seleccionado |
| **GitHub Skyline / GitHub Globe** | El dato convertido en objeto físico con luz y brillo | Columnas luminosas cuya altura es el ritmo; halo aditivo |
| **deck.gl / kepler.gl (Uber)** | Capas de datos apiladas en 3D con GPU y leyendas claras | Capas visuales separadas (suelo, anillos, columnas, estelas, barrido) |
| **Our World in Data · Grapher** | Cada gráfico lleva su fuente, su fecha y su tabla; se puede cambiar de vista | Ficha de detalle con fuente oficial, fecha, serie y salto a la tabla |
| **FT Visual Vocabulary** | Elegir el gráfico según la pregunta (cambio, ranking, parte-todo…) | Cada pestaña declara la pregunta que responde y cómo leerla |
| **NYT Upshot / The Pudding / Bloomberg Graphics** | Narrativa guiada paso a paso (*scrollytelling*) | Recorrido guiado de 11 pasos con foco sobre cada panel |
| **Bloomberg Terminal / Palantir** | Vistas enlazadas: seleccionar en un sitio filtra en otro | Saltos cruzados conservados (indicador → sector → caso → fuente) |
| **Linear / Vercel / Raycast** | Paleta de comandos con Ctrl + K | Buscador global de más de 1.800 elementos (indicadores, casos, fuentes, personas, riesgos, nodos) |
| **Grafana / IBM Carbon** | Paneles que se amplían a pantalla completa | Botón ⤢ en cada panel y Esc para volver |
| **Stripe Press / Apple** | Tipografía grande, aire y jerarquía; animación con propósito | Portada con cifra héroe, capas numeradas y animación que se detiene si el sistema pide menos movimiento |

**Principio rector (Shneiderman, 1996):** primero la vista general, luego el zoom y el filtro, y el detalle solo cuando se pide. El portal se organiza así en cuatro capas de profundidad.

## 3. Arquitectura por capas

| Capa | Qué ve el usuario | Pregunta que responde |
|---|---|---|
| **0 · Observatorio** | Radar 3D, índice ITA, qué se movió y el mapa del portal | ¿Cómo va la transición hoy? |
| **1 · Dominios** | 4 grupos: Pulso, Consultoría, Framework, Ecosistema | ¿Dónde está lo que busco? |
| **2 · Pestaña** | Una entrada que explica qué responde, cómo leerla, cifras clave y la ruta de paneles | ¿Qué me dice esta sección y en qué orden se lee? |
| **3 · Panel** | Índice de paneles fijo, con resaltado al desplazarse y botón ⤢ para ampliar | Quiero ver este gráfico en grande |
| **4 · Ficha** | Detalle del indicador, caso, fuente, persona o riesgo, con enlace oficial | ¿De dónde sale este dato? |

### Navegación

- **Barra fija:** dominios numerados del 1 al 4, las pestañas del dominio activo y una miga de pan (Dominio › Pestaña › Panel).
- **Teclado:**
  - `Ctrl + K` o `/` abren el buscador.
  - `G` lleva a la portada.
  - `[` y `]` pasan a la pestaña anterior o siguiente.
  - `Esc` cierra lo que esté abierto.
- **Secuencia:** al pie de cada pestaña, enlaces de anterior y siguiente siguiendo la ruta sugerida.
- **Recorrido guiado:** 11 pasos que muestran lo esencial en unos 3 minutos.

## 4. Lenguaje visual 3D

- **Radar 3D:**
  - El disco tiene 8 sectores y 4 anillos de ritmo. El centro significa que acelera fuerte y el borde que frena fuerte.
  - Cada columna es un indicador oficial:
    - **posición**: sector y ritmo;
    - **altura**: ritmo;
    - **color**: capa (IA, Economía o Civilización).
  - Una columna hueca es un indicador de contexto que no entra al índice.
  - La estela en el suelo une la posición de hace 3 meses con la actual.
  - El haz de barrido ilumina cada columna al pasar.
- **Grafo ADN 3D:**
  - Muestra los 572 nodos del framework, el inventario y GitHub en una disposición de fuerzas en 3D.
  - El color indica la capa tecnológica y el tamaño el peso.
  - Al hacer clic se aíslan los vecinos del nodo y la cámara vuela hacia él.
- **Accesibilidad y rendimiento:**
  - Si el sistema pide reducir el movimiento, se desactivan el auto-giro y el barrido.
  - La escena se pausa cuando no está visible.
  - Si no hay WebGL o falla la descarga de three.js, el portal vuelve a la versión 2D.
- **Biblioteca:** three.js r128 desde cdnjs. No usa claves ni servicios de terceros.
