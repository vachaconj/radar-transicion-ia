# Esquema de semillas · Iteración 7 (Personas + ARCS)

Todos los archivos: JSON UTF-8, una lista de objetos, sin comentarios. Texto descriptivo en español.
Fecha de referencia: 2026-11-27. Si un dato posterior a junio de 2026 no puede confirmarse, márcalo con "verificar": true.

## personas_*.json
```json
{
  "id": "P-geoffrey-hinton",            // "P-" + nombre completo en minúsculas ascii, guiones (sin acentos)
  "nombre": "Geoffrey Hinton",
  "org": "Universidad de Toronto",       // organización ACTUAL
  "grupo": "Pioneros y academia",        // uno de: Anthropic | OpenAI | Google DeepMind | Meta | xAI | Microsoft | NVIDIA | SSI | Thinking Machines | Mistral | DeepSeek | Qwen/Alibaba | Moonshot | Zhipu | ByteDance | Sakana | Otros China | Otros labs | Pioneros y academia | Seguridad y gobernanza
  "rol": "Profesor emérito; Nobel de Física 2024",
  "tipo": "pionero",                     // pionero | cientifico | ingeniero | seguridad | lider | politica
  "postura": "seguridad",                // aceleracion | seguridad | abierto | escepticismo | equilibrio
  "pais": "Reino Unido / Canadá",
  "trayectoria": [{"org": "Google Brain", "rol": "VP & Engineering Fellow", "desde": "2013", "hasta": "2023"}],
  "aportes": [{"anio": 1986, "titulo": "Learning representations by back-propagating errors", "tipo": "paper", "capa": "A4"}],
        // tipo: paper | metodo | modelo | libro | ensayo | producto | charla ; capa ARA: A1..A11, T1 (seguridad), T2 (evals), T3 (gobierno)
  "canales": {"x": "geoffreyhinton", "linkedin": null, "bluesky": null, "web": "https://www.cs.toronto.edu/~hinton/",
              "blog_rss": null, "github": null, "youtube": null, "substack": null},
        // SOLO handles de los que estés muy seguro; si dudas, null (el panel generará un enlace de búsqueda).
  "vinculos": [{"id": "P-ilya-sutskever", "rel": "alumno"}],   // rel: director | alumno | coautor | cofundador | colega | sucesor
  "temas": ["backpropagation", "redes profundas", "riesgo existencial"],
  "arcs": ["ALI", "RIE"],                // categorías de riesgo en las que es voz relevante: ALI | RIE | CON | SOB (puede ser [])
  "relevancia": 5,                       // 1..5
  "confianza": "alta",                   // alta | media | baja
  "verificar": false,
  "fuente": "https://es.wikipedia.org/wiki/Geoffrey_Hinton"
}
```
Solo información profesional pública. Nada de datos personales (domicilio, familia, salud…).

## arcs.json (Alineamiento · Riesgos · Contención · Soberanía)
```json
{
  "id": "ARCS-ALI-001",
  "cat": "ALI",                          // ALI Alineamiento | RIE Riesgos | CON Contención | SOB IA Soberana
  "sub": "Interpretabilidad",            // subcategoría
  "nombre": "Circuit tracing / grafos de atribución",
  "desc": "…",
  "estado_2026": "…",                    // situación a nov-2026
  "madurez": "en desarrollo",            // emergente | en desarrollo | establecido
  "severidad": 4, "probabilidad": 3,     // 1..5 (para riesgos: daño potencial y probabilidad; para técnicas: severidad del riesgo que mitigan y probabilidad de que el riesgo se materialice sin ellas)
  "tendencia": "sube",                   // sube | estable | baja
  "marcos": ["Anthropic RSP", "EU AI Act"],
  "actores": ["Anthropic", "Google DeepMind"],
  "personas": ["P-chris-olah"],          // ids según la regla de personas
  "gate_alc": "G3",                      // G0..G5 / G8 del ciclo ALC del AOF donde se controla (o null)
  "capa": "T1",                          // capa ARA más afectada
  "fuente": "https://…", "confianza": "alta", "verificar": false
}
```

## ai2027.json
```json
{
  "id": "F27-01", "periodo": "Mid 2025", "fecha": "2025-07", "titulo": "Stumbling Agents",
  "prediccion": "…resumen propio, sin copiar texto…",
  "tema": "agentes",                     // agentes | computo | codigo | china | empleo | seguridad | alineamiento | gobierno | geopolitica
  "realidad": "…qué ocurrió realmente hasta nov-2026 (o 'pendiente' si es futuro)…",
  "veredicto": "en linea",               // adelantado | en linea | retrasado | no ocurrido | pendiente
  "evidencia": ["nombres de modelos/productos/eventos"],
  "fuente": "https://ai-2027.com/…"
}
```
