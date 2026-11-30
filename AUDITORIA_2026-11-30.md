# Auditoría de integridad de datos · 30 de noviembre de 2026

**Motivo.** El usuario detectó que el indicador SL.TLF.ADVN.ZS del Banco Mundial se mostraba como «Fuerza laboral con educación avanzada (% de la PEA)», con el Perú en 83 % y por encima de China. Su definición oficial es otra: la tasa de participación laboral de quienes tienen estudios superiores. A raíz de ese error se revisaron todos los datos del portal.

**Método.**
- Cuatro revisiones independientes.
- Cada cifra, fecha, nombre y unidad se comparó con la fuente citada, abriendo cada URL.
- Las revisiones solo informaron; las correcciones se aplicaron después y se registran aquí.
- Los informes completos están en `datos/semilla/investigacion/auditoria_2026-11-30_casos.json`, en la carpeta de trabajo de la sesión.

## Resultado general

| Bloque | Revisado | Con hallazgos | Alta | Media | Baja |
|---|---|---|---|---|---|
| Indicadores del Banco Mundial | 9 | 1 | 1 | – | – |
| Indicadores del radar | 45 | 24 | 7 | 8 | 10 |
| Casos (bitácora) | 176 | 57 | 4 | 21 | 32 |
| Perfiles de soberanía | 15 | 25 hallazgos | 5 | 12 | 8 |

Ninguna cifra de los casos estaba mal traducida ni fuera de escala. Los problemas eran de **atribución**:
- resultados que la fuente no atribuye a la IA;
- planes o anuncios presentados como despliegues;
- autonomía sobrestimada;
- casos que no son IA.

## Banco Mundial
- **Retirado** SL.TLF.ADVN.ZS: no mide lo que decía la etiqueta.
- **Añadidos**, como medidas de lo que un país produce (por millón de habitantes):

  | Indicador | Perú | China | EE. UU. |
  |---|---|---|---|
  | Artículos científicos y técnicos (IP.JRN.ARTC.SC), 2023 | 155 | 661 | 1.279 |
  | Solicitudes de patente de residentes (IP.PAT.RESD), 2024 | 6 | 1.187 | 795 |

- Cada indicador muestra ahora su definición oficial, lo que **no mide** y un enlace a su ficha.
- Los datos con más de 5 años se marcan con ⚠ y los de más de 8 no se comparan.

## Radar (45 indicadores)

| Indicador | Antes | Ahora |
|---|---|---|
| v2 Cuota de China en sistemas a gran escala | 19,2 % (denominador sumaba la fila agregada) | **39,0 %** (194 de 497) |
| s2 Sistemas a gran escala (mundo) | 1.009 | **497** |
| v3 Cómputo fuera de EE. UU. | 0,0 % (meses vacíos rellenados con 0) | **20,4 %**, dato de jul-2025, marcado como desactualizado |
| c5 FrontierMath | v1 retirada, 52,4 % | **v2, niveles 1–3: 95,1 %** |
| c7 GDPval | «% de acierto», fechado hoy | «% de tareas en que gana al experto (sin empates)», **dato de dic-2025** |
| a7 Robotaxis | «millas» (61 % de más) | **pasajeros-km** |
| c1–c7, k1–k4 | fecha siempre «hoy» | fecha del **último resultado real** (METR: abr-2026; SWE-bench: jun-2026) |
| i8 NVIDIA | trimestre fechado en septiembre | **trimestre fiscal may–jul 2026** |
| g1 Preocupación por la automatización | «Gallup», mensual, entraba al índice | **YouGov, semestral, n≈500; solo contexto** |
| v1 Brecha cerrado/abierto | duplicaba a v4 | **solo contexto** |
| k3 Eficiencia del chip | solo FP16, entraba al índice | **solo contexto**, con advertencia |
| i5 NASDAQ | entraba al índice | **solo contexto** |
| i4, i6, i7 | unidades «USD» | **USD constantes de 2021**; i6 renombrado a «empresas de IA generativa no cotizadas» |
| k5, k7, t5, i3 | base 2017=100 y nombres imprecisos | **base 2022=100**, nombres y notas según la fuente |

