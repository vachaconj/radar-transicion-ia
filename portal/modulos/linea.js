/* ================= LÍNEA DE TIEMPO VIVA (iteración 18): 1943 → hoy, 14 capas, hitos + señales diarias ================= */
function lineaViva(D){
  const host=document.getElementById("tlv");if(!host)return;
  const CAPAS=(typeof XATLAS!=="undefined"&&XATLAS.capas&&XATLAS.capas.length?XATLAS.capas:[]).slice().sort((a,b)=>a.n-b.n);
  if(!CAPAS.length){host.innerHTML='<p class="cs-empty">Falta el índice del atlas.</p>';return;}
  const HUE=c=>(CAPAS[c]&&CAPAS[c].hue)||"#8c939b";
  const hoy=new Date(D.meta&&D.meta.generado?D.meta.generado:Date.now()),T1=hoy.getFullYear()+(hoy.getMonth()+(hoy.getDate()-1)/31)/12,T0=1943;
  const dec=s=>{if(!s)return null;const m=String(s).match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);if(!m)return null;return +m[1]+((+(m[2]||1))-1+((+(m[3]||15))-1)/31)/12;};
  const fmtF=t=>{const y=Math.floor(t),m=Math.min(11,Math.floor((t-y)*12));return T1-t<2?`${["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][m]} ${y}`:String(y);};
  // capa de una señal viva por palabras clave (el atlas define las capas)
  const REG=[[/\b(chip|gpu|tpu|hbm|silic|semiconduct|blackwell|rubin|accelerat|asic)/i,0],[/(cluster|data ?center|interconnect|nvlink|supercomput|gigawatt|infiniband)/i,1],[/(kernel|cuda|triton|compiler|flashattention)/i,2],[/(pytorch|jax\b|framework|library|\bsdk\b)/i,3],[/(multi-?agent|swarm|agents? collaborat|\ba2a\b|orchestrat)/i,12],[/(self-?improv|recursive|auto-?improv|evolv|automated research|ai scientist)/i,13],[/(agent|agentic|tool[- ]use|computer use|\bmcp\b|browser|workflow)/i,11],[/(inference|serving|latency|quantiz|kv[- ]cache|speculative|throughput)/i,10],[/(reason|chain-of-thought|test-time|theorem|math|planning)/i,9],[/(rlhf|alignment|preference|reward|safety|post-train|fine-?tun|\bdpo\b|grpo|red[- ]team)/i,8],[/(pre-?train|scaling law|tokeniz|dataset|data mixture|synthetic data)/i,7],[/(transformer|attention|mixture-of-experts|\bmoe\b|architecture|multimodal|diffusion)/i,6]];
  const capaDe=(txt,def)=>{for(const [r,c] of REG)if(r.test(txt||""))return c;return def;};
  // hitos del atlas (anuales) + radar
  const EV=[];
  (XATLAS.eras||[]).forEach(([era,rango,hs])=>hs.forEach(([y,t,d,c])=>EV.push({t:y+.5,tit:t,d,c:+c,tipo:"hito",era,fuente:""})));
  (typeof XHITOS!=="undefined"?XHITOS:[]).forEach(([f,t,d,u])=>{if(!EV.some(e=>e.tit.toLowerCase().includes(t.toLowerCase().split(" ")[0])&&Math.abs(e.t-dec(f))<1))EV.push({t:dec(f),tit:t,d,c:capaDe(t+" "+d,11),tipo:"hito",fuente:u});});
  // señales vivas
  (D.frontera||[]).forEach(m=>{const t=dec(m.fecha);if(t)EV.push({t,tit:m.nombre,d:`${m.org||""} · ${m.desc||""}`,c:capaDe(m.nombre+" "+m.desc,6),tipo:"modelo",fuente:/^https:/.test(m.fuente||"")?m.fuente:""});});
  (D.papers||[]).forEach(p=>{const t=dec(p.fecha);if(t)EV.push({t,tit:p.titulo,d:"arXiv · "+String(p.resumen||"").slice(0,180),c:capaDe(p.titulo+" "+p.resumen,11),tipo:"paper",fuente:String(p.url||"").replace(/^http:/,"https:")});});
  (D.noticias||[]).filter(n=>/laborator|est[aá]ndar/i.test(n.categoria||"")).forEach(n=>{const t=dec(n.fecha);if(t&&T1-t<1.5)EV.push({t,tit:n.titulo,d:`${n.fuente} · ${String(n.resumen||"").slice(0,180)}`,c:capaDe(n.titulo+" "+n.resumen,11),tipo:"noticia",fuente:/^https:/.test(n.url||"")?n.url:""});});
  const vivos=EV.filter(e=>e.tipo!=="hito"&&T1-e.t<=0.25).length,hitos=EV.filter(e=>e.tipo==="hito").length;
  EV.sort((a,b)=>a.t-b.t);
  // eje: más espacio a lo reciente (potencia sobre la distancia a hoy)
  const P=.42,SPAN=T1-T0,U=t=>1-Math.pow(Math.max(0,T1-t)/SPAN,P),Ui=u=>T1-Math.pow(Math.max(0,1-u),1/P)*SPAN;
  const st={v0:-.01,v1:1.025,sel:null,hov:null,play:null,filtro:"todo",cap:null};
  host.innerHTML=`<div class="tl-top"><div class="tl-n"><b>${hitos}</b><span>hitos 1943–${hoy.getFullYear()}</span></div><div class="tl-n"><b class="vv">${vivos}</b><span>señales vivas (90 días)</span></div><div class="tl-n"><b>${EV.length}</b><span>eventos en total</span></div>
      <div class="tl-ctl"><button class="xbtn pri" data-a="play">▶ Reproducir la historia</button><span class="tabs" style="margin:0"><button data-r="todo" aria-pressed="true">1943 → hoy</button><button data-r="2017">Desde 2017</button><button data-r="2a">2 años</button><button data-r="90">90 días</button></span><span class="tabs" style="margin:0"><button data-f="todo" aria-pressed="true">Todo</button><button data-f="hito">Hitos</button><button data-f="vivo">Señales</button></span></div></div>
    <div class="tl-box"><canvas aria-label="Línea de tiempo de la IA por capas"></canvas><div class="tl-tip" hidden></div><div class="tl-cap" aria-live="polite"></div></div>
    <div class="tl-det" id="tldet"><p class="cs-note">Arrastra para desplazarte, usa la rueda o pellizca para acercar, toca un punto para ver su ficha. Las señales de los últimos días laten; la línea dorada es hoy (${hoy.toLocaleDateString("es-PE",{day:"numeric",month:"long",year:"numeric"})}).</p></div>`;
  const cv=host.querySelector("canvas"),box=host.querySelector(".tl-box"),tip=host.querySelector(".tl-tip"),cap=host.querySelector(".tl-cap");
  let W=0,H=0,dpr=1,GL=150,LH=28,TOP=26;
  const vis=e=>(st.filtro==="todo"||(st.filtro==="hito"?e.tipo==="hito":e.tipo!=="hito"))&&(st.cap==null||e.c===st.cap);
  const X=t=>GL+(U(t)-st.v0)/(st.v1-st.v0)*(W-GL-10),Y=c=>TOP+(13-c)*LH+LH/2;
  function medir(){dpr=Math.min(2,devicePixelRatio||1);W=box.clientWidth;GL=W<620?46:168;LH=W<620?24:28;H=TOP+14*LH+30;cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+"px";}
  function ticks(){const a=Ui(Math.max(0,st.v0)),b=Ui(Math.min(1,st.v1)),span=b-a,out=[];
    if(span<2.2){for(let y=Math.floor(a);y<=b+1;y++)for(let m=0;m<12;m+=span<.6?1:3){const t=y+m/12;if(t>=a&&t<=Math.min(b,T1))out.push([t,m===0?String(y):["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][m]]);}}
    else{const c=[1943,1950,1960,1970,1980,1990,2000,2005,2010,2012,2014,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026,2027];let lx=-99;c.forEach(y=>{if(y>=a-.01&&y<=b){const x=X(y);if(x-lx>38){out.push([y,String(y)]);lx=x;}}});}
    return out;}
  let pulso=0;
  function dibujar(ts){pulso=(ts||0)/1000;const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    // carriles
    for(let c=0;c<14;c++){const y=Y(c);g.fillStyle=c%2?"rgba(255,255,255,.018)":"rgba(255,255,255,.035)";if(st.cap===c)g.fillStyle="rgba(212,180,131,.10)";g.fillRect(GL,y-LH/2,W-GL,LH);
      g.fillStyle=HUE(c);g.fillRect(GL-4,y-LH/2+3,3,LH-6);g.font=`600 ${W<620?10:11}px ${css("--f-disp")}`;g.textAlign="right";g.textBaseline="middle";g.fillStyle=st.cap===c?"#e9d7b4":"#aab1b9";
      g.fillText(W<620?`L${c}`:`L${c} · ${CAPAS[c].name.length>22?CAPAS[c].name.slice(0,21)+"…":CAPAS[c].name}`,GL-10,y);}
    // eje
    g.textAlign="center";g.textBaseline="top";g.font=`10px ${css("--f-mono")}`;
    ticks().forEach(([t,l])=>{const x=X(t);if(x<GL||x>W)return;g.strokeStyle="rgba(255,255,255,.06)";g.beginPath();g.moveTo(x,TOP-4);g.lineTo(x,TOP+14*LH);g.stroke();g.fillStyle="#7d858e";g.fillText(l,x,TOP+14*LH+8);});
    // eras del atlas
    g.textBaseline="bottom";g.textAlign="left";(XATLAS.eras||[]).forEach(([era,rango])=>{const y0=+String(rango).slice(0,4);const x=X(y0);if(x>=GL&&x<W-40){g.fillStyle="rgba(212,180,131,.55)";g.font=`600 9px ${css("--f-mono")}`;g.fillText(era.toUpperCase(),x+3,TOP-6);g.fillRect(x,TOP-4,1,6);}});
    // hoy
    const xh=X(T1);g.strokeStyle=`rgba(212,180,131,${.55+.35*Math.sin(pulso*2)})`;g.lineWidth=2;g.beginPath();g.moveTo(xh,TOP-4);g.lineTo(xh,TOP+14*LH);g.stroke();g.lineWidth=1;
    g.fillStyle="#d4b483";g.font=`700 10px ${css("--f-disp")}`;g.textAlign="right";g.textBaseline="top";g.fillText("HOY",xh-4,TOP+14*LH+8);
    // reproducción
    const lim=st.play?st.play.t:Infinity;if(st.play){const xp=X(lim);g.fillStyle="rgba(212,180,131,.07)";g.fillRect(xp,TOP,Math.max(0,W-xp),14*LH);g.strokeStyle="#e9d7b4";g.beginPath();g.moveTo(xp,TOP);g.lineTo(xp,TOP+14*LH);g.stroke();}
    // eventos
    const last=new Array(14).fill(-1e9),etq=[];pts=[];
    for(const e of EV){if(!vis(e))continue;const x=X(e.t);if(x<GL-2||x>W+2)continue;const y=Y(e.c);const oculto=e.t>lim;
      const reciente=e.tipo!=="hito"&&T1-e.t<=30/365;const r=e.tipo==="hito"?5:3.2;
      g.globalAlpha=oculto?.07:(e.tipo==="hito"?1:.8);
      if(reciente&&!oculto){const k=(Math.sin(pulso*3+e.t*40)+1)/2;g.beginPath();g.arc(x,y,r+3+k*5,0,6.283);g.fillStyle=`rgba(212,180,131,${.18*(1-k)})`;g.fill();}
      g.beginPath();g.arc(x,y,r,0,6.283);
      if(e.tipo==="hito"){g.fillStyle=HUE(e.c);g.fill();g.strokeStyle="#0c0e11";g.lineWidth=1.5;g.stroke();g.lineWidth=1;}
      else{g.fillStyle=e.tipo==="paper"?"#8c939b":e.tipo==="modelo"?"#d4b483":"#86a9c8";g.fill();}
      if(e===st.sel||e===st.hov){g.strokeStyle="#e9d7b4";g.lineWidth=2;g.beginPath();g.arc(x,y,r+4,0,6.283);g.stroke();g.lineWidth=1;}
      g.globalAlpha=1;pts.push({e,x,y});
      if(e.tipo==="hito"&&!oculto&&W>=620){g.font=`10px ${css("--f-mono")}`;const tx=e.tit.length>30?e.tit.slice(0,29)+"…":e.tit,tw=g.measureText(tx).width;
        if(x+8>last[e.c]&&x+8+tw<W-4){etq.push([tx,x+8,y,tw]);last[e.c]=x+8+tw+14;}}}
    g.font=`10px ${css("--f-mono")}`;g.textAlign="left";g.textBaseline="middle";
    for(const [tx,x,y,tw] of etq){g.fillStyle="rgba(11,13,16,.88)";g.fillRect(x-3,y-7,tw+6,14);g.fillStyle="#c5cbd2";g.fillText(tx,x,y);}
    raf=requestAnimationFrame(dibujar);}
  let pts=[],raf=0;
  // interacción
  const cerca=(mx,my)=>{let m=null,d=12;for(const p of pts){const k=Math.hypot(p.x-mx,p.y-my);if(k<d){d=k;m=p.e;}}return m;};
  let drag=null,pinch=0;const ptr=new Map();
  cv.addEventListener("pointerdown",e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);drag={x:e.clientX,v0:st.v0,v1:st.v1,mov:false};if(ptr.size===2){const [a,b]=[...ptr.values()];pinch=Math.abs(a[0]-b[0]);}cv.setPointerCapture(e.pointerId);});
  cv.addEventListener("pointermove",e=>{const b=cv.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top;
    if(ptr.has(e.pointerId)){ptr.set(e.pointerId,[e.clientX,e.clientY]);
      if(ptr.size===2){const [a,c]=[...ptr.values()],d=Math.abs(a[0]-c[0]);if(pinch){zoom(pinch/d,mx);}pinch=d;return;}
      if(drag){const dx=e.clientX-drag.x;if(Math.abs(dx)>3)drag.mov=true;const du=-dx/(W-GL)*(drag.v1-drag.v0);st.v0=drag.v0+du;st.v1=drag.v1+du;limitar();tip.hidden=true;return;}}
    const ev=cerca(mx,my);st.hov=ev;cv.style.cursor=ev?"pointer":"grab";if(!ev){tip.hidden=true;return;}
    tip.hidden=false;tip.innerHTML=`<small>${fmtF(ev.t)} · L${ev.c} ${esc(CAPAS[ev.c].name)}</small><b>${esc(ev.tit)}</b>${ev.tipo!=="hito"?`<em>${{modelo:"modelo de frontera",paper:"paper arXiv",noticia:"noticia de laboratorio"}[ev.tipo]}</em>`:""}`;
    tip.style.left=Math.min(mx+14,W-280)+"px";tip.style.top=Math.max(0,my-10)+"px";});
  const fin=e=>{if(drag&&!drag.mov&&ptr.size<=1){const b=cv.getBoundingClientRect();const ev=cerca(e.clientX-b.left,e.clientY-b.top);if(ev)ficha(ev);}ptr.delete(e.pointerId);if(ptr.size<2)pinch=0;drag=null;};
  cv.addEventListener("pointerup",fin);cv.addEventListener("pointercancel",fin);cv.addEventListener("pointerleave",()=>{tip.hidden=true;st.hov=null;});
  cv.addEventListener("wheel",e=>{e.preventDefault();const b=cv.getBoundingClientRect();zoom(Math.exp(e.deltaY*.0015),e.clientX-b.left);},{passive:false});
  function zoom(f,mx){const um=st.v0+(Math.max(GL,mx)-GL)/(W-GL)*(st.v1-st.v0);st.v0=um-(um-st.v0)*f;st.v1=um+(st.v1-um)*f;limitar();}
  function limitar(){const w=Math.min(1.06,Math.max(.004,st.v1-st.v0));if(st.v0<-.02){st.v0=-.02;st.v1=st.v0+w;}if(st.v1>1.04){st.v1=1.04;st.v0=st.v1-w;}}
  function rango(r){const fin=1.025;const a=r==="todo"?-.01:U(r==="2017"?2017:r==="2a"?T1-2:T1-.25);animarVista(a,fin);}
  function animarVista(a,b){const a0=st.v0,b0=st.v1,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/600),e=1-Math.pow(1-k,3);st.v0=a0+(a-a0)*e;st.v1=b0+(b-b0)*e;if(k<1)requestAnimationFrame(f);};requestAnimationFrame(f);}
  function ficha(e){st.sel=e;const u=e.fuente&&/^https:/.test(e.fuente)?e.fuente:"";
    $("#tldet").innerHTML=`<div class="tl-card" style="--c:${HUE(e.c)}"><small>${fmtF(e.t)} · ${e.tipo==="hito"?"hito"+(e.era?" · era "+esc(e.era):""):{modelo:"modelo de frontera",paper:"paper arXiv (feed diario)",noticia:"noticia de laboratorio (feed diario)"}[e.tipo]}</small><h3>${esc(e.tit)}</h3><p>${esc(e.d||"")}</p>
      <div class="row"><button class="xbtn" data-capa="${e.c}">Capa L${e.c} · ${esc(CAPAS[e.c].name)} en el atlas →</button>${u?`<a class="xbtn" href="${esc(u)}" target="_blank" rel="noopener">Fuente ↗</a>`:""}<button class="xbtn" data-solo="${e.c}">Ver solo esta capa</button></div></div>`;
    $("#tldet").querySelector("[data-capa]").onclick=()=>window.ATLASir&&window.ATLASir({capa:e.c});
    $("#tldet").querySelector("[data-solo]").onclick=()=>{st.cap=st.cap===e.c?null:e.c;};}
  // reproducción: barre 1943 → hoy narrando los hitos
  function play(){const b=host.querySelector('[data-a="play"]');if(st.play){st.play=null;b.textContent="▶ Reproducir la historia";cap.classList.remove("on");return;}
    animarVista(-.01,1.025);const H=EV.filter(e=>e.tipo==="hito"),dur=RM?6000:32000,t0=performance.now();st.play={t:T0};b.textContent="❚❚ Pausar";cap.classList.add("on");let ult=null;
    const f=t=>{if(!st.play)return;const k=Math.min(1,(t-t0)/dur),u=k*1.0;st.play.t=Ui(u);const h=H.filter(e=>e.t<=st.play.t).at(-1);
      if(h&&h!==ult){ult=h;cap.innerHTML=`<small>${Math.floor(h.t)} · L${h.c} ${esc(CAPAS[h.c].name)}</small><b>${esc(h.tit)}</b><span>${esc(h.d||"")}</span>`;}
      if(k<1)requestAnimationFrame(f);else{st.play=null;b.textContent="▶ Reproducir la historia";cap.innerHTML=`<small>${fmtF(T1)} · hoy</small><b>${vivos} señales nuevas en los últimos 90 días</b><span>La frontera sigue moviéndose: toca los puntos que laten.</span>`;setTimeout(()=>cap.classList.remove("on"),6000);}};
    requestAnimationFrame(f);}
  host.querySelector(".tl-ctl").onclick=e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.a==="play")play();
    else if(b.dataset.r){rango(b.dataset.r);host.querySelectorAll("[data-r]").forEach(x=>x.setAttribute("aria-pressed",x===b));}
    else if(b.dataset.f){st.filtro=b.dataset.f;host.querySelectorAll("[data-f]").forEach(x=>x.setAttribute("aria-pressed",x===b));}};
  new ResizeObserver(()=>{if(box.clientWidth>20)medir();}).observe(box);medir();
  const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){if(!raf)raf=requestAnimationFrame(dibujar);}else{cancelAnimationFrame(raf);raf=0;}});io.observe(box);
  window.LINEAver=()=>{medir();};
}
