/* ================= RADAR DE LA TRANSICIÓN (IA · economía · civilización) ================= */
function radar(D){
  const R=D.radar;
  if(!R){document.querySelectorAll('[data-pane="radar"] .pb,#rhero').forEach(e=>e.innerHTML='<p class="rd-note">Sin datos del radar todavía: ejecuta actualizar.py.</p>');return;}
  const I=R.indicadores,byId=Object.fromEntries(I.map(i=>[i.id,i])),SEC=Object.keys(R.sectores);
  const CAPS=["IA","Economía","Civilización"],CAPCOL={"IA":css("--herramientas"),"Economía":css("--infra"),"Civilización":css("--experiencia")};
  const nf=(v,d)=>{if(v==null||isNaN(v))return"—";const a=Math.abs(v);if(a>=1e12)return(v/1e12).toFixed(1).replace(".",",")+" billones";if(a>=1e9)return(v/1e9).toFixed(1).replace(".",",")+" mil M";if(a>=1e6)return(v/1e6).toFixed(1).replace(".",",")+" M";if(a>=1e4)return Math.round(v).toLocaleString("es-ES");return v.toFixed(d??(a<10?2:1)).replace(".",",");};
  const sci=v=>v>=1e15?v.toExponential(2).replace(".",",").replace("e+"," × 10^"):nf(v);
  const scol=s=>s==null?css("--faint"):s>=70?"#4ee0a0":s>=55?"#9be7c4":s>=45?"#8a97a8":s>=30?"#ffb98a":"#ff7a45";
  const anillo=s=>s==null?"Sin dato reciente":s>=70?"Acelera fuerte":s>=55?"Acelera":s>=45?"Ritmo normal":s>=30?"Frena":"Frena fuerte";
  const crecTxt=i=>i.crec==null?"—":i.transf==="log"?`${i.crec>=0?"+":""}${nf(i.crec,1)} % en 12 meses`:`${i.crec>=0?"+":""}${nf(i.crec)} ${i.transf==="logit"?"puntos":""} en 12 meses`;
  const st={sel:null,capas:new Set(CAPS),soloIdx:false,sector:null,pesos:{...R.pesos}};
  try{const w=JSON.parse(localStorage.getItem("radar_pesos")||"null");if(w&&CAPS.every(k=>typeof w[k]==="number"))st.pesos=w;}catch(e){}
  const md=txt=>{const inl=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/(^|\s)_(.+?)_(?=\s|$)/g,"$1<em>$2</em>");
    let h="",ul=false;for(const l of txt.split("\n")){if(l.startsWith("- ")){if(!ul){h+="<ul>";ul=true;}h+=`<li>${inl(l.slice(2))}</li>`;continue;}if(ul){h+="</ul>";ul=false;}
      if(l.startsWith("# "))h+=`<h3>${inl(l.slice(2))}</h3>`;else if(l.startsWith("## "))h+=`<h4>${inl(l.slice(3))}</h4>`;else if(l.trim())h+=`<p>${inl(l)}</p>`;}return h+(ul?"</ul>":"");};
  const seccion=(txt,tit)=>{const m=txt.split("\n## ");const s=m.find(x=>x.startsWith(tit));return s?s.split("\n").slice(1).filter(l=>l.startsWith("- ")).join("\n"):"";};
  const spark=(serie,{w=400,h=140,log=false,col=css("--signal"),pad=4,ejes=false}={})=>{const pts=serie.filter(p=>p[1]!=null&&(!log||p[1]>0));if(pts.length<2)return"";
    const xs=pts.map(p=>Date.parse(p[0])),ys=pts.map(p=>log?Math.log10(p[1]):p[1]);const x0=Math.min(...xs),x1=Math.max(...xs);let y0=Math.min(...ys),y1=Math.max(...ys);if(y1-y0<1e-9){y0-=1;y1+=1;}
    const L=ejes?34:pad,B=ejes?16:pad,X=t=>L+(t-x0)/(x1-x0||1)*(w-L-pad),Y=v=>h-B-(v-y0)/(y1-y0)*(h-B-pad);
    const d=pts.map((p,k)=>`${k?"L":"M"}${X(xs[k]).toFixed(1)},${Y(ys[k]).toFixed(1)}`).join("");
    const lab=v=>log?sci(Math.pow(10,v)):nf(v);
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="serie">${ejes?`<line x1="${L}" x2="${w}" y1="${h-B}" y2="${h-B}" stroke="${css("--line2")}"/><text x="2" y="${pad+8}" fill="${css("--dim")}" font-size="9">${esc(lab(y1))}</text><text x="2" y="${h-B}" fill="${css("--dim")}" font-size="9">${esc(lab(y0))}</text><text x="${L}" y="${h-3}" fill="${css("--dim")}" font-size="9">${pts[0][0].slice(0,4)}</text><text x="${w-28}" y="${h-3}" fill="${css("--dim")}" font-size="9">${pts.at(-1)[0].slice(0,4)}</text>`:""}<path d="${d}" fill="none" stroke="${col}" stroke-width="1.8" vector-effect="non-scaling-stroke"/><circle cx="${X(xs.at(-1))}" cy="${Y(ys.at(-1))}" r="3" fill="${col}"/></svg>`;};

  /* ---- héroe: ITA, capas con pesos ajustables, tres números y una alerta ---- */
  function itaCalc(){let n=0,d=0;for(const k of CAPS){const c=R.capas[k];if(c&&c.score!=null){n+=st.pesos[k]*c.score;d+=st.pesos[k];}}return d?n/d:null;}
  function hero(){const v=itaCalc(),a=R.ita.antes,h12=R.ita.hace12m,inf=R.informe?.markdown||"";const custom=CAPS.some(k=>Math.abs(st.pesos[k]-R.pesos[k])>1e-6);
    const hist=R.historia.map(x=>[x[0],x[1]]);
    $("#rhero").innerHTML=`<div class="rd-ita" style="--c:${scol(v)}"><span class="l">Índice de Transición Agéntica${custom?" · pesos tuyos":""}</span><span class="v" style="color:${scol(v)}">${nf(v,1)}</span><span class="e" style="color:${scol(v)}">${anillo(v)}</span>
      <span class="d">hace 3 meses ${nf(a,1)} · hace 12 meses ${nf(h12,1)}</span><span class="d">50 = ritmo histórico normal de cada indicador</span>${spark(hist,{h:46,col:scol(v)})}</div>
      <div class="rd-caps">${CAPS.map(k=>{const c=R.capas[k]||{};return `<div class="rd-cap" style="--c:${CAPCOL[k]}"><b>${k}</b><span class="v" style="color:${scol(c.score)}">${nf(c.score,1)}</span><small>${anillo(c.score)} · antes ${nf(c.antes,1)}</small>
        <label><small>peso ${Math.round(st.pesos[k]*100)} %</small><input type="range" min="0" max="100" value="${Math.round(st.pesos[k]*100)}" data-k="${k}" aria-label="Peso de ${k}"></label></div>`;}).join("")}
        <div class="rd-pesos">Los pesos son un juicio, no un dato: muévelos y el índice se recalcula. ${custom?'<button id="rreset">Restablecer 40/35/25</button>':""}</div></div>
      <div class="rd-brief"><h4>Tres números</h4>${md(seccion(inf,"Tres números"))}<h4>Una alerta</h4><div class="al">${md(seccion(inf,"Una alerta"))}</div></div>`;
    $("#rhero").querySelectorAll("input[type=range]").forEach(r=>r.oninput=()=>{st.pesos[r.dataset.k]=r.value/100;try{localStorage.setItem("radar_pesos",JSON.stringify(st.pesos));}catch(e){}hero();const n=$(`#rhero input[data-k="${r.dataset.k}"]`);n&&n.focus();});
    const b=$("#rreset");if(b)b.onclick=()=>{st.pesos={...R.pesos};try{localStorage.removeItem("radar_pesos");}catch(e){}hero();};
    $("#rsub").textContent=`ITA ${nf(v,1)} · ${I.length} indicadores · datos ${rel(R.series_generadas||R.generado)}`;}

  /* ---- radar polar ---- */
  const cv=$("#rpolar"),box=$("#rpolarbox"),tip=$("#rtip");let blips=[],anim=RM?1:0,geo=null;
  function chips(){$("#rchips").innerHTML=CAPS.map(k=>`<button data-c="${k}" aria-pressed="${st.capas.has(k)}" style="--c:${CAPCOL[k]}">${k}</button>`).join("")+`<button data-x="idx" aria-pressed="${st.soloIdx}">Solo los que entran al índice</button>`+(st.sector?`<button data-x="sec" aria-pressed="true">Sector: ${esc(R.sectores[st.sector].nombre)} ✕</button>`:"");
    $("#rchips").querySelectorAll("button").forEach(b=>b.onclick=()=>{if(b.dataset.c){st.capas.has(b.dataset.c)?st.capas.delete(b.dataset.c):st.capas.add(b.dataset.c);}else if(b.dataset.x==="idx")st.soloIdx=!st.soloIdx;else st.sector=null;chips();dibujar();sectores();});}
  const rad=s=>(100-Math.max(0,Math.min(100,s)))/100;
  function dibujar(){const W=box.clientWidth||600,H=Math.max(360,Math.min(W,640)),dpr=devicePixelRatio||1;cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+"px";
    const c=cv.getContext("2d");c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
    const cx=W/2,cy=H/2,Rm=Math.min(W,H)/2-(W<520?30:54);geo={cx,cy,Rm};const n=SEC.length,span=2*Math.PI/n,a0=-Math.PI/2-span/2;
    c.font="10px "+css("--f-mono");
    SEC.forEach((k,j)=>{const s=R.sectores[k],a=a0+j*span;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,Rm,a,a+span);c.closePath();
      c.fillStyle=st.sector===k?"rgba(255,211,77,.10)":(j%2?"rgba(255,255,255,.018)":"rgba(255,255,255,.035)");c.fill();
      c.strokeStyle=css("--line");c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Rm*Math.cos(a),cy+Rm*Math.sin(a));c.stroke();
      const am=a+span/2,lr=Rm+(W<520?14:24),tx=cx+lr*Math.cos(am),ty=cy+lr*Math.sin(am);c.textAlign=Math.abs(Math.cos(am))<.25?"center":Math.cos(am)>0?"left":"right";
      c.fillStyle=css("--txt");c.font="600 "+(W<520?9:11)+"px "+css("--f-disp");const nom=W<520?s.nombre.split(" ")[0]:s.nombre;c.fillText(nom,tx,ty-2);
      c.fillStyle=scol(s.score);c.font="700 "+(W<520?10:12)+"px "+css("--f-disp");c.fillText(s.score==null?"—":nf(s.score,0),tx,ty+11);});
    [[70,"acelera fuerte"],[55,"acelera"],[45,"ritmo normal"],[30,"frena"]].forEach(([s,l])=>{c.beginPath();c.arc(cx,cy,Rm*rad(s),0,2*Math.PI);c.setLineDash(s===55||s===45?[3,3]:[]);c.strokeStyle=s===55||s===45?"rgba(255,255,255,.22)":css("--line2");c.stroke();c.setLineDash([]);
      c.fillStyle=css("--faint");c.font="9px "+css("--f-mono");c.textAlign="left";c.fillText(l,cx+4,cy-Rm*rad(s)+11);});
    c.beginPath();c.arc(cx,cy,Rm*rad(55),0,2*Math.PI);c.arc(cx,cy,Rm*rad(45),0,2*Math.PI,true);c.fillStyle="rgba(138,151,168,.06)";c.fill();
    c.beginPath();c.arc(cx,cy,Rm,0,2*Math.PI);c.strokeStyle=css("--line2");c.stroke();
    blips=[];const k=1-Math.pow(1-anim,3);
    SEC.forEach((sk,j)=>{const xs=I.filter(i=>i.sector===sk);xs.forEach((i,q)=>{if(i.score==null)return;const a=a0+j*span+span*(q+1)/(xs.length+1);
      const vis=st.capas.has(i.capa)&&(!st.soloIdx||i.sentido)&&(!st.sector||st.sector===sk);
      const s0=i.antes??i.score,s=s0+(i.score-s0)*k,r=Rm*rad(s),x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);
      if(vis&&i.antes!=null){const ra=Rm*rad(i.antes),xa=cx+ra*Math.cos(a),ya=cy+ra*Math.sin(a);c.strokeStyle="rgba(255,255,255,.25)";c.beginPath();c.moveTo(xa,ya);c.lineTo(x,y);c.stroke();c.fillStyle="rgba(255,255,255,.28)";c.beginPath();c.arc(xa,ya,2,0,2*Math.PI);c.fill();}
      c.globalAlpha=vis?1:.12;c.beginPath();c.arc(x,y,i.id===st.sel?8:5.5,0,2*Math.PI);
      if(i.sentido){c.fillStyle=CAPCOL[i.capa];c.fill();}else{c.lineWidth=2;c.strokeStyle=CAPCOL[i.capa];c.stroke();c.lineWidth=1;}
      if(i.id===st.sel){c.strokeStyle=css("--signal");c.lineWidth=2;c.beginPath();c.arc(x,y,11,0,2*Math.PI);c.stroke();c.lineWidth=1;}
      c.globalAlpha=1;if(vis)blips.push({i,x,y});});});
    if(anim<1){anim=Math.min(1,anim+.025);requestAnimationFrame(dibujar);}
    const sin=I.filter(i=>i.score==null).length;
    $("#rleg").innerHTML=CAPS.map(k=>`<span><i style="background:${CAPCOL[k]}"></i>${k}</span>`).join("")+`<span><i style="border:2px solid var(--dim);width:6px;height:6px"></i>contexto (no entra al índice)</span><span>— estela: hace 3 meses</span>${sin?`<span>${sin} sin dato reciente (ver Metodología)</span>`:""}`;}
  const hit=e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let m=null,dm=14;for(const p of blips){const d=Math.hypot(p.x-x,p.y-y);if(d<dm){dm=d;m=p;}}return {m,x,y};};
  cv.addEventListener("mousemove",e=>{const {m,x,y}=hit(e);if(!m){tip.hidden=true;return;}const i=m.i;tip.hidden=false;
    tip.innerHTML=`<b>${esc(i.nombre)}</b>ritmo ${nf(i.score,0)} · ${anillo(i.score)}<br>${esc(crecTxt(i))}<br><span style="color:var(--dim)">${esc(i.fuente)}</span>`;
    tip.style.left=Math.min(x+12,box.clientWidth-270)+"px";tip.style.top=(y+12)+"px";});
  cv.addEventListener("mouseleave",()=>tip.hidden=true);
  cv.addEventListener("click",e=>{const {m}=hit(e);if(m)sel(m.i.id);});
  function sel(id,scroll){st.sel=id;dibujar();detalle();if(scroll)$("#rdet").scrollIntoView({behavior:RM?"auto":"smooth",block:"nearest"});}
  window.RADARsel=id=>{tab("radar");setTimeout(()=>sel(id,true),60);};

  /* ---- detalle ---- */
  function detalle(){const i=byId[st.sel]||I.filter(x=>x.sentido&&x.score!=null).sort((a,b)=>Math.abs(b.score-50)-Math.abs(a.score-50))[0];if(!i)return;
    const s=R.sectores[i.sector],log=i.transf==="log"&&i.serie.length&&i.serie.at(-1)[1]/Math.max(1e-30,Math.min(...i.serie.map(p=>p[1]).filter(v=>v>0)))>50;
    $("#rdet").innerHTML=`<span class="rd-pill" style="--c:${CAPCOL[i.capa]}">${esc(i.capa)} · ${esc(s.nombre)}</span>${st.sel?"":' <span class="rd-note">(el que más se aparta de su ritmo normal)</span>'}
      <h3>${esc(i.nombre)}</h3><div class="big">${i.unidad==="FLOP"||i.unidad.startsWith("FLOP")?sci(i.ultimo[1]):nf(i.ultimo[1])} <small style="font-size:.7rem;color:var(--dim)">${esc(i.unidad)} · ${esc(i.ultimo[0])}</small></div>
      <p>${esc(crecTxt(i))}${i.desactualizado?' · <b style="color:var(--warn)">dato desactualizado</b>':""}</p>
      <p>Ritmo <b style="color:${scol(i.score)}">${nf(i.score,0)} · ${anillo(i.score)}</b>${i.antes!=null?` (hace 3 meses ${nf(i.antes,0)})`:""}${i.corta?" · historia corta, se toma como normal":""}</p>
      ${spark(i.serie,{log,ejes:true,col:CAPCOL[i.capa]})}${log?'<p class="rd-note">Escala logarítmica.</p>':""}
      <p>${esc(i.nota||"")}</p>
      <p>${i.sentido===1?"Entra al índice: si sube, la transición acelera.":i.sentido===-1?"Entra al índice al revés: si baja, la transición acelera.":"Contexto: se muestra pero no entra al índice."}</p>
      <p>Fuente: <a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.fuente)}</a> · ${esc(i.freq)} · ${esc(i.tipo)}</p>
      <p class="rd-note">Qué hacer si este sector acelera: ${esc(s.accion)}</p>`;}

  /* ---- historia del índice ---- */
  function historia(){const H=R.historia.filter(h=>h[1]!=null),w=640,h=260,L=30,B=20,T=8;if(H.length<2)return;
    const x0=Date.parse(H[0][0]),x1=Date.parse(H.at(-1)[0]),vals=H.flatMap(x=>[x[1],x[2],x[3],x[4]]).filter(v=>v!=null);const y0=Math.max(0,Math.floor(Math.min(20,...vals)/10)*10),y1=Math.min(100,Math.ceil(Math.max(80,...vals)/10)*10);
    const X=t=>L+(Date.parse(t)-x0)/(x1-x0)*(w-L-8),Y=v=>h-B-(v-y0)/(y1-y0)*(h-B-T);
    const line=(k,col,wd)=>{const p=H.filter(x=>x[k]!=null).map((x,j)=>`${j?"L":"M"}${X(x[0]).toFixed(1)},${Y(x[k]).toFixed(1)}`).join("");return `<path d="${p}" fill="none" stroke="${col}" stroke-width="${wd}" vector-effect="non-scaling-stroke"/>`;};
    let g=`<rect x="${L}" y="${Y(55)}" width="${w-L-8}" height="${Y(45)-Y(55)}" fill="rgba(138,151,168,.08)"/><line x1="${L}" x2="${w-8}" y1="${Y(50)}" y2="${Y(50)}" stroke="${css("--faint")}" stroke-dasharray="3 3"/>`;
    for(let v=y0;v<=y1;v+=10)g+=`<text x="2" y="${Y(v)+3}" fill="${css("--faint")}" font-size="9">${v}</text>`;
    const anios=[...new Set(H.map(x=>x[0].slice(0,4)))];anios.forEach(a=>{const t=a+"-01-01";if(Date.parse(t)>=x0)g+=`<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${h-B}" stroke="${css("--line")}"/><text x="${X(t)+2}" y="${h-6}" fill="${css("--faint")}" font-size="9">${a}</text>`;});
    g+=line(2,CAPCOL.IA,1.2)+line(3,CAPCOL["Economía"],1.2)+line(4,CAPCOL["Civilización"],1.2)+line(1,css("--signal"),2.6);
    $("#rhist").innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Historia del ITA">${g}<line id="rhl" x1="0" x2="0" y1="${T}" y2="${h-B}" stroke="${css("--txt")}" opacity="0"/></svg>
      <div class="lg"><span><i style="background:var(--signal)"></i>ITA</span>${CAPS.map(k=>`<span><i style="background:${CAPCOL[k]}"></i>${k}</span>`).join("")}<span>franja gris: ritmo normal (45–55)</span><span id="rhv"></span></div>`;
    const sv=$("#rhist svg");sv.addEventListener("mousemove",e=>{const b=sv.getBoundingClientRect(),px=(e.clientX-b.left)/b.width*w;let m=H[0];for(const x of H)if(Math.abs(X(x[0])-px)<Math.abs(X(m[0])-px))m=x;
      const l=$("#rhl");l.setAttribute("x1",X(m[0]));l.setAttribute("x2",X(m[0]));l.setAttribute("opacity",.4);$("#rhv").innerHTML=`<b style="color:var(--txt)">${m[0]}</b> · ITA ${nf(m[1],1)} · IA ${nf(m[2],1)} · Economía ${nf(m[3],1)} · Civilización ${nf(m[4],1)}`;});}

  /* ---- sectores ---- */
  function sectores(){const xs=SEC.map(k=>[k,R.sectores[k]]).sort((a,b)=>(b[1].score??-1)-(a[1].score??-1));
    $("#rsec").innerHTML=xs.map(([k,s])=>`<button class="rd-srow" data-s="${k}" aria-pressed="${st.sector===k}"><span>${esc(s.nombre)}<small>${esc(s.capa)} · ${I.filter(i=>i.sector===k&&i.sentido&&i.score!=null).length} indicadores en el índice</small></span>
      <span class="rd-bar"><s></s><i style="width:${s.score??0}%;background:${scol(s.score)}"></i>${s.antes!=null?`<u style="left:${s.antes}%"></u>`:""}</span><span class="n" style="color:${scol(s.score)}">${nf(s.score,0)}</span></button>`).join("");
    $("#rsec").querySelectorAll("button").forEach(b=>b.onclick=()=>{st.sector=st.sector===b.dataset.s?null:b.dataset.s;chips();dibujar();sectores();});
    const s=st.sector&&R.sectores[st.sector];const c=R.contexto||{},dc=c.centros;
    $("#racc").innerHTML=s?`<b>${esc(s.nombre)} · ${anillo(s.score)}.</b> ${esc(s.accion)}`:(dc?`Centros de datos de frontera seguidos por Epoch: <b>${dc.n}</b>, <b>${nf(dc.mw)} MW</b>, <b>${nf(dc.capex*1e9)} USD</b> de inversión y <b>${nf(dc.h100e)}</b> H100 equivalentes. El mayor: ${esc(dc.top?.[0]?.nombre||"")} (${nf(dc.top?.[0]?.mw)} MW).`:"Toca un sector para ver qué hacer en el framework.");}

  /* ---- cadenas ---- */
  function cadenas(){$("#rcad").innerHTML=(R.cadenas||[]).map(ca=>`<div class="rd-cad"><div><h4>${esc(ca.nombre)}</h4><p>${esc(ca.texto)}</p></div><div class="rd-chain">${ca.nodos.map((id,j)=>{const i=byId[id];return `${j?'<span class="rd-arr">→</span>':""}<button class="rd-node" data-id="${id}" style="--c:${scol(i.score)}"><b>${esc(i.nombre)}</b><span class="s">${nf(i.score,0)}</span><small>${esc(anillo(i.score))}</small><small>${esc(crecTxt(i))}</small></button>`;}).join("")}</div></div>`).join("");
    $("#rcad").querySelectorAll(".rd-node").forEach(b=>b.onclick=()=>sel(b.dataset.id,true));}

  /* ---- informe ---- */
  function informe(){const f=R.informe;if(!f)return;$("#rinf").innerHTML=md(f.markdown);$("#rinfsub").textContent=`semana ${f.semana} · se regenera con cada actualización`;
    $("#rcopy").onclick=()=>{navigator.clipboard?.writeText(f.markdown).then(()=>{$("#rcopy").textContent="Copiado";setTimeout(()=>$("#rcopy").textContent="Copiar",1500);},()=>{$("#rcopy").textContent="No se pudo";});};
    $("#rdl").onclick=async()=>{const nombre=`informe-radar-${f.semana}.md`;
      try{const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;if(dl){await dl.save({filename:nombre,data:f.markdown});return;}}catch(e){if(window.claude)return;}
      const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([f.markdown],{type:"text/markdown"}));a.download=`informe-radar-${f.semana}.md`;document.body.appendChild(a);a.click();a.remove();};}

  /* ---- mi exposición ---- */
  const GRP={"11":"Dirección","13":"Negocios y finanzas","15":"Informática y matemáticas","17":"Arquitectura e ingeniería","19":"Ciencias","21":"Servicios sociales","23":"Legal","25":"Educación","27":"Arte, diseño y medios","29":"Salud (profesionales)","31":"Salud (apoyo)","33":"Seguridad pública","35":"Alimentación","37":"Limpieza y mantenimiento","39":"Cuidado personal","41":"Ventas","43":"Oficina y administración","45":"Agricultura y pesca","47":"Construcción","49":"Instalación y reparación","51":"Producción","53":"Transporte"};
  function exposicion(){const A=R.contexto?.aei;if(!A){$("#rocc").innerHTML='<p class="rd-note">Sin datos del Anthropic Economic Index.</p>';return;}
    const O=A.ocupaciones.slice().sort((a,b)=>b[2]-a[2]),mx=O[0]?.[2]||1,pct=new Map(O.map((o,k)=>[o[0],Math.round(100*(1-k/O.length))]));let g=null;
    const medias=Object.entries(GRP).map(([k,n])=>{const xs=O.filter(o=>o[0].startsWith(k+"-"));return [k,n,xs.length?xs.reduce((s,o)=>s+o[2],0)/xs.length:0,xs.length];}).filter(x=>x[3]).sort((a,b)=>b[2]-a[2]);
    const pinta=()=>{const q=$("#rq").value.trim().toLowerCase();let xs=O.filter(o=>(!g||o[0].startsWith(g+"-"))&&(!q||o[1].toLowerCase().includes(q)||o[0].startsWith(q)));
      $("#rocc").innerHTML=xs.slice(0,60).map(o=>`<div class="rd-orow"><span>${esc(o[1])}<small>${esc(o[0])} · ${esc(GRP[o[0].slice(0,2)]||"")} · más expuesta que el ${pct.get(o[0])} % de las ocupaciones</small></span><span class="rd-bar"><i style="width:${100*o[2]/mx}%;background:${scol(100-60*o[2]/mx)}"></i></span><span class="n">${nf(100*o[2],1)} %</span></div>`).join("")||'<p class="rd-note">Sin resultados. Prueba en inglés (p. ej. "teacher", "lawyer").</p>';
      $("#roccn").textContent=`${xs.length} de ${O.length} ocupaciones · media ${nf(100*A.media,1)} % · ${nf(A.tareas_con_uso,0)} de ${nf(A.tareas,0)} tareas O*NET ya muestran uso de IA. Exposición observada = parte de las tareas de la ocupación donde ya se ve uso real de Claude (no es probabilidad de reemplazo). Fuente: Anthropic Economic Index, ocupaciones de EE.UU. (SOC).`;};
    $("#rgrp").innerHTML=`<button data-g="" aria-pressed="true">Todas</button>`+medias.map(([k,n,m])=>`<button data-g="${k}" aria-pressed="false" title="media ${nf(100*m,1)} %">${esc(n)} · ${nf(100*m,0)} %</button>`).join("");
    $("#rgrp").querySelectorAll("button").forEach(b=>b.onclick=()=>{g=b.dataset.g||null;$("#rgrp").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));pinta();});
    $("#rq").oninput=pinta;pinta();}

  /* ---- capa por país ---- */
  const ES={ARG:"Argentina",BOL:"Bolivia",CHL:"Chile",COL:"Colombia",CRI:"Costa Rica",CUB:"Cuba",DOM:"República Dominicana",ECU:"Ecuador",SLV:"El Salvador",GTM:"Guatemala",HND:"Honduras",MEX:"México",NIC:"Nicaragua",PAN:"Panamá",PRY:"Paraguay",PER:"Perú",PRI:"Puerto Rico",ESP:"España",URY:"Uruguay",VEN:"Venezuela",GNQ:"Guinea Ecuatorial",BRA:"Brasil",PRT:"Portugal",USA:"Estados Unidos",CAN:"Canadá",CHN:"China",IND:"India",JPN:"Japón",KOR:"Corea del Sur",DEU:"Alemania",FRA:"Francia",GBR:"Reino Unido",ISR:"Israel",ARE:"Emiratos Árabes Unidos",SAU:"Arabia Saudita",SGP:"Singapur",WLD:"Mundo",LCN:"América Latina y el Caribe",EUU:"Unión Europea",HIC:"Países de ingreso alto",MIC:"Países de ingreso medio"};
  function pais(){const P=R.pais;if(!P){$("#rpt").innerHTML='<tr><td>Sin datos del Banco Mundial.</td></tr>';return;}
    const isos=Object.keys(P.paises).filter(k=>ES[k]).sort((a,b)=>ES[a].localeCompare(ES[b],"es"));const nom=k=>ES[k]||P.paises[k]||k;
    let A="LCN",B="USA";try{A=localStorage.getItem("radar_pais")||A;B=localStorage.getItem("radar_pais_b")||B;}catch(e){}
    const opts=v=>isos.map(k=>`<option value="${k}" ${k===v?"selected":""}>${esc(nom(k))}</option>`).join("");
    $("#rpa").innerHTML=opts(A);$("#rpb").innerHTML=opts(B);
    const ult=(c,k)=>{const s=P.datos[c]?.[k];return s&&s.length?s.at(-1):null;};
    const pinta=()=>{A=$("#rpa").value;B=$("#rpb").value;try{localStorage.setItem("radar_pais",A);localStorage.setItem("radar_pais_b",B);}catch(e){}
      $("#rpt").innerHTML=`<thead><tr><th>Indicador</th><th>${esc(nom(A))}</th><th>${esc(nom(B))}</th><th>Mundo</th><th>${esc(nom(A))} vs. ${esc(nom(B))}</th><th>Tendencia ${esc(nom(A))}</th></tr></thead><tbody>`+
      Object.entries(P.indicadores).map(([c,m])=>{const a=ult(c,A),b=ult(c,B),w=ult(c,"WLD");const r=a&&b&&b[1]?a[1]/b[1]:null;
        return `<tr><td>${esc(m.nombre)}<br><small style="color:var(--faint)">${esc(m.unidad)}</small></td><td>${a?`<b>${nf(a[1])}</b> <small style="color:var(--faint)">${a[0]}</small>`:"—"}</td><td>${b?`${nf(b[1])} <small style="color:var(--faint)">${b[0]}</small>`:"—"}</td><td>${w?`${nf(w[1])} <small style="color:var(--faint)">${w[0]}</small>`:"—"}</td>
        <td>${r!=null?`<span class="rd-bar" style="display:block;width:140px"><i style="width:${Math.min(100,100*r)}%;background:${r>=1?"#4ee0a0":r>=.6?"#ffd34d":"#ff7a45"}"></i></span><small>${nf(100*r,0)} % del nivel de ${esc(nom(B))}</small>`:"—"}</td><td>${spark((P.datos[c]?.[A]||[]).map(x=>[x[0]+"-12-31",x[1]]),{w:110,h:24,col:css("--signal"),pad:2})}</td></tr>`;}).join("")+"</tbody>";
      $("#rpn").textContent=`Elige tu país: se recuerda en este navegador. Fuente: ${P.fuente}.`;};
    $("#rpa").onchange=pinta;$("#rpb").onchange=pinta;pinta();}

  /* ---- metodología ---- */
  function metodo(){$("#rmet").textContent=R.metodologia+`\n\nPesos por defecto: IA ${R.pesos.IA*100} % · Economía ${R.pesos["Economía"]*100} % · Civilización ${R.pesos["Civilización"]*100} %. Anillos: ≥70 acelera fuerte · 55–70 acelera · 45–55 ritmo normal · 30–45 frena · <30 frena fuerte.\nEstado de las fuentes en la última corrida: `+Object.entries(R.estado_fuentes||{}).map(([k,v])=>`${k} ${v.ok?"✓":"✗"}`).join(" · ")+`.\nNada de esto es asesoría financiera ni de inversión.`;
    $("#rmt").innerHTML=`<thead><tr><th>ID</th><th>Indicador</th><th>Sector</th><th>Ritmo</th><th>Último dato</th><th>Variación 12 m</th><th>Índice</th><th>Fuente</th><th>Frecuencia</th></tr></thead><tbody>`+
      I.slice().sort((a,b)=>SEC.indexOf(a.sector)-SEC.indexOf(b.sector)).map(i=>`<tr><td>${i.id}</td><td><a href="#" data-id="${i.id}" style="color:var(--txt)">${esc(i.nombre)}</a></td><td>${esc(R.sectores[i.sector].nombre)}</td><td style="color:${scol(i.score)}">${nf(i.score,0)}</td><td>${esc(i.ultimo[0])}${i.desactualizado?' <span style="color:var(--warn)">· viejo</span>':""}</td><td>${esc(crecTxt(i))}</td><td>${i.sentido===1?"sí":i.sentido===-1?"sí (inverso)":"contexto"}</td><td><a href="${esc(i.url)}" target="_blank" rel="noopener" style="color:var(--herramientas)">${esc(i.fuente)}</a></td><td>${esc(i.freq)}</td></tr>`).join("")+"</tbody>";
    $("#rmt").querySelectorAll("a[data-id]").forEach(a=>a.onclick=e=>{e.preventDefault();sel(a.dataset.id,true);});}

  hero();chips();dibujar();detalle();historia();sectores();cadenas();informe();exposicion();pais();metodo();
  let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{if(!$('[data-pane="radar"]').hidden)dibujar();},120);});
}

