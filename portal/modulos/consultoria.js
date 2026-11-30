/* ================= CONSULTORÍA: SOBERANÍA IA · CASOS POR SECTOR · BIBLIOTECA (iteración 10) ================= */
function consultoria(D){
  const C=D.consultoria;
  if(!C){["#svhero","#cshero","#bbhero"].forEach(s=>{const e=$(s);if(e)e.innerHTML='<p class="cs-empty">Sin datos de consultoría todavía: ejecuta actualizar.py.</p>';});return;}
  const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
  const nf=(v,d=0)=>v==null||isNaN(v)?"—":Number(v).toLocaleString("es-ES",{minimumFractionDigits:d,maximumFractionDigits:d});
  const okUrl=u=>typeof u==="string"&&/^https:\/\//.test(u);
  const BIB=Object.fromEntries(C.biblioteca.map(b=>[b.id,b]));
  const NP=C.nombres_pais||{};const pn=c=>NP[c]||c||"—";
  const M=C.marco||{pilares:[],preguntas:{},escala:[]};
  const PIL=M.pilares,PID=Object.fromEntries(PIL.map(p=>[p.id,p]));
  const PCOL=["--infra","--memoria","--modelos","--gobierno","--agentes","--experiencia","--herramientas"];
  const pcol=id=>css(PCOL[PIL.findIndex(p=>p.id===id)]||"--ok");
  const SECS=[...C.sectores].sort((a,b)=>a.prioridad-b.prioridad),SEC=Object.fromEntries(SECS.map(s=>[s.id,s]));
  const scol=s=>s.ola===1?(s.prioridad<=4?css("--signal"):css("--experiencia")):css("--faint");
  const RED="#ff5a5a";
  const VER={ok:["✔ vivo","--ok"],bloqueado:["🔒 protegido","--warn"],sin_respuesta:["⏱ sin respuesta","--dim"],caido:["✖ caído",RED],"":["· pendiente","--faint"]};
  const cv=v=>v.startsWith("#")?v:css(v);
  const vbadge=b=>{const v=(b&&b.ver)||{};const [l,c]=VER[v.estado||""]||VER[""];
    const t=v.estado==="ok"?`Respondió ${v.codigo} el ${(v.fecha||"").slice(0,10)}`:v.estado==="bloqueado"?`La página existe pero bloquea la verificación automática (código ${v.codigo}); ábrela en el navegador`:v.estado==="sin_respuesta"?"No respondió a tiempo en la última verificación":v.estado==="caido"?`Falló (${v.codigo}); usa la copia archivada`:"Aún no verificada";
    return `<span class="vb" style="--c:${cv(c)}" title="${esc(t)}">${l}</span>`;};
  const NIV={A:"--ok",B:"--herramientas",C:"--warn"};
  const nbadge=n=>n?`<span class="nv" style="--c:${css(NIV[n]||"--dim")}" title="${esc({A:"Fuente oficial primaria",B:"Institución o medio fiable",C:"Proveedor o caso comercial"}[n]||"")}">${esc(n)}</span>`:"";
  const src=(id,{corto=false}={})=>{const b=BIB[id];if(!b)return "";
    const tit=corto?(b.emisor||b.titulo):b.titulo;const arch=okUrl(b.ver&&b.ver.archivo)?`<a class="cs-mini" href="${esc(b.ver.archivo)}" target="_blank" rel="noopener noreferrer" title="Copia en archive.org (${esc(b.ver.archivo_fecha||"")})">copia</a>`:"";
    const a=okUrl(b.url)?`<a class="cs-src" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer" title="${esc(b.titulo+" · "+b.emisor)}"><span>${esc(tit)}</span>${nbadge(b.nivel)}${vbadge(b)}</a>`:`<span class="cs-src"><span>${esc(tit)}</span></span>`;
    return `<span class="cs-chips">${a}${arch}<button class="cs-mini" data-bib="${esc(id)}" title="Ver en la biblioteca">ficha</button></span>`;};
  async function descargar(nombre,texto,mime){
    try{const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;if(dl){await dl.save({filename:nombre,data:texto});return;}}catch(e){if(window.claude)return;}
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([texto],{type:mime}));a.download=nombre;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);}
  const wordDoc=(titulo,html)=>`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#1a1a1a}h1{font-size:20pt;color:#0b3d2e}h2{font-size:14pt;color:#0b3d2e;border-bottom:1px solid #999;margin-top:18pt}h3{font-size:12pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #bbb;padding:4pt 6pt;vertical-align:top;font-size:10pt}th{background:#e8efe9;text-align:left}.n{color:#666;font-size:9pt}</style></head><body>${html}</body></html>`;
  const hoy=()=>new Date().toISOString().slice(0,10);
  const usoCount=t=>C.biblioteca.filter(b=>b.usos.some(u=>u.t===t)).length;

  /* ---------- navegación entre pestañas ---------- */
  document.addEventListener("click",e=>{const b=e.target.closest("[data-bib],[data-caso],[data-sec],[data-pais],[data-preg],[data-uso]");if(!b)return;
    if(b.dataset.bib!=null)window.BIBsel(b.dataset.bib);else if(b.dataset.caso!=null)window.CASOsel(b.dataset.caso);
    else if(b.dataset.sec!=null)window.SECsel(b.dataset.sec);else if(b.dataset.pais!=null)window.SOBpais(b.dataset.pais);
    else if(b.dataset.preg!=null)window.PREGsel(b.dataset.preg);
    else if(b.dataset.uso){const [t,id]=b.dataset.uso.split("|");
      if(t==="arcs"&&window.ARCSsel)window.ARCSsel(id);else if(t==="indicador"&&window.RADARsel){tab("radar");setTimeout(()=>window.RADARsel(id),60);}
      else if(t==="ai2027")tab("futuro");else if(t==="aof")tab("aof","arquitectura");}});

  /* =============== SOBERANÍA =============== */
  const PAISES=C.paises||{};
  const REF=["USA","CHN"],REFCOL={USA:"#7cc4ff",CHN:"#ff5a5a"};
  const GRUPOS=[["Referentes globales",REF],["América Latina",["PER","CHL","BRA","MEX","COL","ARG","URY"]],["Europa",["ESP","FRA","DEU","PRT","ITA","EU"]]];
  const disp=GRUPOS.map(([g,l])=>[g,l.filter(c=>PAISES[c])]).filter(x=>x[1].length);
  const extra=Object.keys(PAISES).filter(c=>!disp.some(x=>x[1].includes(c)));if(extra.length)disp.push(["Otros",extra]);
  const sv={pais:PAISES[LS.get("sob_pais","PER")]?LS.get("sob_pais","PER"):(Object.keys(PAISES)[0]||""),comp:LS.get("sob_comp","USA"),pilar:"P4",ref:LS.get("sob_ref",true)};
  if(!PAISES[sv.comp]||sv.comp===sv.pais)sv.comp="";
  const esiaDe=nv=>{let s=0,w=0;PIL.forEach(p=>{const v=nv&&nv[p.id];if(v){s+=v*p.peso;w+=p.peso;}});return w?((s/w)-1)/4*100:null;};
  const esiaCol=v=>v==null?css("--dim"):v>=75?css("--ok"):v>=50?css("--experiencia"):v>=30?css("--warn"):RED;
  function svPaises(){
    const fila=(lab,key,cur,inc0)=>`<span class="g">${lab}</span>`+(inc0?`<button data-k="${key}" data-c="" aria-pressed="${!cur}" style="--c:var(--dim)">ninguno</button>`:"")+disp.map(([g,l])=>`<span class="g">${g}</span>`+l.map(c=>`<button data-k="${key}" data-c="${c}" aria-pressed="${cur===c}" style="--c:${REFCOL[c]||(key==="pais"?"var(--signal)":"var(--herramientas)")}">${esc(PAISES[c].nombre||pn(c))}</button>`).join("")).join("");
    $("#svpais").innerHTML=`<div class="cs-paises">${fila("País","pais",sv.pais)}</div><div class="cs-paises">${fila("Comparar con","comp",sv.comp,1)}</div>`;
    $("#svpais").querySelectorAll("button[data-k]").forEach(b=>b.onclick=()=>{sv[b.dataset.k]=b.dataset.c;if(sv.comp===sv.pais)sv.comp="";LS.set("sob_pais",sv.pais);LS.set("sob_comp",sv.comp);svTodo();});}
  function svHero(){
    const P=PAISES[sv.pais];if(!P){$("#svhero").innerHTML='<p class="cs-empty">Aún no hay perfiles de país.</p>';return;}
    const Q=sv.comp?PAISES[sv.comp]:null,v=esiaDe(P.niveles),q=Q?esiaDe(Q.niveles):null;
    const ord=PIL.map(p=>[p,(P.niveles||{})[p.id]||0]).sort((a,b)=>b[1]-a[1]);
    const ind=(P.indices||[]).map(i=>`<div>${esc(i.indice)}: <b>${esc(i.valor)}</b>${i.rango?` · ${esc(i.rango)}`:""} ${i.fuente?src(i.fuente,{corto:true}):""}</div>`).join("")||"sin índices externos confirmados";
    $("#svhero").innerHTML=`<div class="cs-k" style="--c:${esiaCol(v)}"><span class="l">ESIA estimado · ${esc(P.nombre)}</span><span class="v" style="color:${esiaCol(v)}">${nf(v,0)}</span><small>de 100 · promedio ponderado de 7 pilares, estimado con evidencia pública</small></div>
      ${Q?`<div class="cs-k" style="--c:var(--herramientas)"><span class="l">${esc(Q.nombre)}</span><span class="v">${nf(q,0)}</span><small>${v!=null&&q!=null?(v>=q?`${esc(P.nombre)} va ${nf(v-q,0)} puntos por delante`:`brecha de ${nf(q-v,0)} puntos`):""}</small></div>`:""}
      <div class="cs-k" style="--c:${pcol(ord[0][0].id)}"><span class="l">Pilar más fuerte</span><span class="v" style="font-size:1.1rem">${esc(ord[0][0].nombre)}</span><small>nivel ${ord[0][1]} · ${esc(M.escala[ord[0][1]-1]?.nombre||"")}</small></div>
      <div class="cs-k" style="--c:${pcol(ord[ord.length-1][0].id)}"><span class="l">Pilar más débil</span><span class="v" style="font-size:1.1rem">${esc(ord[ord.length-1][0].nombre)}</span><small>nivel ${ord[ord.length-1][1]} · prioridad para una hoja de ruta</small></div>
      ${svRefCard(P,v)}
      <div class="cs-k wide" style="--c:var(--gobierno)"><span class="l">Índices externos</span><small style="color:var(--txt);font-size:.72rem">${ind}</small><small>${(P.hechos||[]).length} hechos documentados con fuente</small></div>`;}
  function svGapChart(P,R){const X=l=>((l-1)/4*100).toFixed(1);
    return `<div class="cs-gc"><div class="cs-gch"><span></span><span class="sc">${[1,2,3,4,5].map(l=>`<em style="left:${X(l)}%">${l}</em>`).join("")}</span><span>brecha</span></div>${PIL.map(p=>{const a=(P.niveles||{})[p.id]||0,rs=R.map(c=>(PAISES[c].niveles||{})[p.id]||0),mx=Math.max(a,...rs),gap=Math.max(...rs)-a;
      return `<div class="cs-gr"><span>${esc(p.icono||"")} ${esc(p.nombre)}</span><span class="tr">${[1,2,3,4,5].map(l=>`<u style="left:${X(l)}%"></u>`).join("")}${a?`<b class="sg" style="left:${X(a)}%;width:${(X(mx)-X(a)).toFixed(1)}%;background:${gap>=3?RED:gap>=2?css("--warn"):css("--dim")}"></b>`:""}${R.map((c,i)=>rs[i]?`<i class="rf" style="left:${X(rs[i])}%;background:${REFCOL[c]};margin-top:${i?3:-9}px" title="${esc(PAISES[c].nombre)}: ${rs[i]}"></i>`:"").join("")}${a?`<i class="me" style="left:${X(a)}%" title="${esc(P.nombre)}: ${a}"></i>`:""}</span><span class="g" style="color:${gap>0?(gap>=3?RED:gap>=2?css("--warn"):css("--dim")):css("--ok")}">${gap>0?"−"+gap:"✓"}</span></div>`;}).join("")}
      <div class="cs-gcl"><span><i class="me"></i>${esc(P.nombre)}</span>${R.map(c=>`<span><i class="rf" style="background:${REFCOL[c]}"></i>${esc(PAISES[c].nombre)}</span>`).join("")}<span>barra = distancia al referente más alto</span></div></div>`;}
  function svRefCard(P,v){const R=REF.filter(c=>PAISES[c]&&c!==sv.pais);if(!R.length)return"";
    const fila=p=>{const a=(P.niveles||{})[p.id]||0,rs=R.map(c=>(PAISES[c].niveles||{})[p.id]||0),gap=Math.max(...rs)-a;
      return `<tr><td>${esc(p.nombre)}</td><td><b style="color:var(--signal)">${a||"—"}</b></td>${rs.map((x,i)=>`<td style="color:${REFCOL[R[i]]}">${x||"—"}</td>`).join("")}<td>${gap>0?`<span style="color:${gap>=3?RED:gap>=2?css("--warn"):css("--dim")}">−${gap}</span>`:'<span style="color:var(--ok)">✓</span>'}</td></tr>`;};
    return `<div class="cs-k cs-ref" style="--c:${REFCOL[R[0]]}"><span class="l">Frente a los referentes globales</span><div class="cs-refs">${R.map(c=>{const q=esiaDe(PAISES[c].niveles);return `<div><span style="color:${REFCOL[c]}">${esc(PAISES[c].nombre)}</span><b style="color:${REFCOL[c]}">${nf(q,0)}</b><small>${v!=null&&q!=null?(v>=q?"a la par o por delante":`brecha de ${nf(q-v,0)} pts`):""}</small></div>`;}).join("")}</div>
      ${svGapChart(P,R)}<details class="cs-gapd"><summary>Ver tabla</summary><table class="cs-gap"><thead><tr><th>Pilar</th><th>${esc(P.nombre)}</th>${R.map(c=>`<th style="color:${REFCOL[c]}">${esc(PAISES[c].nombre)}</th>`).join("")}<th>Brecha</th></tr></thead><tbody>${PIL.map(fila).join("")}</tbody></table></details>
      <small>Niveles 1–5 estimados con evidencia pública. Brecha = distancia al referente más alto en cada pilar.</small></div>`;}
  function svHept(){
    const P=PAISES[sv.pais];if(!P)return;const Q=sv.comp?PAISES[sv.comp]:null;const E=evActual();const mine=E&&E.modo==="pais"&&E.pais===sv.pais?evNiveles(E):null;
    const W=440,cx=220,cy=210,R=150,n=PIL.length,ang=i=>-Math.PI/2+i*2*Math.PI/n,pt=(i,l)=>[cx+Math.cos(ang(i))*R*l/5,cy+Math.sin(ang(i))*R*l/5];
    const poly=(nv,c,dash,op)=>{if(!nv)return"";const ps=PIL.map((p,i)=>pt(i,nv[p.id]||0).map(x=>x.toFixed(1)).join(",")).join(" ");return `<polygon points="${ps}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-width="2" ${dash?'stroke-dasharray="5 4"':""}/>`+PIL.map((p,i)=>{const [x,y]=pt(i,nv[p.id]||0);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${c}"/>`;}).join("");};
    let g="";for(let l=1;l<=5;l++)g+=`<polygon points="${PIL.map((p,i)=>pt(i,l).join(",")).join(" ")}" fill="none" stroke="${css("--line2")}" stroke-width="${l===5?1.2:.6}"/>`;
    const ax=PIL.map((p,i)=>{const [x,y]=pt(i,5.9),[x2,y2]=pt(i,5);const an=Math.abs(x-cx)<8?"middle":x>cx?"start":"end";
      return `<g class="ax ${sv.pilar===p.id?"on":""}" data-p="${p.id}" tabindex="0" role="button" aria-label="${esc(p.nombre)}"><line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="${css("--line2")}"/><text x="${x}" y="${y}" text-anchor="${an}" dominant-baseline="middle" font-size="12" fill="${sv.pilar===p.id?css("--txt"):css("--dim")}" font-family="${css("--f-disp")}">${esc(p.icono||"")} ${esc(p.nombre)}</text><circle cx="${x2}" cy="${y2}" r="9" fill="${pcol(p.id)}" fill-opacity=".25"/></g>`;}).join("");
    const lv=[1,2,3,4,5].map(l=>{const [x,y]=pt(0,l);return `<text x="${x+4}" y="${y}" font-size="8" fill="${css("--faint")}">${l}</text>`;}).join("");
    $("#svhept").innerHTML=`<svg viewBox="-115 0 ${W+230} 420" role="img" aria-label="Perfil de soberanía de ${esc(P.nombre)} por pilar">${g}${ax}${lv}${sv.ref?REF.filter(c=>PAISES[c]&&c!==sv.pais&&c!==sv.comp).map(c=>poly(PAISES[c].niveles,REFCOL[c],1,.03)).join(""):""}${poly(Q&&Q.niveles,REFCOL[sv.comp]||css("--herramientas"),1,.06)}${poly(P.niveles,css("--signal"),0,.16)}${poly(mine,css("--ok"),0,.10)}</svg>`;
    $("#svleg").innerHTML=`<span><i style="--c:var(--signal)"></i>${esc(P.nombre)} (estimado)</span>${Q?`<span><i style="--c:${REFCOL[sv.comp]||"var(--herramientas)"}"></i>${esc(Q.nombre)}</span>`:""}${REF.some(c=>PAISES[c])?`<button class="cs-reft" aria-pressed="${!!sv.ref}">${sv.ref?"Ocultar":"Mostrar"} referentes EE. UU. y China</button>`+(sv.ref?REF.filter(c=>PAISES[c]&&c!==sv.pais&&c!==sv.comp).map(c=>`<span><i style="--c:${REFCOL[c]}"></i>${esc(PAISES[c].nombre)} (referente)</span>`).join(""):""):""}${mine?`<span><i style="--c:var(--ok)"></i>tu evaluación «${esc(E.nombre||"sin nombre")}»</span>`:""}`;
    const rb=$("#svleg").querySelector(".cs-reft");if(rb)rb.onclick=()=>{sv.ref=!sv.ref;LS.set("sob_ref",sv.ref);svHept();};
    $("#svhept").querySelectorAll(".ax").forEach(a=>{const f=()=>{sv.pilar=a.dataset.p;svHept();svHechos();};a.onclick=f;a.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();f();}};});}
  function svHechos(){
    const P=PAISES[sv.pais];if(!P){$("#svhechos").innerHTML="";return;}const p=PID[sv.pilar];
    $("#svpt").textContent=`${p.icono||""} ${p.nombre} · ${P.nombre}`;
    const tabs=`<div class="cs-filt">`+PIL.map(x=>{const k=(P.hechos||[]).filter(h=>h.pilar===x.id).length;return `<button data-p="${x.id}" aria-pressed="${sv.pilar===x.id}" style="--c:${pcol(x.id)}">${esc(x.nombre)} · ${(P.niveles||{})[x.id]||"—"} · ${k}</button>`;}).join("")+`</div>`;
    const hs=(P.hechos||[]).filter(h=>h.pilar===sv.pilar);
    const nv=(P.niveles||{})[sv.pilar];
    $("#svhechos").innerHTML=tabs+`<p class="cs-just"><b style="color:${pcol(sv.pilar)}">Nivel ${nv||"—"} · ${esc(M.escala[(nv||1)-1]?.nombre||"")}.</b> ${esc((P.justificacion||{})[sv.pilar]||p.d)}</p>`+
      (hs.map(h=>`<div class="cs-hecho" style="--c:${pcol(h.pilar)}">${esc(h.hecho)}<div class="m">${h.fecha?`<span>${esc(h.fecha)}</span>`:""}${h.fuente?src(h.fuente):'<span class="vb" style="--c:var(--warn)">sin fuente enlazada</span>'}</div></div>`).join("")||'<p class="cs-empty">Sin hechos documentados en este pilar todavía.</p>');
    $("#svhechos").querySelectorAll("button[data-p]").forEach(b=>b.onclick=()=>{sv.pilar=b.dataset.p;svHept();svHechos();});}
  function svWB(){
    const W=(D.radar||{}).pais;if(!W){$("#svwb").innerHTML='<p class="cs-empty">Sin datos del Banco Mundial.</p>';return;}
    const map={EU:"EUU"},iso=c=>map[c]||c;const G=[["P1",["EG.ELC.ACCS.ZS","IT.NET.USER.ZS","IT.NET.BBND.P2"]],["P3",["GB.XPD.RSDV.GD.ZS","SP.POP.SCIE.RD.P6","IP.JRN.ARTC.SC.PM","IP.PAT.RESD.PM","SE.TER.ENRR"]],["P6",["TX.VAL.TECH.MF.ZS","BX.GSR.CCIS.ZS","NY.GDP.PCAP.PP.KD"]]];
    const ult=(k,c)=>{const s=((W.datos||{})[k]||{})[c];return s&&s.length?s[s.length-1]:null;};
    const quien=[[iso(sv.pais),PAISES[sv.pais]?.nombre||sv.pais,"--signal"]];if(sv.comp)quien.push([iso(sv.comp),PAISES[sv.comp]?.nombre||sv.comp,"--herramientas"]);REF.filter(c=>c!==sv.pais&&c!==sv.comp).forEach(c=>quien.push([c,PAISES[c]?.nombre||pn(c),REFCOL[c]]));quien.push(["LCN","América Latina y el Caribe","--experiencia"],["EUU","Unión Europea","--gobierno"],["XD","Países de ingreso alto","--dim"]);
    $("#svwb").innerHTML=G.map(([pid,ks])=>`<h4 class="cs-note" style="margin:6px 0;color:${pcol(pid)};letter-spacing:.1em;text-transform:uppercase">${esc(PID[pid]?.nombre||pid)}</h4><div class="cs-wb">`+ks.filter(k=>W.indicadores[k]).map(k=>{const I=W.indicadores[k];const vals=quien.map(([c,n,col])=>[n,ult(k,c),col]).filter(x=>x[1]);const mx=Math.max(...vals.map(x=>x[1][1]),1e-9);
      const anio=new Date().getFullYear(),vig=vals.filter(x=>anio-x[1][0]<=8),mx2=Math.max(...vig.map(x=>x[1][1]),1e-9);
      return `<div class="cs-wbi"><b>${esc(I.nombre)}</b><small>${esc(I.unidad)}</small>${I.def?`<p class="cs-def">${esc(I.def)}${I.no_mide?` <em>No mide: ${esc(I.no_mide)}</em>`:""}${I.url?` <a href="${esc(I.url)}" target="_blank" rel="noopener">definición oficial ↗</a>`:""}</p>`:""}${vals.map(([n,[y,v],col])=>{const viejo=anio-y>8,ant=anio-y>5;return `<div class="cs-bar${viejo?" viejo":""}" style="--c:${col.startsWith("#")?col:`var(${col})`}"><span title="${esc(n)}">${esc(n.length>14?n.slice(0,13)+"…":n)}</span><span class="t">${viejo?"":`<i style="width:${(v/mx2*100).toFixed(1)}%"></i>`}</span><span class="n">${viejo?`<s title="Dato de ${y}: demasiado antiguo para comparar">${nf(v,v<100?1:0)}</s>`:nf(v,v<100?1:0)} <small class="${ant?"ant":""}" title="${ant?"Dato con más de 5 años":""}">${y}${ant?" ⚠":""}</small></span></div>`;}).join("")||'<small>sin dato</small>'}</div>`;}).join("")+`</div>`).join("")+`<p class="cs-note">Fuente: ${src("WB-WDI")}</p>`;}

  /* ---------- evaluador ESIA (local) ---------- */
  let EV=LS.get("esia_evals",{}),evId=LS.get("esia_actual",null);
  const nuevoEv=modo=>{const id="E"+Date.now().toString(36);EV[id]={id,nombre:"",modo:modo||"organizacion",pais:"PER",sector:"S7",objetivo:4,creado:hoy(),resp:{}};evId=id;guardarEv();return EV[id];};
  function evActual(){return evId&&EV[evId]?EV[evId]:null;}
  function guardarEv(){LS.set("esia_evals",EV);LS.set("esia_actual",evId);}
  const preguntas=E=>(M.preguntas||{})[E.modo]||[];
  function evNiveles(E){const o={};PIL.forEach(p=>{const xs=preguntas(E).filter(q=>q.pilar===p.id).map(q=>E.resp[q.id]&&E.resp[q.id].n).filter(Boolean);if(xs.length)o[p.id]=xs.reduce((a,b)=>a+b,0)/xs.length;});return o;}
  function evBrechas(E){const out=[];preguntas(E).forEach(q=>{const r=E.resp[q.id];const n=r&&r.n;const g=E.objetivo-(n||1);const sinEv=n>2&&!(r.ev||"").trim();if(g>0||sinEv)out.push({q,n,g:Math.max(g,0),sinEv,pr:(n?10:0)+(PID[q.pilar]?.peso||.1)*Math.max(g,sinEv?1:0)});});return out.sort((a,b)=>b.pr-a.pr);}
  function evBar(){
    const E=evActual();const ops=Object.values(EV).sort((a,b)=>(b.creado||"").localeCompare(a.creado||""));
    $("#evbar").innerHTML=`<select id="evsel" aria-label="Evaluaciones guardadas">${ops.map(e=>`<option value="${e.id}" ${e.id===evId?"selected":""}>${esc(e.nombre||"(sin nombre)")} · ${e.modo==="pais"?"país":"organización"} · ${e.creado}</option>`).join("")||"<option>sin evaluaciones</option>"}</select>
      <button id="evnew">+ Nueva</button>${E?`<input id="evnom" placeholder="Nombre del cliente o de la evaluación" value="${esc(E.nombre)}">
      <button data-m="organizacion" aria-pressed="${E.modo==="organizacion"}">Organización</button><button data-m="pais" aria-pressed="${E.modo==="pais"}">País / gobierno</button>
      ${E.modo==="pais"?`<select id="evpais" aria-label="País evaluado">${Object.keys(PAISES).map(c=>`<option value="${c}" ${E.pais===c?"selected":""}>${esc(PAISES[c].nombre||pn(c))}</option>`).join("")}</select>`:`<select id="evsec" aria-label="Sector">${SECS.map(s=>`<option value="${s.id}" ${E.sector===s.id?"selected":""}>${s.id} · ${esc(s.nombre)}</option>`).join("")}</select>`}
      <select id="evobj" aria-label="Nivel objetivo">${[3,4,5].map(n=>`<option value="${n}" ${E.objetivo===n?"selected":""}>objetivo nivel ${n}</option>`).join("")}</select>
      <button id="evdoc">Exportar Word</button><button id="evmd">Markdown</button><button id="evdel" title="Borrar esta evaluación de este navegador">Borrar</button>`:""}`;
    $("#evnew").onclick=()=>{nuevoEv(E?E.modo:"organizacion");evTodo();};
    const sel=$("#evsel");if(sel)sel.onchange=()=>{if(EV[sel.value]){evId=sel.value;guardarEv();evTodo();}};
    if(!E)return;
    $("#evnom").oninput=e=>{E.nombre=e.target.value;guardarEv();clearTimeout(evBar.t);evBar.t=setTimeout(()=>{const o=$("#evsel").selectedOptions[0];if(o)o.textContent=`${E.nombre||"(sin nombre)"} · ${E.modo==="pais"?"país":"organización"} · ${E.creado}`;},300);};
    $("#evbar").querySelectorAll("button[data-m]").forEach(b=>b.onclick=()=>{if(E.modo===b.dataset.m)return;if(Object.keys(E.resp).length&&!confirm("Cambiar de modo usa otro cuestionario; las respuestas actuales se conservan pero no cuentan. ¿Seguir?"))return;E.modo=b.dataset.m;guardarEv();evTodo();});
    const ps=$("#evpais");if(ps)ps.onchange=()=>{E.pais=ps.value;guardarEv();evRes();svHept();};
    const ss=$("#evsec");if(ss)ss.onchange=()=>{E.sector=ss.value;guardarEv();evRes();};
    $("#evobj").onchange=e=>{E.objetivo=+e.target.value;guardarEv();evRes();};
    $("#evdoc").onclick=()=>{const r=informeEv(E);descargar(`ESIA_${(E.nombre||"evaluacion").replace(/[^\wáéíóúñ-]+/gi,"_")}_${hoy()}.doc`,wordDoc("Evaluación ESIA",r.html),"application/msword");};
    $("#evmd").onclick=()=>{const r=informeEv(E);descargar(`ESIA_${(E.nombre||"evaluacion").replace(/[^\wáéíóúñ-]+/gi,"_")}_${hoy()}.md`,r.md,"text/markdown");};
    $("#evdel").onclick=()=>{if(!confirm("¿Borrar esta evaluación de este navegador? No se puede deshacer."))return;delete EV[evId];evId=Object.keys(EV)[0]||null;guardarEv();evTodo();};}
  function evForm(){
    const E=evActual();if(!E){$("#ev").innerHTML=`<div><p class="cs-note">Crea una evaluación para un cliente (empresa o entidad) o para un país. Cada pregunta tiene cinco niveles descritos, la evidencia que debes pedir y las normas de referencia. Las respuestas se guardan solo en este navegador.</p><button class="cs-mini" id="evgo">Empezar evaluación</button></div>`;$("#evgo").onclick=()=>{nuevoEv("organizacion");evTodo();};return;}
    const qs=preguntas(E);
    $("#ev").innerHTML=`<div>${PIL.map((p,pi)=>{const xs=qs.filter(q=>q.pilar===p.id);if(!xs.length)return"";return `<details class="cs-pil" ${pi===0?"open":""} style="--c:${pcol(p.id)}" data-pil="${p.id}"><summary><span style="color:${pcol(p.id)}">${esc(p.icono||"")}</span> ${esc(E.modo==="pais"?p.nombre:p.org)} <small class="cs-note">${xs.length} preguntas · peso ${nf(p.peso*100)} %</small><span class="sc" data-sc="${p.id}"></span></summary>${xs.map(q=>{const r=E.resp[q.id]||{};return `<div class="cs-q" id="q-${q.id}"><p><b>${esc(q.id)}</b> ${esc(q.q)}</p><div class="cs-lv">${q.niveles.map((t,i)=>`<button data-q="${q.id}" data-n="${i+1}" aria-pressed="${r.n===i+1}"><b>${i+1} · ${esc(M.escala[i]?.nombre||"")}</b>${esc(t)}</button>`).join("")}</div><div class="ev">Evidencia a pedir: ${esc(q.evidencia)}</div><textarea data-ev="${q.id}" placeholder="Evidencia revisada, documento o enlace…" aria-label="Evidencia para ${esc(q.id)}">${esc(r.ev||"")}</textarea>${q.refs&&q.refs.length?`<div class="cs-chips" style="margin-top:4px">${q.refs.map(id=>src(id,{corto:true})).join("")}</div>`:""}</div>`;}).join("")}</details>`;}).join("")}</div><div class="cs-res" id="evres"></div>`;
    $("#ev").querySelectorAll(".cs-lv button").forEach(b=>b.onclick=()=>{const q=b.dataset.q,n=+b.dataset.n;const r=E.resp[q]||(E.resp[q]={});r.n=r.n===n?undefined:n;guardarEv();b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",+x.dataset.n===r.n));evRes();svHept();});
    $("#ev").querySelectorAll("textarea[data-ev]").forEach(t=>t.oninput=()=>{const r=E.resp[t.dataset.ev]||(E.resp[t.dataset.ev]={});r.ev=t.value;guardarEv();clearTimeout(evForm.t);evForm.t=setTimeout(evRes,400);});
    evRes();}
  function evRes(){
    const E=evActual();const box=$("#evres");if(!E||!box)return;const nv=evNiveles(E),v=esiaDe(nv),qs=preguntas(E),resp=qs.filter(q=>E.resp[q.id]&&E.resp[q.id].n).length;
    PIL.forEach(p=>{const e=$(`[data-sc="${p.id}"]`);if(e)e.textContent=nv[p.id]?nf(nv[p.id],1)+" / 5":"—";});
    const br=evBrechas(E).slice(0,8);
    const ref=E.modo==="pais"?PAISES[E.pais]:null;const casosSec=E.modo==="organizacion"?C.casos.filter(c=>c.sector===E.sector):[];
    box.innerHTML=`<div class="cs-k" style="--c:${esiaCol(v)}"><span class="l">Índice ESIA · ${esc(E.nombre||"sin nombre")}</span><span class="tot" style="color:${esiaCol(v)}">${nf(v,0)}</span><small>${resp} de ${qs.length} preguntas respondidas${resp<qs.length?" · el índice usa solo las respondidas":""}</small></div>
      <div>${PIL.map(p=>{const x=nv[p.id];const r=ref&&ref.niveles&&ref.niveles[p.id];return `<div class="cs-bar" style="--c:${pcol(p.id)};grid-template-columns:118px 1fr 70px"><span>${esc(E.modo==="pais"?p.nombre:p.org)}</span><span class="t" style="position:relative"><i style="width:${x?((x-1)/4*100).toFixed(0):0}%"></i><b style="position:absolute;top:-2px;bottom:-2px;left:${((E.objetivo-1)/4*100).toFixed(0)}%;border-left:2px dashed var(--txt)" title="objetivo"></b>${r?`<b style="position:absolute;top:-3px;bottom:-3px;left:${((r-1)/4*100).toFixed(0)}%;border-left:2px solid var(--signal)" title="perfil público estimado"></b>`:""}</span><span class="n">${x?nf(x,1):"—"}${r?` <small>· pub ${r}</small>`:""}</span></div>`;}).join("")}<p class="cs-note">Línea punteada: objetivo nivel ${E.objetivo}.${ref?` Línea amarilla: perfil público estimado de ${esc(ref.nombre)}.`:""}</p></div>
      <div><h4 class="cs-note" style="letter-spacing:.1em;text-transform:uppercase;margin:4px 0">Brechas prioritarias</h4>${br.map(b=>`<div class="cs-gap" style="--c:${pcol(b.q.pilar)}"><b>${esc(b.q.id)}</b> ${b.n?`nivel ${b.n} → ${E.objetivo}`:"sin responder"}${b.sinEv?' · <span style="color:var(--warn)">falta evidencia (máx. nivel 2)</span>':""}<br>${esc(b.q.rec)}</div>`).join("")||'<p class="cs-note">Sin brechas frente al objetivo.</p>'}</div>
      ${E.modo==="organizacion"?`<div class="cs-note">Casos de referencia del sector ${esc(SEC[E.sector]?.nombre||"")}: <b>${casosSec.length}</b> documentados. <button class="cs-mini" data-sec="${E.sector}">ver casos</button></div>`:""}
      <p class="cs-note">Esta evaluación vive solo en este navegador (no se publica). Exporta a Word para entregarla.</p>`;}
  function informeEv(E){
    const nv=evNiveles(E),v=esiaDe(nv),qs=preguntas(E),br=evBrechas(E),ref=E.modo==="pais"?PAISES[E.pais]:null;
    const suj=E.modo==="pais"?(PAISES[E.pais]?.nombre||E.pais):`${E.nombre||"Organización"} · sector ${SEC[E.sector]?.nombre||E.sector}`;
    const h1=g=>br.filter(b=>g(b));
    const fases=[["0-6 meses · cerrar brechas críticas",h1(b=>b.g>=2||b.sinEv)],["6-18 meses · consolidar",h1(b=>b.g===1&&!b.sinEv)]];
    const refs=[...new Set(qs.flatMap(q=>q.refs||[]))].map(id=>BIB[id]).filter(Boolean);
    let html=`<h1>Evaluación de IA Soberana (ESIA)</h1><p><b>${esc(suj)}</b><br>Modo: ${E.modo==="pais"?"país / gobierno":"organización"} · Fecha: ${hoy()} · Objetivo: nivel ${E.objetivo}</p>
      <h2>Resultado</h2><p>Índice ESIA: <b>${nf(v,0)} / 100</b> (${qs.filter(q=>E.resp[q.id]&&E.resp[q.id].n).length} de ${qs.length} preguntas respondidas).</p>
      <table><tr><th>Pilar</th><th>Nivel actual</th><th>Objetivo</th>${ref?"<th>Perfil público estimado</th>":""}<th>Peso</th></tr>${PIL.map(p=>`<tr><td>${esc(E.modo==="pais"?p.nombre:p.org)}</td><td>${nv[p.id]?nf(nv[p.id],1):"—"}</td><td>${E.objetivo}</td>${ref?`<td>${(ref.niveles||{})[p.id]||"—"}</td>`:""}<td>${nf(p.peso*100)} %</td></tr>`).join("")}</table>
      <h2>Hoja de ruta</h2>${fases.map(([t,xs])=>`<h3>${t}</h3>${xs.length?`<ul>${xs.map(b=>`<li><b>${esc(b.q.id)}</b> (${esc(PID[b.q.pilar]?.nombre||"")}): ${esc(b.q.rec)}${b.sinEv?" <i>Falta evidencia documental.</i>":""}</li>`).join("")}</ul>`:"<p>Sin acciones en este horizonte.</p>"}`).join("")}
      <h3>18-36 meses · liderazgo</h3><p>Llevar los pilares con mayor peso estratégico a nivel 5 y convertir la capacidad propia en ventaja exportable.</p>
      <h2>Detalle de respuestas</h2><table><tr><th>Pregunta</th><th>Nivel</th><th>Evidencia</th></tr>${qs.map(q=>{const r=E.resp[q.id]||{};return `<tr><td><b>${esc(q.id)}</b> ${esc(q.q)}</td><td>${r.n?`${r.n} · ${esc(q.niveles[r.n-1])}`:"—"}</td><td>${esc(r.ev||"")}</td></tr>`;}).join("")}</table>
      <h2>Marcos de referencia</h2><ul>${refs.map(b=>`<li>${esc(b.titulo)} · ${esc(b.emisor)} · <a href="${esc(b.url)}">${esc(b.url)}</a></li>`).join("")}</ul>
      <p class="n">${esc(M.metodo||"")}</p><p class="n">Elaborado con el framework AOF · Radar de la transición. No constituye asesoría legal ni financiera.</p>`;
    let md=`# Evaluación de IA Soberana (ESIA)\n\n**${suj}**  \nModo: ${E.modo==="pais"?"país / gobierno":"organización"} · Fecha: ${hoy()} · Objetivo: nivel ${E.objetivo}\n\n## Resultado\n\nÍndice ESIA: **${nf(v,0)} / 100**\n\n| Pilar | Nivel | Objetivo |\n|---|---|---|\n${PIL.map(p=>`| ${E.modo==="pais"?p.nombre:p.org} | ${nv[p.id]?nf(nv[p.id],1):"—"} | ${E.objetivo} |`).join("\n")}\n\n## Hoja de ruta\n\n${fases.map(([t,xs])=>`### ${t}\n\n${xs.map(b=>`- **${b.q.id}**: ${b.q.rec}${b.sinEv?" _(falta evidencia)_":""}`).join("\n")||"- Sin acciones."}`).join("\n\n")}\n\n## Respuestas\n\n${qs.map(q=>{const r=E.resp[q.id]||{};return `- **${q.id}** ${q.q}\n  - Nivel: ${r.n?r.n+" · "+q.niveles[r.n-1]:"—"}${r.ev?`\n  - Evidencia: ${r.ev}`:""}`;}).join("\n")}\n\n## Marcos de referencia\n\n${refs.map(b=>`- ${b.titulo} · ${b.emisor} · ${b.url}`).join("\n")}\n`;
    return {html,md};}
  function evTodo(){evBar();evForm();svHept();}
  function svMet(){
    const refs=[...new Set(Object.values(M.preguntas||{}).flat().flatMap(q=>q.refs||[]))];
    $("#svmet").innerHTML=`<div class="cs-ficha"><div><h4>Propósito</h4><p class="cs-just">${esc(M.proposito||"")}</p><h4>Escala</h4><table class="cs-tbl"><tr><th>Nivel</th><th>Nombre</th><th>Descripción</th></tr>${(M.escala||[]).map(e=>`<tr><td>${e.n}</td><td>${esc(e.nombre)}</td><td>${esc(e.d)}</td></tr>`).join("")}</table><h4>Cálculo</h4><p class="cs-just">${esc(M.metodo||"")}</p>
      <h4>Pilares</h4><table class="cs-tbl"><tr><th>Pilar</th><th>Peso</th><th>Qué mide</th></tr>${PIL.map(p=>`<tr><td style="color:${pcol(p.id)}">${esc(p.icono||"")} ${esc(p.nombre)}<br><small class="cs-note">org.: ${esc(p.org)}</small></td><td>${nf(p.peso*100)} %</td><td>${esc(p.d)}</td></tr>`).join("")}</table></div>
      <div><h4>Perfiles de país</h4><p class="cs-just">Los niveles de cada país son una estimación basada en los hechos documentados de cada pilar (no son un índice oficial). Sirven como punto de partida y como referencia para comparar la evaluación de un cliente.</p><h4>Marcos y normas usados por el instrumento</h4><div style="display:flex;flex-direction:column;gap:4px">${refs.map(id=>src(id)).join("")}</div></div></div>`;}
  function svTodo(){svPaises();svHero();svHept();svHechos();svWB();}
  window.SOBpais=c=>{if(PAISES[c]){sv.pais=c;if(sv.comp===c)sv.comp="";LS.set("sob_pais",c);}tab("soberania");svTodo();};
  window.PREGsel=id=>{tab("soberania");let E=evActual();const modo=id.startsWith("PA")?"pais":"organizacion";if(!E||E.modo!==modo){E=Object.values(EV).find(e=>e.modo===modo)||nuevoEv(modo);evId=E.id;guardarEv();}evTodo();setTimeout(()=>{const q=$("#q-"+CSS.escape(id));if(q){q.closest("details").open=true;q.scrollIntoView({block:"center"});}},80);};

  /* =============== CASOS POR SECTOR =============== */
  const CASOS=C.casos||[],CID=Object.fromEntries(CASOS.map(c=>[c.id,c]));
  const cs={sec:LS.get("cs_sec",null),q:"",pais:"",tec:"",estado:"",ev:"",open:null};if(cs.sec&&!SEC[cs.sec])cs.sec=null;
  const EST={anunciado:"Anunciado (plan)",implementacion:"En implementación",piloto:"Piloto",produccion:"Producción",escalado:"Escalado",desarrollo:"En desarrollo",retirado:"Retirado"};
  function csHero(){const s=C.stats||{};const nA=CASOS.filter(c=>c.evidencia==="A").length;const secCon=new Set(CASOS.map(c=>c.sector)).size;
    $("#cshero").innerHTML=`<div class="cs-k" style="--c:var(--experiencia)"><span class="l">Casos documentados</span><span class="v">${nf(CASOS.length)}</span><small>cada uno con al menos una fuente enlazada y verificada</small></div>
      <div class="cs-k" style="--c:var(--signal)"><span class="l">Sectores con casos</span><span class="v">${secCon}<small style="display:inline;font-size:1rem"> / 19</small></span><small>${secCon===19?"los 19 sectores WACLIQ tienen casos documentados":"ola 1: salud, telecom, banca, sector público, retail, minería, energía…"}</small></div>
      <div class="cs-k" style="--c:var(--herramientas)"><span class="l">Países</span><span class="v">${new Set(CASOS.map(c=>c.pais)).size}</span><small>${["PER","CHL","COL","MEX","BRA","ESP"].map(p=>`${pn(p)} ${CASOS.filter(c=>c.pais===p).length}`).join(" · ")}</small></div>
      <div class="cs-k" style="--c:var(--ok)"><span class="l">Evidencia oficial (nivel A)</span><span class="v">${CASOS.length?nf(nA/CASOS.length*100):"—"}<small style="display:inline;font-size:1rem"> %</small></span><small>fuente primaria: la propia organización, el Estado o el regulador</small></div>
      <div class="cs-k" style="--c:var(--gobierno)"><span class="l">Registros oficiales</span><span class="v">${nf(s.registros||0)}</span><small>${Object.values(C.registros||{}).map(r=>esc(r.fuente)).join(" · ")}</small></div>`;}
  function csSec(){$("#cssec").innerHTML=SECS.map(s=>{const r=Object.values(s.n_registros||{}).reduce((a,b)=>a+b,0);return `<button class="cs-sc" data-s="${s.id}" aria-pressed="${cs.sec===s.id}" style="--c:${scol(s)}"><span class="id">${s.id} · prioridad ${s.prioridad} · ola ${s.ola}</span><b>${esc(s.nombre)}</b><small>${s.n_casos} casos${r?` · ${nf(r)} registros`:""} · CIIU ${esc(s.ciiu)}</small></button>`;}).join("");
    $("#cssec").querySelectorAll(".cs-sc").forEach(b=>b.onclick=()=>{cs.sec=cs.sec===b.dataset.s?null:b.dataset.s;LS.set("cs_sec",cs.sec);cs.pais=cs.tec=cs.estado=cs.ev="";regPag=40;csTodo();});}
  function aeiSector(s){const A=(((D.radar||{}).contexto||{}).aei||{}).ocupaciones||[];const xs=A.filter(o=>(s.soc||[]).some(p=>o[0].startsWith(p)));if(!xs.length)return null;const m=xs.reduce((a,o)=>a+o[2],0)/xs.length;return {n:xs.length,m,top:[...xs].sort((a,b)=>b[2]-a[2]).slice(0,7)};}
  function csFicha(){
    const s=SEC[cs.sec];const fb=$("#csfb");
    if(!s){$("#csft").textContent="Matriz sector × tecnología";$("#csfs").textContent="elige un sector para ver su ficha completa";fb.innerHTML="";
      const tecs=[...new Set(CASOS.flatMap(c=>c.tec||[]))].sort((a,b)=>CASOS.filter(c=>c.tec.includes(b)).length-CASOS.filter(c=>c.tec.includes(a)).length).slice(0,9);
      $("#csficha").innerHTML=`<div style="overflow-x:auto"><table class="cs-tbl"><tr><th>Sector</th><th>Casos</th>${tecs.map(t=>`<th>${esc(t)}</th>`).join("")}<th>Producción o escalado</th></tr>${SECS.filter(x=>x.n_casos).map(x=>{const cc=CASOS.filter(c=>c.sector===x.id);return `<tr><td><button class="cs-mini" data-sec="${x.id}">${x.id} · ${esc(x.nombre)}</button></td><td>${cc.length}</td>${tecs.map(t=>{const n=cc.filter(c=>c.tec.includes(t)).length;return `<td style="color:${n?"var(--txt)":"var(--faint)"}">${n||"·"}</td>`;}).join("")}<td>${cc.filter(c=>c.estado==="produccion"||c.estado==="escalado").length}</td></tr>`;}).join("")}</table></div>`;return;}
    $("#csft").textContent=`${s.id} · ${s.nombre}`;$("#csfs").textContent=`CIIU Rev.4 ${s.ciiu} · prioridad ${s.prioridad} · ola ${s.ola}`;
    fb.innerHTML=`<button id="csdoc">Exportar ficha (Word)</button><button id="csx">✕ cerrar</button>`;
    const cc=CASOS.filter(c=>c.sector===s.id),ae=aeiSector(s);
    const dist=(f,lab)=>{const m={};cc.forEach(c=>{const k=f(c);if(k)m[k]=(m[k]||0)+1;});const e=Object.entries(m).sort((a,b)=>b[1]-a[1]);return e.length?`<h4>${lab}</h4><div class="cs-chips">${e.map(([k,n])=>`<span class="cs-tag">${esc(k)} · ${n}</span>`).join("")}</div>`:"";};
    $("#csficha").innerHTML=`<div class="cs-ficha"><div><h4>Procesos con mayor potencial de automatización</h4><table class="cs-tbl"><tr><th>Proceso</th><th>Tecnología</th><th>Valor</th><th>Casos</th></tr>${(s.procesos||[]).map(p=>{const k=p.p.toLowerCase().split(/[ ,()/]+/).filter(w=>w.length>5).slice(0,3);const n=cc.filter(c=>k.some(w=>(c.proceso+" "+c.titulo+" "+c.solucion).toLowerCase().includes(w))).length;return `<tr><td>${esc(p.p)}</td><td>${esc(p.t)}</td><td>${esc(p.v)}</td><td>${n||"·"}</td></tr>`;}).join("")}</table>
        <p class="cs-note">Procesos: criterio experto del framework. La columna Casos cuenta los casos documentados que tocan ese proceso.</p>
        <h4>Riesgo según el AI Act</h4><p class="cs-just">${esc(s.riesgo_ai_act||"")}</p>
        <h4>Normas y marcos aplicables</h4><div style="display:flex;flex-direction:column;gap:4px">${s.normas_ok.map(id=>src(id)).join("")}${(s.normas_pend||[]).map(n=>`<span class="cs-note">${esc(n)} · referencia pendiente de enlazar</span>`).join("")}</div></div>
      <div><h4>Reguladores</h4><table class="cs-tbl"><tr><th>Perú</th><td>${esc((s.reguladores_pe||[]).join(" · "))}</td></tr><tr><th>Unión Europea</th><td>${esc((s.reguladores_eu||[]).join(" · "))}</td></tr></table>
        ${dist(c=>pn(c.pais),"Casos por país")}${dist(c=>EST[c.estado]||c.estado,"Estado de los casos")}${dist(c=>c.aal&&("AAL "+c.aal),"Autonomía (escala AAL del AOF)")}
        ${ae?`<h4>Exposición de ocupaciones típicas a la IA</h4><p class="cs-note">Anthropic Economic Index: ${ae.n} ocupaciones del sector, exposición media ${nf(ae.m*100,1)} % de las tareas con uso observado.</p>${ae.top.map(o=>`<div class="cs-bar" style="--c:var(--experiencia);grid-template-columns:minmax(0,1fr) 90px 44px"><span title="${esc(o[0])}">${esc(o[1])}</span><span class="t"><i style="width:${Math.min(100,o[2]*100/0.6).toFixed(0)}%"></i></span><span class="n">${nf(o[2]*100,0)} %</span></div>`).join("")}<p class="cs-note">${src("AEI",{corto:true})}</p>`:""}
        ${Object.keys(s.n_registros||{}).length?`<h4>Registros oficiales relacionados</h4><p class="cs-note">${Object.entries(s.n_registros).map(([k,n])=>`${pn(k)}: ${nf(n)}`).join(" · ")} · ver sección C4</p>`:""}</div></div>`;
    $("#csx").onclick=()=>{cs.sec=null;LS.set("cs_sec",null);csTodo();};
    $("#csdoc").onclick=()=>descargar(`Ficha_${s.id}_${s.nombre.replace(/\W+/g,"_")}_${hoy()}.doc`,wordDoc("Ficha "+s.nombre,fichaHtml(s,cc,ae)),"application/msword");}
  function fichaHtml(s,cc,ae){const fu=id=>{const b=BIB[id];return b?`${esc(b.titulo)} · ${esc(b.emisor)} · <a href="${esc(b.url)}">${esc(b.url)}</a>`:"";};
    return `<h1>${esc(s.id)} · ${esc(s.nombre)}</h1><p>CIIU Rev.4 ${esc(s.ciiu)} · ${hoy()}</p><h2>Procesos con mayor potencial</h2><table><tr><th>Proceso</th><th>Tecnología</th><th>Valor</th></tr>${s.procesos.map(p=>`<tr><td>${esc(p.p)}</td><td>${esc(p.t)}</td><td>${esc(p.v)}</td></tr>`).join("")}</table>
      <h2>Marco regulatorio</h2><p><b>Perú:</b> ${esc(s.reguladores_pe.join(", "))}<br><b>UE:</b> ${esc(s.reguladores_eu.join(", "))}</p><p><b>AI Act:</b> ${esc(s.riesgo_ai_act)}</p><ul>${s.normas_ok.map(id=>`<li>${fu(id)}</li>`).join("")}</ul>
      ${ae?`<h2>Exposición laboral</h2><p>Exposición media de ${ae.n} ocupaciones típicas: ${nf(ae.m*100,1)} % (Anthropic Economic Index).</p>`:""}
      <h2>Casos documentados (${cc.length})</h2>${cc.map(c=>`<h3>${esc(c.titulo)}</h3><p class="n">${esc(c.org)} · ${esc(pn(c.pais))} · ${c.anio||""} · ${esc(EST[c.estado]||c.estado)} · evidencia ${c.evidencia}</p><p><b>Problema:</b> ${esc(c.problema)}<br><b>Solución:</b> ${esc(c.solucion)}</p>${c.resultados.length?`<p><b>Resultados:</b> ${c.resultados.map(r=>`${esc(r.metrica)}: ${esc(r.valor)}`).join("; ")}</p>`:""}${c.riesgos?`<p><b>Riesgos y lecciones:</b> ${esc(c.riesgos)}</p>`:""}<p class="n">Fuentes: ${c.fuentes.map(fu).join("<br>")}</p>`).join("")}
      <p class="n">Elaborado con el framework AOF · Radar de la transición. Verificar las fuentes antes de citar.</p>`;}
  function csFilt(){const base=CASOS.filter(c=>!cs.sec||c.sector===cs.sec);
    const opt=(k,lab,vals,fmt)=>`<select data-f="${k}" aria-label="${lab}"><option value="">${lab}: todos</option>${vals.map(v=>`<option value="${esc(v)}" ${cs[k]===v?"selected":""}>${esc(fmt?fmt(v):v)}</option>`).join("")}</select>`;
    const u=f=>[...new Set(base.flatMap(f))].filter(Boolean).sort();
    $("#csfilt").innerHTML=`<input id="csq" type="search" placeholder="Buscar organización, proceso, tecnología…" value="${esc(cs.q)}" aria-label="Buscar casos">${opt("pais","País",u(c=>[c.pais]),pn)}${opt("tec","Tecnología",u(c=>c.tec||[]))}${opt("estado","Estado",u(c=>[c.estado]),v=>EST[v]||v)}${opt("ev","Evidencia",["A","B","C"],v=>({A:"A · oficial",B:"B · institucional",C:"C · proveedor"})[v])}${cs.sec?`<button data-x="1" aria-pressed="true" style="--c:${scol(SEC[cs.sec])}">${esc(SEC[cs.sec].nombre)} ✕</button>`:""}`;
    $("#csq").oninput=e=>{cs.q=e.target.value;clearTimeout(csFilt.t);csFilt.t=setTimeout(csCasos,150);};
    $("#csfilt").querySelectorAll("select").forEach(s=>s.onchange=()=>{cs[s.dataset.f]=s.value;csCasos();});
    const x=$("#csfilt button[data-x]");if(x)x.onclick=()=>{cs.sec=null;LS.set("cs_sec",null);csTodo();};}
  function csCasos(){const q=cs.q.trim().toLowerCase();
    const xs=CASOS.filter(c=>(!cs.sec||c.sector===cs.sec)&&(!cs.pais||c.pais===cs.pais)&&(!cs.tec||(c.tec||[]).includes(cs.tec))&&(!cs.estado||c.estado===cs.estado)&&(!cs.ev||c.evidencia===cs.ev)&&(!q||[c.titulo,c.org,c.proceso,c.solucion,c.problema,(c.tec||[]).join(" "),pn(c.pais)].join(" ").toLowerCase().includes(q)))
      .sort((a,b)=>(a.pais==="PER"?0:1)-(b.pais==="PER"?0:1)||SEC[a.sector].prioridad-SEC[b.sector].prioridad||(b.anio||0)-(a.anio||0));
    $("#cscn").textContent=`${xs.length} de ${CASOS.length} · Perú primero`;
    $("#cscasos").innerHTML=xs.map(c=>{const s=SEC[c.sector];return `<article class="cs-caso ${cs.open===c.id?"foco":""}" id="caso-${esc(c.id)}" style="--c:${scol(s)}"><span class="cs-note">${esc(c.id)} · ${esc(s.nombre)}</span><h3>${esc(c.titulo)}</h3><span class="o">${esc(c.org)} · ${esc(pn(c.pais))}${c.anio?" · "+c.anio:""}</span><p>${esc(c.solucion)}</p>
      <div class="tags">${(c.tec||[]).map(t=>`<span class="cs-tag">${esc(t)}</span>`).join("")}<span class="cs-tag">${esc(EST[c.estado]||c.estado)}</span>${c.aal?`<span class="cs-tag" title="Nivel de autonomía AAL del AOF">${c.aal}</span>`:""}${nbadge(c.evidencia)}</div>
      <details ${cs.open===c.id?"open":""}><summary>Ficha completa y fuentes</summary><dl><dt>Problema</dt><dd>${esc(c.problema)}</dd><dt>Solución</dt><dd>${esc(c.solucion)}</dd><dt>Proceso</dt><dd>${esc(c.proceso)}</dd><dt>Autonomía</dt><dd>${esc(c.autonomia||"—")}${c.aal?` · <button class="cs-mini" data-go="aof/autonomia">escala AAL ${c.aal}</button>`:""}</dd><dt>Organización</dt><dd>${esc(c.tipo_org==="publica"?"Pública":c.tipo_org==="mixta"?"Mixta":"Privada")}</dd>
      ${c.resultados.length?`<dt>Resultados</dt><dd>${c.resultados.map(r=>`<div><b>${esc(r.valor)}</b> ${esc(r.metrica)}</div>`).join("")}</dd>`:""}${c.riesgos?`<dt>Riesgos y lecciones</dt><dd>${esc(c.riesgos)}</dd>`:""}<dt>Fuentes</dt><dd style="display:flex;flex-direction:column;gap:3px">${c.fuentes.map(id=>src(id)).join("")}</dd></dl></details></article>`;}).join("")||`<p class="cs-empty">${cs.sec&&SEC[cs.sec].ola===2?"Sector de la ola 2: los casos se documentarán en la próxima entrega. Mientras tanto revisa los registros oficiales (C4).":"Sin casos con estos filtros."}</p>`;
    $("#cscasos").querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{const [t,s]=b.dataset.go.split("/");tab(t,s);});}
  /* registros oficiales: se cargan aparte para no pesar en el arranque */
  let REG=null,regPag=40;const rf={pais:"",etapa:"",hi:false,q:""};
  function cargarReg(){if(REG)return Promise.resolve(REG);
    const p=window.__REG__?Promise.resolve(window.__REG__):fetch("registros_publicos.json").then(r=>{if(!r.ok)throw new Error(r.status);return r.json();});
    return p.then(d=>{REG=[];Object.entries(d.fuentes||{}).forEach(([k,f])=>(f.registros||[]).forEach(r=>REG.push(Object.assign({p:k,src:f.url},r))));return REG;});}
  function csReg(){const box=$("#csreg");
    if(!REG){box.innerHTML='<p class="cs-empty">Cargando registros oficiales…</p>';cargarReg().then(csReg).catch(()=>{box.innerHTML=`<p class="cs-empty">No se pudo cargar el detalle de los registros en esta vista. Consulta las fuentes oficiales: ${Object.values(C.registros||{}).map(r=>`<a class="cs-src" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(r.fuente)}</span></a>`).join(" ")}</p>`;});return;}
    $("#csrf").innerHTML=`<input id="rq" type="search" placeholder="Buscar en ${nf(REG.length)} registros (texto original en inglés)…" value="${esc(rf.q)}" aria-label="Buscar registros"><button data-r="pais" data-v="" aria-pressed="${!rf.pais}">Todos</button><button data-r="pais" data-v="USA" aria-pressed="${rf.pais==="USA"}" style="--c:var(--herramientas)">EE. UU.</button><button data-r="pais" data-v="GBR" aria-pressed="${rf.pais==="GBR"}" style="--c:var(--herramientas)">Reino Unido</button><button data-r="etapa" data-v="produccion" aria-pressed="${rf.etapa==="produccion"}">En producción</button><button data-r="etapa" data-v="piloto" aria-pressed="${rf.etapa==="piloto"}">Piloto</button><button data-r="hi" aria-pressed="${rf.hi}" style="--c:var(--warn)">Alto impacto</button>${cs.sec?`<span class="cs-note">sector: ${esc(SEC[cs.sec].nombre)}</span>`:""}`;
    $("#rq").oninput=e=>{rf.q=e.target.value;regPag=40;clearTimeout(csReg.t);csReg.t=setTimeout(()=>{csRegLista();},180);};
    $("#csrf").querySelectorAll("button[data-r]").forEach(b=>b.onclick=()=>{const k=b.dataset.r;if(k==="hi")rf.hi=!rf.hi;else rf[k]=rf[k]===b.dataset.v?"":b.dataset.v;regPag=40;csReg();});
    csRegLista();}
  function csRegLista(){const q=rf.q.trim().toLowerCase();
    const xs=REG.filter(r=>(!cs.sec||r.s===cs.sec)&&(!rf.pais||r.p===rf.pais)&&(!rf.etapa||r.e===rf.etapa)&&(!rf.hi||r.hi)&&(!q||(r.n+" "+r.o+" "+(r.b||"")+" "+r.d+" "+(r.v||"")).toLowerCase().includes(q)));
    $("#csrs").textContent=`${nf(xs.length)} registros${cs.sec?" del sector":""} · inventarios que publican los propios gobiernos`;
    $("#csreg").innerHTML=`<div class="cs-reg">${xs.slice(0,regPag).map(r=>`<div class="cs-rg"><div class="h"><b>${esc(r.n)}</b><small>${esc(r.o)}${r.b?" · "+esc(r.b):""} · ${r.p==="USA"?"EE. UU.":"Reino Unido"} · ${esc(EST[r.e]||r.e)}${r.f?" · "+esc(r.f):""}${r.v?" · proveedor: "+esc(r.v):""}</small>${r.hi?'<span class="vb" style="--c:var(--warn)">alto impacto</span>':""}<span class="cs-tag">${esc(r.s)} · ${esc(SEC[r.s]?.nombre||"")}</span>${okUrl(r.u)?`<a class="cs-src" href="${esc(r.u)}" target="_blank" rel="noopener noreferrer"><span>ficha oficial</span></a>`:okUrl(r.src)?`<a class="cs-src" href="${esc(r.src)}" target="_blank" rel="noopener noreferrer"><span>inventario oficial</span></a>`:""}</div><p>${esc(r.d)}</p></div>`).join("")}</div>${xs.length>regPag?`<button class="cs-mini cs-more" id="rmore">Ver ${Math.min(40,xs.length-regPag)} más de ${nf(xs.length-regPag)}</button>`:""}`;
    const m=$("#rmore");if(m)m.onclick=()=>{regPag+=40;csRegLista();};}
  function csTodo(){csSec();csFicha();csFilt();csCasos();csReg();}
  window.SECsel=id=>{if(SEC[id]){cs.sec=id;LS.set("cs_sec",id);}tab("casos");csTodo();setTimeout(()=>$("#sec-ficha").scrollIntoView({block:"start"}),80);};
  window.CASOsel=id=>{const c=CID[id];if(!c)return;cs.sec=c.sector;cs.open=id;cs.q=cs.pais=cs.tec=cs.estado=cs.ev="";tab("casos");csTodo();setTimeout(()=>{const e=$("#caso-"+CSS.escape(id));if(e)e.scrollIntoView({block:"center"});},90);};

  /* =============== BIBLIOTECA =============== */
  const L=C.biblioteca;const bb={q:"",origen:"",ambito:"",tipo:"",nivel:"",pilar:"",sector:"",estado:"",foco:null,pag:60};
  const ORI=[...new Set(L.map(b=>b.origen))];
  function bbHero(){const n=k=>L.filter(b=>(b.ver||{}).estado===k).length,arch=L.filter(b=>okUrl((b.ver||{}).archivo)).length;
    $("#bbhero").innerHTML=`<div class="cs-k" style="--c:var(--herramientas)"><span class="l">Fuentes</span><span class="v">${nf(L.length)}</span><small>${L.filter(b=>b.origen==="curada").length} curadas (normas, marcos, casos, países) · ${ORI.filter(o=>o!=="curada").map(o=>`${esc(o)} ${L.filter(b=>b.origen===o).length}`).join(" · ")}</small></div>
      <div class="cs-k" style="--c:var(--ok)"><span class="l">Verificadas vivas</span><span class="v">${nf(n("ok"))}</span><small>${nf(n("ok")/Math.max(1,L.length)*100)} % respondió en la última verificación</small></div>
      <div class="cs-k" style="--c:var(--warn)"><span class="l">Protegidas</span><span class="v">${nf(n("bloqueado"))}</span><small>existen pero bloquean robots (ISO, TM Forum…): se ofrece copia archivada</small></div>
      <div class="cs-k" style="--c:${RED}"><span class="l">Caídas o sin respuesta</span><span class="v">${nf(n("caido")+n("sin_respuesta"))}</span><small>se reintentan en cada actualización</small></div>
      <div class="cs-k" style="--c:var(--gobierno)"><span class="l">Con copia archivada</span><span class="v">${nf(arch)}</span><small>Wayback Machine de archive.org: la evidencia sobrevive aunque la página cambie</small></div>`;}
  function bbFilt(){const u=f=>[...new Set(L.map(f))].filter(Boolean).sort();
    const opt=(k,lab,vals,fmt)=>`<select data-f="${k}" aria-label="${lab}"><option value="">${lab}: todos</option>${vals.map(v=>`<option value="${esc(v)}" ${bb[k]===v?"selected":""}>${esc(fmt?fmt(v):v)}</option>`).join("")}</select>`;
    $("#bbfilt").innerHTML=`<input id="bbq" type="search" placeholder="Buscar título, emisor, norma…" value="${esc(bb.q)}" aria-label="Buscar en la biblioteca">${opt("origen","Origen",ORI)}${opt("ambito","Ámbito",u(b=>b.ambito),pn)}${opt("tipo","Tipo",u(b=>b.tipo))}${opt("nivel","Nivel",["A","B","C"])}${opt("pilar","Pilar",PIL.map(p=>p.id),v=>PID[v]?.nombre||v)}${opt("sector","Sector",SECS.map(s=>s.id),v=>v+" · "+(SEC[v]?.nombre||""))}${opt("estado","Verificación",["ok","bloqueado","sin_respuesta","caido"],v=>VER[v][0])}${bb.foco?`<button data-x="1" aria-pressed="true" style="--c:var(--signal)">una fuente ✕</button>`:""}`;
    $("#bbq").oninput=e=>{bb.q=e.target.value;bb.pag=60;clearTimeout(bbFilt.t);bbFilt.t=setTimeout(bbList,150);};
    $("#bbfilt").querySelectorAll("select").forEach(s=>s.onchange=()=>{bb[s.dataset.f]=s.value;bb.pag=60;bbList();});
    const x=$("#bbfilt button[data-x]");if(x)x.onclick=()=>{bb.foco=null;bbFilt();bbList();};}
  const bbSel=()=>{const q=bb.q.trim().toLowerCase();return L.filter(b=>(!bb.foco||b.id===bb.foco)&&(!bb.origen||b.origen===bb.origen)&&(!bb.ambito||b.ambito===bb.ambito)&&(!bb.tipo||b.tipo===bb.tipo)&&(!bb.nivel||b.nivel===bb.nivel)&&(!bb.pilar||b.pilar&&b.pilares.includes(bb.pilar))&&(!bb.sector||b.sectores.includes(bb.sector))&&(!bb.estado||(b.ver||{}).estado===bb.estado)&&(!q||[b.titulo,b.emisor,b.resumen,b.url,b.id].join(" ").toLowerCase().includes(q)));};
  const USO={caso:["caso","data-caso"],pais:["país","data-pais"],sector:["sector","data-sec"],pregunta:["pregunta ESIA","data-preg"]};
  function usoChip(u){if(USO[u.t]){const lab=u.t==="pais"?pn(u.id):u.t==="sector"?(SEC[u.id]?.nombre||u.id):u.id;return `<button class="cs-mini" ${USO[u.t][1]}="${esc(u.id)}">${USO[u.t][0]} · ${esc(lab)}</button>`;}
    return `<button class="cs-mini" data-uso="${esc(u.t+"|"+u.id)}">${esc({arcs:"ARCS",aof:"AOF",indicador:"indicador",ai2027:"AI 2027"}[u.t]||u.t)} · ${esc(u.id)}</button>`;}
  function bbList(){const xs=bbSel();$("#bbn").textContent=`${nf(xs.length)} de ${nf(L.length)}`;
    $("#bblist").innerHTML=`<div class="cs-bib">${xs.slice(0,bb.pag).map(b=>{const v=b.ver||{};return `<div class="cs-bi ${bb.foco===b.id?"foco":""}"><div>${okUrl(b.url)?`<a class="t" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">${esc(b.titulo)}</a>`:`<span class="t">${esc(b.titulo)}</span>`}<div class="m">${nbadge(b.nivel)}<span>${esc(b.emisor)}</span>${b.ambito?`<span>· ${esc(pn(b.ambito))}</span>`:""}${b.fecha?`<span>· ${esc(b.fecha)}</span>`:""}<span>· ${esc(b.tipo)}</span><span>· ${esc(b.origen)}</span><span class="cs-note">${esc(b.id)}</span></div></div>
      <div class="st">${vbadge(b)}${v.fecha?`<span class="cs-note">verificada ${esc(v.fecha.slice(0,10))}</span>`:""}${okUrl(v.archivo)?`<a class="cs-mini" href="${esc(v.archivo)}" target="_blank" rel="noopener noreferrer">copia ${esc((v.archivo_fecha||"").replace(/(\d{4})(\d{2})(\d{2})/,"$1-$2-$3"))}</a>`:""}</div>
      ${b.resumen?`<div class="r">${esc(b.resumen)}</div>`:""}${b.usos.length?`<div class="u"><span class="cs-note">usada en:</span>${b.usos.slice(0,12).map(usoChip).join("")}${b.usos.length>12?`<span class="cs-note">+${b.usos.length-12}</span>`:""}</div>`:""}</div>`;}).join("")}</div>${xs.length>bb.pag?`<button class="cs-mini cs-more" id="bbmore">Ver ${Math.min(60,xs.length-bb.pag)} más</button>`:""}`;
    const m=$("#bbmore");if(m)m.onclick=()=>{bb.pag+=60;bbList();};}
  $("#bbcsv").onclick=()=>{const q=s=>`"${String(s??"").replace(/"/g,'""')}"`;const xs=bbSel();
    descargar(`biblioteca_fuentes_${hoy()}.csv`,"﻿"+["id,titulo,emisor,ambito,tipo,nivel,fecha,url,estado,verificada,copia_archivada,usos"].concat(xs.map(b=>[b.id,b.titulo,b.emisor,b.ambito,b.tipo,b.nivel,b.fecha,b.url,(b.ver||{}).estado,((b.ver||{}).fecha||"").slice(0,10),(b.ver||{}).archivo,b.usos.map(u=>u.t+":"+u.id).join(" ")].map(q).join(","))).join("\n"),"text/csv");};
  window.BIBsel=id=>{if(BIB[id]){bb.foco=id;Object.assign(bb,{q:"",origen:"",ambito:"",tipo:"",nivel:"",pilar:"",sector:"",estado:""});}tab("biblioteca");bbFilt();bbList();};

  svTodo();evTodo();svMet();csHero();csTodo();bbHero();bbFilt();bbList();
}