- **ITA** recalculado: **49,9** (antes 49,4).
- El frente «Seguridad y riesgo» queda **sin indicador en el índice** hasta contar con una serie robusta.
- El informe semanal cita ahora la fecha real de cada dato.

## Casos (176 → 166)

**Eliminados (10):**

| Caso | Motivo |
|---|---|
| S9-ESP-04 | No es IA |
| S1-PER-07 | No es IA |
| S11-PER-04 | No es IA |
| S6-PER-03 | No es IA |
| S7-ESP-02 | No es IA |
| S15-CHL-B1 | No es IA |
| S2-PER-02 | Duplicado |
| S4-ESP-03 | Duplicado |
| S15-PER-02 | Sin despliegue documentado |
| S11-PER-05 | Producto sin implantación |

**Corregidos (47):**
- **Estado** «anunciado» o «en implementación» en vez de «producción» o «escalado»: S7-PER-08, S7-BRA-01, S7-CRI-01, S6-ESP-03, S7-PER-04, S11-COL-01, S4-ESP-02 y S2-PER-03.
- **Resultados no atribuibles a la IA**, ahora rotulados como «contexto»: S7-CRI-01, S11-ESP-04 y S4-ESP-01.
- **Afirmaciones comerciales** rotuladas como tales y evidencia ajustada: S11-ESP-05 pasa a nivel C, S10-PER-B1 y S16-PER-B1 pasan a B.
- **Autonomía** rebajada a «asistida»: S7-COL-01, S6-ESP-01 y S4-ESP-02.
- Textos ajustados a lo que dice la fuente en el resto, por ejemplo S7-GBR-01, S13-PER-B1, S19-PER-05 y S12-CHL-01.

## Soberanía (15 perfiles)

**Índices externos**
- Los valores de GAIRI 2025, ILIA 2025/2026 y AI Index 2026 se verificaron y son correctos.
- El 56,52 del Perú en el GAIRI es consistente con el informe.

**Niveles corregidos**

| País | Pilar | Antes → ahora |
|---|---|---|
| Perú | P6 Adopción | 3 → 2 |
| Chile | P3 Talento | 4 → 3 |
| Chile | P5 Seguridad | 4 → 3 |
| Brasil | P6 Adopción | 4 → 3 |
| Uruguay | P6 Adopción | 4 → 3 |
| Uruguay | P7 Alianzas | 2 → 3 |
| México | P1 Cómputo | 2 → 3 |
| España | P1 Cómputo | 5 → 4 |
| España | P4 Regulación | 5 → 4 |
| España | P7 Alianzas | 5 → 4 |
| Francia | P5 Seguridad | 5 → 4 |

**Textos corregidos**
- **Perú:**
  - El pilar de talento ya no dice «capacidad de investigación relevante»: el país invierte el 0,18 % del PIB en I+D.
  - El pilar de adopción recoge que la propia ENIA califica la adopción pública de «incipiente, fragmentada y heterogénea».
- **España:** la estrategia de IA cuenta con 1.500 M€, que se suman a 600 M€ ya movilizados.
- **México:** la ubicación del superordenador Coatlicue estaba aún por definir.

**No verificable de forma automática.** Algunos portales bloquean robots o exigen captcha: gob.pe, BCN Chile, gov.br y SGDSN. Esos hechos se conservan con su fuente oficial enlazada.

## Reglas que quedan
1. Cada indicador lleva su nombre según la definición oficial de la fuente, nunca una traducción libre.
2. Cada indicador indica lo que no mide y la fecha real de su último dato.
3. Un resultado solo se atribuye a la IA si la fuente lo hace.
4. Un plan se registra como «anunciado».
5. Las afirmaciones de proveedores llevan nivel de evidencia C.
6. Las comparaciones entre países usan datos del mismo periodo o lo advierten.
