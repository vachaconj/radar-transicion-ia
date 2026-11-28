/* ================= MODO PRESENTACIÓN (iteración 12): láminas para clientes, PDF, PNG y tema claro ================= */
function xH2C(){if(window.html2canvas)return Promise.resolve(window.html2canvas);if(xH2C.p)return xH2C.p;
  xH2C.p=new Promise((ok,ko)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";s.crossOrigin="anonymous";s.onload=()=>window.html2canvas?ok(window.html2canvas):ko();s.onerror=()=>{xH2C.p=null;ko(new Error("no se pudo descargar html2canvas"));};document.head.appendChild(s);});return xH2C.p;}
async function xGuardar(nombre,blob){
  try{const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;if(dl){await dl.save({filename:nombre,data:blob});return true;}}catch(e){if(window.claude&&e&&e.code&&e.code!=="unavailable")return false;}
  const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return true;}
async function xPNG(el,nombre,fondo){const h2c=await xH2C();const cv=await h2c(el,{backgroundColor:fondo||"#0d1118",scale:2,useCORS:true,logging:false});
  const blob=await new Promise(r=>cv.toBlob(r,"image/png"));return xGuardar(nombre,blob);}
const xslug=s=>xnorm(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,50)||"panel";

function presentacion(D){
  const R=D.radar,C=D.consultoria||{},M=C.marco||{},PIL=M.pilares||[],PAISES=C.paises||{},SECS=C.sectores||[],CASOS=C.casos||[];
  const BIB=Object.fromEntries((C.biblioteca||[]).map(b=>[b.id,b])),NP=C.nombres_pais||{};
  const esia=nv=>{let s=0,w=0;PIL.forEach(p=>{const v=nv&&nv[p.id];if(v){s+=v*p.peso;w+=p.peso;}});return w?((s/w)-1)/4*100:null;};
  // ---- exportar cualquier panel como PNG
  document.querySelectorAll(".pane>section.p:not(.xlede)").forEach(sec=>{const ph=sec.querySelector(":scope>.ph");if(!ph)return;const b=document.createElement("button");b.className="xzm xpng";b.textContent="⤓";b.title="Descargar este panel como imagen PNG";b.setAttribute("aria-label","Descargar panel como imagen");
    b.onclick=async()=>{b.textContent="…";try{await xPNG(sec,`adn-${xslug(sec.querySelector(".ph h2")?.textContent||sec.getAttribute("aria-label")||"panel")}.png`);}catch(e){alert("No se pudo generar la imagen: "+(e.message||e));}b.textContent="⤓";};
    const z=ph.querySelector(".xzm");ph.insertBefore(b,z||null);});
  // ---- botón en la barra
  const tools=document.querySelector(".xbar .xtools");if(tools){const b=document.createElement("button");b.className="xbtn";b.id="xpresb";b.innerHTML='▣ <span class="xlbl">Presentación</span>';b.setAttribute("aria-label","Modo presentación para clientes");tools.insertBefore(b,tools.querySelector("[data-tour]"));b.onclick=()=>abrir();}
  // ---- diálogo y lienzo
  const ov=document.createElement("div");ov.className="xdeck";ov.hidden=true;ov.setAttribute("role","dialog");ov.setAttribute("aria-label","Modo presentación");document.body.appendChild(ov);
  const st={cliente:XLS.get("pr_cliente",""),pais:XLS.get("pr_pais","PER"),sector:XLS.get("pr_sector","S7"),claro:XLS.get("pr_claro",false),i:0};
  if(!PAISES[st.pais])st.pais=Object.keys(PAISES)[0]||"";if(!SECS.some(s=>s.id===st.sector))st.sector=SECS[0]?.id||"";
  function abrir(){ov.hidden=false;document.body.classList.add("xz-open");config();}
  function cerrar(){ov.hidden=true;document.body.classList.remove("xz-open");document.body.classList.remove("xprint");}
  function config(){ov.innerHTML=`<div class="xd-cfg"><div class="k">Modo presentación</div><h2>Láminas para un cliente</h2><p>Arma una presentación con datos y fuentes del portal: contexto global, soberanía del país frente a EE. UU. y China, brechas, sector, casos de referencia, hoja de ruta y fuentes. Puedes imprimirla como PDF o descargar cada lámina como imagen.</p>
    <label>Cliente (opcional; no se guarda en ningún servidor)<input id="pcli" maxlength="80" value="${esc(st.cliente)}" placeholder="Ej.: Ministerio de Salud, Banco X…"></label>
    <label>País<select id="ppais">${Object.entries(PAISES).map(([c,p])=>`<option value="${c}" ${c===st.pais?"selected":""}>${esc(p.nombre||NP[c]||c)}</option>`).join("")}</select></label>
    <label>Sector<select id="psec">${SECS.map(s=>`<option value="${s.id}" ${s.id===st.sector?"selected":""}>${esc(s.id+" · "+s.nombre)}</option>`).join("")}</select></label>
    <label class="chk"><input type="checkbox" id="pclaro" ${st.claro?"checked":""}> Tema claro (recomendado para imprimir)</label>
    <div class="row"><button class="xbtn" data-a="x">Cancelar</button><button class="xbtn pri" data-a="ok">Generar láminas →</button></div></div>`;
    ov.querySelector('[data-a="x"]').onclick=cerrar;ov.querySelector('[data-a="ok"]').onclick=()=>{st.cliente=$("#pcli").value.trim();st.pais=$("#ppais").value;st.sector=$("#psec").value;st.claro=$("#pclaro").checked;
      XLS.set("pr_cliente",st.cliente);XLS.set("pr_pais",st.pais);XLS.set("pr_sector",st.sector);XLS.set("pr_claro",st.claro);st.i=0;deck();};
    setTimeout(()=>$("#pcli")?.focus(),20);}
  // ---- paleta por tema (colores explícitos para que el SVG se exporte bien)
  const PAL=c=>c?{bg:"#ffffff",panel:"#f3f5f8",txt:"#111827",dim:"#5b6675",line:"#d5dbe3",acc:"#b7791f",USA:"#1f6fd1",CHN:"#d43c3c",ok:"#15803d",warn:"#c2410c",IA:"#0e7fb0",Eco:"#c47a12",Civ:"#2f9e5a"}
    :{bg:"#0b0f16",panel:"#121925",txt:"#e6edf3",dim:"#8a97a8",line:"#263244",acc:"#ffd34d",USA:"#7cc4ff",CHN:"#ff5a5a",ok:"#4ee0a0",warn:"#ffb020",IA:"#3fb6e8",Eco:"#f2a33a",Civ:"#5ad08a"};
  function hept(series,K,W=520){const cx=W/2,cy=W/2-6,Rr=W*.36,n=PIL.length,ang=i=>-Math.PI/2+i*2*Math.PI/n,pt=(i,l)=>[cx+Math.cos(ang(i))*Rr*l/5,cy+Math.sin(ang(i))*Rr*l/5];
    let g="";for(let l=1;l<=5;l++)g+=`<polygon points="${PIL.map((p,i)=>pt(i,l).join(",")).join(" ")}" fill="none" stroke="${K.line}" stroke-width="${l===5?1.4:.7}"/>`;
    g+=PIL.map((p,i)=>{const [x,y]=pt(i,6.15),[x2,y2]=pt(i,5),an=Math.abs(x-cx)<8?"middle":x>cx?"start":"end";return `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="${K.line}"/><text x="${x}" y="${y}" text-anchor="${an}" dominant-baseline="middle" font-size="15" font-weight="600" fill="${K.txt}" font-family="Chakra Petch,Arial,sans-serif">${esc(p.nombre)}</text>`;}).join("");
    g+=series.map(s=>{if(!s.nv)return"";const ps=PIL.map((p,i)=>pt(i,s.nv[p.id]||0).map(v=>v.toFixed(1)).join(",")).join(" ");return `<polygon points="${ps}" fill="${s.c}" fill-opacity="${s.op}" stroke="${s.c}" stroke-width="${s.w||2}" ${s.dash?'stroke-dasharray="6 4"':""}/>`;}).join("");
    return `<svg viewBox="-175 -10 ${W+350} ${W+10}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;}
  function spark(H,K){const pts=H.filter(h=>h[1]!=null),w=640,h=190,L=34,B=22,ys=pts.map(p=>p[1]),y0=Math.min(30,...ys),y1=Math.max(70,...ys),X=k=>L+k/(pts.length-1)*(w-L-8),Y=v=>h-B-(v-y0)/(y1-y0)*(h-B-8);
    const d=pts.map((p,k)=>`${k?"L":"M"}${X(k).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("");
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" xmlns="http://www.w3.org/2000/svg"><rect x="${L}" y="${Y(55)}" width="${w-L-8}" height="${Y(45)-Y(55)}" fill="${K.dim}" fill-opacity=".12"/><text x="${L+4}" y="${Y(55)-4}" font-size="10" fill="${K.dim}">ritmo normal (45–55)</text>
      <path d="${d}L${X(pts.length-1)},${h-B}L${L},${h-B}Z" fill="${K.acc}" fill-opacity=".14"/><path d="${d}" fill="none" stroke="${K.acc}" stroke-width="2.4"/>
      ${pts.filter((p,k)=>k%4===0).map(p=>`<text x="${X(pts.indexOf(p))}" y="${h-6}" font-size="10" fill="${K.dim}" text-anchor="middle">${p[0].slice(0,4)}</text>`).join("")}<text x="2" y="${Y(y1)+4}" font-size="10" fill="${K.dim}">${y1.toFixed(0)}</text><text x="2" y="${Y(y0)}" font-size="10" fill="${K.dim}">${y0.toFixed(0)}</text>
      <circle cx="${X(pts.length-1)}" cy="${Y(pts.at(-1)[1])}" r="5" fill="${K.acc}"/></svg>`;}
  const fuenteTxt=ids=>[...new Set(ids)].map(id=>BIB[id]).filter(Boolean);
  const tres=()=>{const md=R?.informe?.markdown||"";const sec=md.split("\n## ").find(x=>x.startsWith("Tres números"));return sec?sec.split("\n").filter(l=>l.startsWith("- ")).map(l=>l.slice(2).replace(/\*\*/g,"").replace(/\[([^\]]+)\]\([^)]+\)/g,"$1")):[];};
  function laminas(K){const P=PAISES[st.pais],S=SECS.find(s=>s.id===st.sector),REF=["USA","CHN"].filter(c=>PAISES[c]&&c!==st.pais);
    const fecha=new Date().toLocaleDateString("es-PE",{day:"numeric",month:"long",year:"numeric"}),cli=st.cliente||"";
    const usadas=[];const L=[];
    // 1 portada
    L.push({t:"portada",h:`<div class="xs-por"><div class="xs-k">Diagnóstico de IA agéntica y soberanía</div><h1>${esc(cli||P?.nombre||"")}</h1><h2>${esc(P?.nombre||"")} · ${esc(S?.nombre||"")}</h2><p>${esc(fecha)}</p>
      <div class="xs-chips"><span>Índice de Transición Agéntica <b style="color:${xscol(R?.ita?.valor)}">${xnf(R?.ita?.valor,1)}</b></span><span>${CASOS.length} casos documentados</span><span>${(C.biblioteca||[]).length} fuentes verificadas</span></div></div>`});
    // 2 contexto global
    L.push({t:"Contexto global: ¿cómo va la transición?",h:`<div class="xs-2"><div><div class="xs-big" style="color:${xscol(R.ita.valor)}">${xnf(R.ita.valor,1)}</div><div class="xs-sub">${esc(xanillo(R.ita.valor))} · hace 3 meses ${xnf(R.ita.antes,1)} · hace 12 meses ${xnf(R.ita.hace12m,1)}</div>
      <div class="xs-caps">${Object.entries(R.capas).map(([k,c])=>`<div><span>${esc(k)}</span><i><u style="width:${c.score||0}%;background:${K[{"IA":"IA","Economía":"Eco","Civilización":"Civ"}[k]]}"></u></i><b>${xnf(c.score,1)}</b></div>`).join("")}</div>
      <ul class="xs-ul">${tres().map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div><div>${spark(R.historia,K)}<p class="xs-note">Índice trimestral reconstruido con ${R.indicadores.length} indicadores oficiales (Epoch AI, FRED, OCDE, Banco Mundial…). 50 = ritmo histórico normal.</p></div></div>`,f:"Radar de la transición · metodología pública en el portal"});
    // 3 soberanía vs referentes
    if(P){const v=esia(P.niveles);usadas.push(...(P.hechos||[]).map(h=>h.fuente));
      const rows=PIL.map(p=>{const a=(P.niveles||{})[p.id]||0,rs=REF.map(c=>(PAISES[c].niveles||{})[p.id]||0),gap=Math.max(0,...rs)-a;return `<tr><td>${esc(p.nombre)}</td><td style="color:${K.acc};font-weight:700">${a||"—"}</td>${rs.map((x,i)=>`<td style="color:${K[REF[i]]}">${x||"—"}</td>`).join("")}<td style="color:${gap>=3?K.CHN:gap>=2?K.warn:K.dim}">${gap>0?"−"+gap:"✓"}</td></tr>`;}).join("");
      L.push({t:`Soberanía IA: ${P.nombre} frente a EE. UU. y China`,h:`<div class="xs-2"><div class="xs-hept">${hept([...REF.map(c=>({nv:PAISES[c].niveles,c:K[c],op:.05,dash:1,w:1.6})),{nv:P.niveles,c:K.acc,op:.22,w:2.6}],K)}
        <div class="xs-leg"><span><i style="background:${K.acc}"></i>${esc(P.nombre)}</span>${REF.map(c=>`<span><i style="background:${K[c]}"></i>${esc(PAISES[c].nombre)}</span>`).join("")}</div></div>
        <div><div class="xs-scores"><div><small>${esc(P.nombre)}</small><b style="color:${K.acc}">${xnf(v,0)}</b></div>${REF.map(c=>`<div><small>${esc(PAISES[c].nombre)}</small><b style="color:${K[c]}">${xnf(esia(PAISES[c].niveles),0)}</b></div>`).join("")}</div>
        <table class="xs-t"><thead><tr><th>Pilar (nivel 1–5)</th><th>${esc(P.nombre)}</th>${REF.map(c=>`<th>${esc(PAISES[c].nombre)}</th>`).join("")}<th>Brecha</th></tr></thead><tbody>${rows}</tbody></table>
        <p class="xs-note">ESIA (0–100): promedio ponderado de 7 pilares. Niveles estimados con evidencia pública fechada; ${(P.hechos||[]).length} hechos con fuente para ${esc(P.nombre)}.</p></div></div>`,f:"Instrumento ESIA · Oxford Insights GAIRI 2025 · Stanford AI Index 2026 · fuentes oficiales nacionales"});
      // 4 brechas y recomendaciones
      const debiles=PIL.map(p=>({p,a:(P.niveles||{})[p.id]||0,gap:Math.max(0,...REF.map(c=>(PAISES[c].niveles||{})[p.id]||0))-((P.niveles||{})[p.id]||0)})).sort((x,y)=>y.gap-x.gap||x.a-y.a).slice(0,3);
      const pq=(M.preguntas||{}).pais||[];
      L.push({t:"Dónde cerrar brechas primero",h:`<div class="xs-3">${debiles.map(d=>{const recs=pq.filter(q=>q.pilar===d.p.id).slice(0,2);recs.forEach(q=>usadas.push(...(q.refs||[])));
        return `<div class="xs-card"><small>${esc(d.p.icono||"")} Pilar ${esc(d.p.id)}</small><h3>${esc(d.p.nombre)}</h3><div class="xs-gap"><b style="color:${K.acc}">${d.a}</b> <span>vs</span> <b>${d.a+d.gap}</b> <em>brecha −${d.gap}</em></div><p>${esc((P.justificacion||{})[d.p.id]||d.p.d||"")}</p><ul class="xs-ul">${recs.map(q=>`<li>${esc(q.rec)}</li>`).join("")}</ul></div>`;}).join("")}</div>`,f:"Recomendaciones del marco ESIA; priorizadas por distancia al referente más alto"});}
    // 5 sector
    if(S){usadas.push(...(S.normas||[]));
      L.push({t:`Sector: ${S.nombre}`,h:`<div class="xs-2"><div><div class="xs-sub">CIIU ${esc(S.ciiu||"")}</div><h4>Reguladores en Perú</h4><p>${esc((S.reguladores_pe||[]).join(" · "))}</p><h4>Reguladores en la UE</h4><p>${esc((S.reguladores_eu||[]).join(" · "))}</p><h4>Riesgo según el AI Act</h4><p>${esc(S.riesgo_ai_act||"")}</p><h4>Normas clave</h4><ul class="xs-ul" style="font-size:13px">${(S.normas||[]).slice(0,6).map(id=>{const t=(BIB[id]?.titulo||id).split(/[:(]/)[0].trim();return `<li>${esc(t.length>70?t.slice(0,68)+"…":t)}</li>`;}).join("")}</ul></div>
        <div><h4>Procesos automatizables</h4><table class="xs-t"><thead><tr><th>Proceso</th><th>Tecnología</th><th>Valor</th></tr></thead><tbody>${(S.procesos||[]).slice(0,7).map(x=>`<tr><td>${esc(x.p)}</td><td>${esc(x.t)}</td><td>${esc(x.v)}</td></tr>`).join("")}</tbody></table></div></div>`,f:"Ficha sectorial · normas enlazadas en la biblioteca del portal"});
      // 6 casos
      const cs=CASOS.filter(c=>c.sector===S.id).sort((a,b)=>(b.pais===st.pais)-(a.pais===st.pais)||a.evidencia.localeCompare(b.evidencia)).slice(0,6);cs.forEach(c=>usadas.push(...(c.fuentes||[])));
      L.push({t:`Casos de referencia en ${S.nombre}`,h:cs.length?`<div class="xs-casos">${cs.map(c=>`<div class="xs-card"><small>${esc(NP[c.pais]||c.pais)} · ${esc(c.anio||"")} · evidencia ${esc(c.evidencia)} · ${esc(c.autonomia||"")} (${esc(c.aal||"")})</small><h3>${esc(c.titulo)}</h3><p><b>${esc(c.org)}</b></p>${(c.resultados||[]).slice(0,2).map(r=>`<p class="xs-res">▸ ${esc(r.metrica)}${r.valor?`: <b>${esc(r.valor)}</b>`:""}</p>`).join("")}</div>`).join("")}</div>`:`<p>Aún no hay casos documentados en este sector.</p>`,f:"Evidencia A = fuente oficial primaria · B = institución o prensa · C = proveedor"});
      // 7 hoja de ruta
      const pr=(S.procesos||[]).slice(0,3).map(x=>x.p);const deb=P?PIL.map(p=>[p,(P.niveles||{})[p.id]||0]).sort((a,b)=>a[1]-b[1]).slice(0,2).map(x=>x[0].nombre):[];
      L.push({t:"Hoja de ruta propuesta",h:`<div class="xs-ruta">${[["0–90 días","Diagnóstico",[`Evaluación ESIA de la organización (15 preguntas, evidencia documentada).`,`Inventario de casos de uso y datos disponibles.`,pr[0]?`Piloto acotado: ${pr[0]}.`:""]],
        ["90–180 días","Pilotos con gobierno",[pr[1]?`Segundo piloto: ${pr[1]}.`:"",`Marco de gobierno: ISO/IEC 42001 y NIST AI RMF; registro de algoritmos.`,`Métricas de valor y riesgo por caso (AOF · KPIs).`]],
        ["180–365 días","Escala",[pr[2]?`Escalar a: ${pr[2]}.`:"",`Subir autonomía de L1 a L2/L3 donde la evidencia lo permita.`,deb.length?`Cerrar brechas de soberanía en: ${deb.join(" y ")}.`:""]]].map(([t,s,xs])=>`<div class="xs-card"><small>${t}</small><h3>${s}</h3><ul class="xs-ul">${xs.filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</div><p class="xs-note">Propuesta base generada con los datos del portal: adáptala al contexto y la evidencia del cliente.</p>`,f:"AOF · niveles de autonomía AAL · ISO/IEC 42001 · NIST AI RMF"});}
    // 8 fuentes
    usadas.push("GLOBAL-GAIRI-2025","GLOBAL-AI-INDEX-2026");const fs=fuenteTxt(usadas).sort((a,b)=>a.nivel.localeCompare(b.nivel)).slice(0,28),pag=Math.ceil(fs.length/14)||1;
    for(let q=0;q<pag;q++)L.push({t:pag>1?`Fuentes (${q+1} de ${pag})`:"Fuentes",h:`<ol class="xs-src" start="${q*14+1}">${fs.slice(q*14,q*14+14).map(b=>`<li><b>${esc(b.titulo)}</b> — ${esc(b.emisor||"")} (${esc(b.fecha||"s.f.")}) · nivel ${esc(b.nivel)}<br><span>${esc((b.url||"").length>95?(b.url||"").slice(0,93)+"…":(b.url||""))}</span></li>`).join("")}</ol>`,f:`Biblioteca del portal: ${(C.biblioteca||[]).length} fuentes, verificadas cada semana`});
    return L;}
  function deck(){const K=PAL(st.claro),L=laminas(K),n=L.length;st.i=Math.min(st.i,n-1);
    ov.innerHTML=`<div class="xd-bar"><b>Presentación · ${esc(st.cliente||PAISES[st.pais]?.nombre||"")}</b><span class="xd-n"></span><span class="sp"></span>
      <button class="xbtn" data-a="cfg">⚙ Ajustes</button><button class="xbtn" data-a="tema">${st.claro?"◐ Oscuro":"◑ Claro"}</button><button class="xbtn" data-a="png">⤓ Lámina PNG</button><button class="xbtn pri" data-a="pdf">⎙ Imprimir / PDF</button><button class="xbtn" data-a="x" aria-label="Cerrar">✕</button></div>
      <div class="xd-stage"><button class="xd-nav" data-a="prev" aria-label="Lámina anterior">‹</button><div class="xd-vp"><div class="xd-slides ${st.claro?"claro":""}" style="--bg:${K.bg};--panel:${K.panel};--tx:${K.txt};--dm:${K.dim};--ln:${K.line};--ac:${K.acc}">${L.map((l,i)=>`<section class="xs" data-i="${i}">${l.t==="portada"?"":`<header><span>${String(i+1).padStart(2,"0")}</span><h2>${esc(l.t)}</h2></header>`}<div class="xs-b">${l.h}</div><footer><span>ADN · Radar de la transición agéntica${l.f?" · "+esc(l.f):""}</span><span>${i+1} / ${n}</span></footer></section>`).join("")}</div></div><button class="xd-nav" data-a="next" aria-label="Lámina siguiente">›</button></div>
      <div class="xd-dots">${L.map((l,i)=>`<button data-i="${i}" aria-label="Lámina ${i+1}"></button>`).join("")}</div>`;
    const ver=()=>{ov.querySelectorAll(".xs").forEach((s,i)=>s.classList.toggle("on",i===st.i));ov.querySelectorAll(".xd-dots button").forEach((b,i)=>b.setAttribute("aria-current",i===st.i));ov.querySelector(".xd-n").textContent=`lámina ${st.i+1} de ${n}`;escala();};
    ov.querySelectorAll(".xd-dots button").forEach(b=>b.onclick=()=>{st.i=+b.dataset.i;ver();});
    ov.querySelector(".xd-bar").onclick=ov.querySelector(".xd-stage").onclick=async e=>{const b=e.target.closest("button");if(!b)return;const a=b.dataset.a;
      if(a==="prev"){st.i=Math.max(0,st.i-1);ver();}else if(a==="next"){st.i=Math.min(n-1,st.i+1);ver();}else if(a==="x")cerrar();else if(a==="cfg")config();
      else if(a==="tema"){st.claro=!st.claro;XLS.set("pr_claro",st.claro);deck();}
      else if(a==="pdf"){document.body.classList.add("xprint");setTimeout(()=>{window.print();setTimeout(()=>document.body.classList.remove("xprint"),400);},60);}
      else if(a==="png"){const s=ov.querySelector(".xs.on");b.textContent="…";const vp=ov.querySelector(".xd-slides"),tr=vp.style.transform;vp.style.transform="none";
        try{await xPNG(s,`lamina-${String(st.i+1).padStart(2,"0")}-${xslug(st.cliente||PAISES[st.pais]?.nombre||"cliente")}.png`,K.bg);}catch(err){alert("No se pudo generar la imagen: "+(err.message||err));}vp.style.transform=tr;b.textContent="⤓ Lámina PNG";}};
    ver();}
  function escala(){const vp=ov.querySelector(".xd-vp"),sl=ov.querySelector(".xd-slides");if(!vp||!sl)return;const k=Math.min(vp.clientWidth/1280,vp.clientHeight/720);sl.style.transform=`scale(${k})`;}
  addEventListener("resize",()=>{if(!ov.hidden)escala();});
  addEventListener("keydown",e=>{if(ov.hidden||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;if(e.key==="Escape"){e.stopImmediatePropagation();cerrar();}
    else if(e.key==="ArrowRight"||e.key==="PageDown"){ov.querySelector('[data-a="next"]')?.click();}else if(e.key==="ArrowLeft"||e.key==="PageUp"){ov.querySelector('[data-a="prev"]')?.click();}},true);
  window.PRESabrir=abrir;
}
