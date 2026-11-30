"""Genera ADN/portal/atlas.html a partir del Atlas de Arquitectura Agéntica (artefacto del usuario),
con correcciones de enlaces verificadas, tema metálico del portal y puente hacia el tutor."""
import sys
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
src = Path(sys.argv[1]).read_text(encoding="utf-8")
s = src
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70])
    s = s.replace(a, b)

# enlaces corregidos tras la verificación del 30-11-2026
r('https://docs.nvidia.com/cuda/cuda-c-programming-guide/', 'https://docs.nvidia.com/cuda/cuda-programming-guide/')
r('["microsoft/agent-framework","Microsoft Agent Framework"]', '["microsoft/Agent-Framework-Samples","Microsoft Agent Framework (ejemplos oficiales)"]')
# tipografía del portal
r('family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600',
  'family=Chakra+Petch:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600')
TEMA = """<style>
/* Tema del portal ADN: grafito, acero, champán y cobre (siempre oscuro, como el portal) */
:root,:root[data-theme="dark"],:root[data-theme="light"]{
  --bg:#0c0e11;--surface:#12161a;--sunk:#181d22;--fg:#e3e6ea;--muted:#8c939b;--line:#262d34;
  --accent:#c9a46a;--accent-ink:#15110b;--copper:#c8835f;--warn:#d0a25e;--ok:#7cc2a0;--bad:#c97070;
  --display:"Chakra Petch",system-ui,sans-serif;color-scheme:dark}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#0c0e11;--surface:#12161a;--sunk:#181d22;--fg:#e3e6ea;--muted:#8c939b;--line:#262d34;--accent:#c9a46a;--accent-ink:#15110b;--copper:#c8835f}}
html,body{background:#0c0e11!important;color:#e3e6ea}
header.top{background:linear-gradient(180deg,rgba(24,28,33,.96),rgba(14,17,20,.96))!important;backdrop-filter:blur(10px)}
.brand h1{letter-spacing:.06em;text-transform:uppercase;font-weight:600}
nav.tabs a[aria-current="page"]{background:linear-gradient(180deg,#e9d7b4,#c9a46a 55%,#a98a5c);color:#15110b}
.detail,.card,.kpi,.phase,.src,.tbl-wrap,.tutor .panel{background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,0) 120px),var(--surface)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.03)}
.btn{background:linear-gradient(180deg,#e9d7b4,#c9a46a 55%,#a98a5c);border-color:#c9a46a;color:#15110b}
.btn.ghost{background:transparent;color:#c9a46a}
.band{background:var(--surface)}
th{background:#181d22}
footer{border-top-color:var(--line)}
</style>
<script>
/* Puente con el portal: el tutor usa la capacidad «sample» de la página principal */
(function(){
  if(window.claude||window.parent===window)return;
  const pend={};let seq=0;
  addEventListener("message",e=>{if(e.source!==window.parent)return;const d=e.data||{};const p=pend[d.id];if(!p)return;
    if(d.t==="has"){delete pend[d.id];p.ok(d.ok?proxy:null);}
    else if(d.t==="text"){p.onText&&p.onText({text:d.text});}
    else if(d.t==="done"){delete pend[d.id];p.ok({text:d.text,truncated:!!d.truncated});}
    else if(d.t==="err"){delete pend[d.id];p.ko({code:d.code,message:d.message,text:d.text});}});
  function proxy(input,opts){opts=opts||{};return new Promise((ok,ko)=>{const id="s"+(++seq);pend[id]={ok,ko,onText:opts.onText};
    if(opts.signal)opts.signal.addEventListener("abort",()=>window.parent.postMessage({atlas:"abort",id},"*"));
    window.parent.postMessage({atlas:"sample",id,input,modelTier:opts.modelTier||"default"},"*");});}
  window.claude={use:n=>n!=="sample"?Promise.resolve(null):new Promise(ok=>{const id="h"+(++seq);pend[id]={ok,ko:()=>ok(null)};
    window.parent.postMessage({atlas:"has",id},"*");setTimeout(()=>{if(pend[id]){delete pend[id];ok(null);}},12000);})};
})();
</script>"""
r('</style>\n\n<header class="top">', '</style>\n' + TEMA + '\n\n<header class="top">')
# navegación desde el portal (buscador): ir a una vista o a una capa
r('if(window.claude && window.claude.use) initTutor();', '''addEventListener("message",e=>{if(e.source!==window.parent)return;const d=e.data||{};if(d.atlas!=="ir")return;
  if(d.vista&&VIEWS.includes(d.vista))location.hash="#"+d.vista;if(d.capa!=null&&LAYERS[+d.capa]){location.hash="#pila";selectLayer(+d.capa,true);}});
try{window.parent!==window&&window.parent.postMessage({atlas:"indice",capas:LAYERS.map(l=>({n:l.n,name:l.name,short:l.short})),vistas:VIEWS},"*");}catch(e){}
if(window.claude && window.claude.use) initTutor();''')
r('construido el 30-nov-2026 · Papers verificados contra arXiv', 'construido el 30-nov-2026 · Papers verificados contra arXiv · Integrado en el portal ADN: 90 identificadores de arXiv y 219 enlaces comprobados el 30-nov-2026 (2 enlaces corregidos)')
Path(r"E:\IA-Dominio\ADN\portal\atlas.html").write_text(s, encoding="utf-8")
print("ok", len(s))
