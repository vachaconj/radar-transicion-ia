import sys, shutil
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
aqui=Path(__file__).parent
p=Path(r"E:\IA-Dominio\ADN\portal\index.html")
b=p.with_name("index_v8_backup.html")
if not b.exists(): shutil.copy2(p,b)
s=b.read_text(encoding="utf-8")
def rep(a,bb,n=1):
    global s
    assert s.count(a)>=1,a[:80]
    s=s.replace(a,bb,n)
rep("</style>", (aqui/"radar.css").read_text(encoding="utf-8")+(aqui/"consultoria.css").read_text(encoding="utf-8")+(aqui/"exp.css").read_text(encoding="utf-8")+(aqui/"pres.css").read_text(encoding="utf-8")+(aqui/"mapas.css").read_text(encoding="utf-8")+"</style>")
rep('  <div class="grid pane" data-pane="aof">', (aqui/"exp.html").read_text(encoding="utf-8")+(aqui/"radar.html").read_text(encoding="utf-8")+(aqui/"consultoria.html").read_text(encoding="utf-8")+'  <div class="grid pane" data-pane="aof">')
rep("/* ================= NAVEGACIÓN UNIFICADA", (aqui/"radar.js").read_text(encoding="utf-8")+(aqui/"consultoria.js").read_text(encoding="utf-8")+(aqui/"exp.js").read_text(encoding="utf-8")+(aqui/"mapas.js").read_text(encoding="utf-8")+(aqui/"pres.js").read_text(encoding="utf-8")+"/* ================= NAVEGACIÓN UNIFICADA")
rep('const TABS=[["aof","Framework AOF"]','const TABS=[["inicio","Observatorio"],["radar","Radar"],["soberania","Soberanía IA"],["casos","Casos por sector"],["biblioteca","Biblioteca"],["aof","Framework AOF"]')
rep('if(!TABS.some(x=>x[0]===t))t="aof";','if(!TABS.some(x=>x[0]===t))t="inicio";')
rep('(location.hash.slice(1)||"aof")','(location.hash.slice(1)||"inicio")')
rep('ai2027(D); aof(D); nav(D);','ai2027(D); radar(D); consultoria(D); aof(D); nav(D); mapas(D); experiencia(D); presentacion(D);')
rep('const tiles=[["Repos vigilados"','const tiles=[["Índice ITA",K.ita||0,"ritmo de la transición",1],["Casos documentados",K.casos||0,"bitácora por sector, con fuente"],["Repos vigilados"')
rep('<title>AOF · ADN Centro de Mando</title>','<title>AOF · ADN Radar</title>')
rep('<p>FRAMEWORK AGÉNTICO + CENTRO DE MANDO VIVO</p>','<p>RADAR DE LA TRANSICIÓN · FRAMEWORK AGÉNTICO · CENTRO DE MANDO VIVO</p>')
rep('countUp($("#k"+i),t[1],t[3]?2:0)','countUp($("#k"+i),t[1],t[3]||0)')
rep('String(K.aal2028).replace(".",",")} en 2028`,1]','String(K.aal2028).replace(".",",")} en 2028`,2]')
G='if(!(W>20)){requestAnimationFrame(draw);return;}'  # lienzos de pestañas ocultas: no dibujar con ancho 0
rep('function draw(t){t=Math.max(t,t0);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,W);','function draw(t){'+G+'t=Math.max(t,t0);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,W);')
rep('function draw(t){\n    t=Math.max(t,t0);tick();if(anim)anim(t);','function draw(t){'+G+'\n    t=Math.max(t,t0);tick();if(anim)anim(t);')
rep('function draw(t){t=Math.max(t,t0);tick();ctx.setTransform','function draw(t){'+G+'t=Math.max(t,t0);tick();ctx.setTransform')
# ARCS zonas: celdas vacías teñidas según el riesgo y ejes rotulados
rep('style="background:${n?hcol(s*p):"transparent"};opacity:${n?.35+Math.min(.65,n/6):1};color:${n?"#07090d":"var(--faint)"}"','style="background:${n?hcol(s*p):hcol(s*p)+"18"};opacity:${n?.45+Math.min(.55,n/6):1};color:${n?"#07090d":"var(--faint)"}"')
rep("S = severidad (daño potencial) · P = probabilidad · clic en una celda para filtrar","↑ S = severidad (daño potencial) · → P = probabilidad · el color marca la zona de riesgo (verde bajo, rojo crítico) · clic en una celda para filtrar")
if not s.lstrip().lower().startswith("<meta charset"): s='<meta charset="utf-8">'+chr(10)+'<meta name="viewport" content="width=device-width,initial-scale=1">'+chr(10)+s
p.write_text(s,encoding="utf-8"); print("ok",len(s))
