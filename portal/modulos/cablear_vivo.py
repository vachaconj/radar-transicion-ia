"""Conecta la línea de tiempo viva y el simulador (iteración 18) al portal. Idempotente."""
from pathlib import Path
B = Path(__file__).parent
def edit(f, pares):
    p = B / f; s = p.read_text(encoding="utf-8")
    for a, b in pares:
        if b in s:  # ya aplicado
            continue
        assert s.count(a) == 1, (f, s.count(a), a[:70]); s = s.replace(a, b)
    p.write_text(s, encoding="utf-8")

edit("inyectar.py", [
 ('(aqui/"mapas.css").read_text(encoding="utf-8")+(aqui/"tema.css")', '(aqui/"mapas.css").read_text(encoding="utf-8")+(aqui/"vivo.css").read_text(encoding="utf-8")+(aqui/"tema.css")'),
 ('(aqui/"exp.html").read_text(encoding="utf-8")+(aqui/"radar.html")', '(aqui/"exp.html").read_text(encoding="utf-8")+(aqui/"vivo.html").read_text(encoding="utf-8")+(aqui/"radar.html")'),
 ('(aqui/"mapas.js").read_text(encoding="utf-8")+(aqui/"pres.js")', '(aqui/"mapas.js").read_text(encoding="utf-8")+(aqui/"linea.js").read_text(encoding="utf-8")+(aqui/"simulador.js").read_text(encoding="utf-8")+(aqui/"pres.js")'),
 ('nav(D); mapas(D); experiencia(D); presentacion(D);', 'nav(D); mapas(D); experiencia(D); presentacion(D); lineaViva(D); simulador(D);'),
 ('["atlas","Atlas agéntico"]];', '["linea","Línea de tiempo"],["simulador","Simulador"],["atlas","Atlas agéntico"]];'),
])
edit("exp.js", [
 ('tabs:["atlas"]}];', 'tabs:["linea","simulador","atlas"]}];'),
 ('atlas:"Atlas agéntico"};', 'linea:"Línea de tiempo",simulador:"Simulador",atlas:"Atlas agéntico"};'),
 ('    atlas:{q:"¿Cómo se construye un sistema agéntico, del transistor al enjambre de agentes?",',
  '    linea:{q:"¿Cómo llegamos hasta aquí, y qué se movió esta semana?",r:"Ochenta años de IA en una sola vista: cada carril es una capa de la pila, del silicio a la auto-mejora. Los puntos grandes son hitos del atlas; los pequeños llegan solos cada día (modelos de frontera, papers de arXiv y noticias de los laboratorios). Reproduce la historia o acércate a los últimos 90 días.",n:[[14,"carriles (capas)"],[80,"años"],["diario","actualización"]]},\n    simulador:{q:"¿Cómo funciona la IA por dentro, explicado para una sala?",r:"Diez capítulos animados en 3D: del chip al transformer, del entrenamiento al agente con herramientas, los enjambres y la auto-mejora, y cómo el AOF lo lleva a la empresa. Reprodúcelo como exposición, activa la narración por voz y, en claude.ai, pregúntale a Claude sobre cada escena.",n:[[10,"capítulos"],[14,"capas en 3D"],["voz","narración"]]},\n    atlas:{q:"¿Cómo se construye un sistema agéntico, del transistor al enjambre de agentes?",'),
 ('  function atlasIr(m){', '  window.ATLASir=m=>atlasIr(m);\n  function atlasIr(m){'),
 ('if(opt.shift&&w>900)cam.setViewOffset(w,h,-w*opt.shift,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();}',
  'if(opt.shift&&w>900)cam.setViewOffset(w,h,-w*opt.shift,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();labels.forEach(L=>L.lb.visible=w>=700);}'),
 ('nl.position.copy(L.lb.position);G.remove(L.lb);', 'nl.position.copy(L.lb.position);nl.visible=host.clientWidth>=700;G.remove(L.lb);'),
 ('    $("#xleg").innerHTML=Object.entries(CC)', '    {const m=document.createElement("div");m.className="xh-secm";m.innerHTML=Object.values(R.sectores).sort((a,b)=>(b.score??-1)-(a.score??-1)).map(s=>`<span>${esc(s.nombre)}<b style="color:${xscol(s.score)}">${s.score==null?"—":xnf(s.score,0)}</b></span>`).join("");$("#x3dsec").appendChild(m);}\n    $("#xleg").innerHTML=Object.entries(CC)'),
 ('    {t:"inicio",s:".xbar",h:"Atajos para ir rápido",', '    {t:"simulador",s:"#sec-sim",h:"El simulador: la IA explicada en 3D",p:"Diez capítulos animados, del chip al enjambre de agentes y al AOF. Reprodúcelo como exposición y activa la narración por voz."},\n    {t:"inicio",s:".xbar",h:"Atajos para ir rápido",'),
])
print("ok")
