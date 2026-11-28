/* ================= MAPAS (iteración 13): soberanía, casos y matriz sector × autonomía ================= */
const XISO={PER:"604",CHL:"152",BRA:"076",MEX:"484",COL:"170",ARG:"032",URY:"858",ECU:"218",BOL:"068",PRY:"600",VEN:"862",CRI:"188",PAN:"591",GTM:"320",DOM:"214",CUB:"192",ESP:"724",FRA:"250",DEU:"276",ITA:"380",PRT:"620",USA:"840",CHN:"156",GBR:"826",EST:"233",SWE:"752",AUS:"036",NLD:"528",DNK:"208",CHE:"756",CAN:"124",IND:"356",JPN:"392",KOR:"410"};
const XISOinv=Object.fromEntries(Object.entries(XISO).map(([a,b])=>[b,a]));
function xGeoLoad(){if(xGeoLoad.p)return xGeoLoad.p;
  const js=u=>new Promise((ok,ko)=>{const s=document.createElement("script");s.src=u;s.crossOrigin="anonymous";s.onload=ok;s.onerror=()=>ko(new Error("no se pudo descargar "+u));document.head.appendChild(s);});
  xGeoLoad.p=(async()=>{if(!(window.d3&&window.d3.geoPath)){await js("https://cdn.jsdelivr.net/npm/d3-array@3.2.4/dist/d3-array.min.js");await js("https://cdn.jsdelivr.net/npm/d3-geo@3.1.1/dist/d3-geo.min.js");}
    if(!window.topojson)await js("https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js");
    const w=await (await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json")).json();
    const fc=topojson.feature(w,w.objects.countries);fc.features=fc.features.filter(f=>f.id!=="010");return fc;})();
  xGeoLoad.p.catch(()=>{xGeoLoad.p=null;});return xGeoLoad.p;}
function xMapa(host,fc,{fill,stroke,onHover,onClick,label,vista}){const W=960,H=520;
  const pr=d3.geoNaturalEarth1(),path=d3.geoPath(pr);
  function fit(v){const ids=v&&v.length?new Set(v.map(c=>XISO[c])):null;const sub=ids?{type:"FeatureCollection",features:fc.features.filter(f=>ids.has(f.id))}:fc;pr.fitExtent([[16,16],[W-16,H-16]],sub);}
  function draw(v){fit(v);host.innerHTML=`<svg viewBox="0 0 ${W} ${H}" class="xm-svg" role="img" aria-label="Mapa"><path class="xm-sph" d="${path({type:"Sphere"})}"/>${fc.features.map(f=>{const c=XISOinv[f.id]||"";return `<path class="xm-c${c?" on":""}" data-c="${c}" data-id="${f.id}" d="${path(f)||""}" fill="${fill(c,f)}" stroke="${stroke?stroke(c,f)||"":""}"><title>${esc((f.properties||{}).name||"")}</title></path>`;}).join("")}${label?fc.features.map(f=>{const c=XISOinv[f.id];const t=c&&label(c);if(!t)return"";const [x,y]=path.centroid(f);if(!isFinite(x)||x<0||x>W||y<0||y>H)return"";return `<g class="xm-lb" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="${t.r||11}"/><text dy="4">${esc(t.t)}</text></g>`;}).join(""):""}</svg>`;
    host.querySelectorAll(".xm-c.on").forEach(p=>{p.addEventListener("mouseenter",e=>onHover&&onHover(p.dataset.c,e));p.addEventListener("mousemove",e=>onHover&&onHover(p.dataset.c,e));p.addEventListener("mouseleave",()=>onHover&&onHover(null));p.addEventListener("click",()=>onClick&&onClick(p.dataset.c));p.setAttribute("tabindex","0");p.addEventListener("keydown",e=>{if(e.key==="Enter")onClick&&onClick(p.dataset.c);});});}
  draw(vista);return {draw};}

function mapas(D){const C=D.consultoria||{},M=C.marco||{},PIL=M.pilares||[],PAISES=C.paises||{},CASOS=C.casos||[],SECS=C.sectores||[],NP=C.nombres_pais||{};
  const esia=nv=>{let s=0,w=0;PIL.forEach(p=>{const v=nv&&nv[p.id];if(v){s+=v*p.peso;w+=p.peso;}});return w?((s/w)-1)/4*100:null;};
  const VISTAS={mundo:["Mundo",null],latam:["América Latina",["MEX","CRI","COL","PER","CHL","ARG","URY","BRA"]],europa:["Europa",["ESP","PRT","FRA","DEU","ITA","GBR","NLD","DNK","SWE","EST","CHE"]],ref:["Con referentes",["USA","CHN","PER","ESP","BRA"]]};
  const vbtn=(cur,k)=>Object.entries(VISTAS).map(([v,[l]])=>`<button data-v="${v}" aria-pressed="${cur===v}">${l}</button>`).join("");
  const tipEl=host=>{let t=host.parentElement.querySelector(".xm-tip");if(!t){t=document.createElement("div");t.className="xm-tip";t.hidden=true;host.parentElement.appendChild(t);}return t;};
  const mover=(t,e,box)=>{const b=box.getBoundingClientRect();t.style.left=Math.min(e.clientX-b.left+14,b.width-250)+"px";t.style.top=(e.clientY-b.top+14)+"px";};
  const falla=(el)=>el.innerHTML='<p class="cs-empty">El mapa necesita descargar d3-geo y world-atlas (jsDelivr). Sin conexión, usa la tabla de abajo.</p>';
  const cuando=(el,fn)=>{const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();fn();}},{rootMargin:"200px"});io.observe(el);};
  // ===== 1. Mapa de soberanía =====
  const pS=document.querySelector('[data-pane="soberania"]');
  if(pS&&Object.keys(PAISES).length){const sec=document.createElement("section");sec.className="p s12";sec.id="sec-mapa-sob";sec.setAttribute("aria-label","Mapa de soberanía");
    sec.innerHTML=`<div class="ph"><span class="num" style="color:var(--experiencia)">SM</span><h2>Mapa de soberanía IA</h2><span class="sub">índice ESIA o nivel por pilar · toca un país para abrir su perfil</span></div>
      <div class="pb"><div class="xm-ctl"><span class="tabs xm-v" style="margin:0">${vbtn("latam")}</span><span class="tabs xm-p" style="margin:0"><button data-p="" aria-pressed="true">ESIA (0–100)</button>${PIL.map(p=>`<button data-p="${p.id}" aria-pressed="false">${esc(p.nombre)}</button>`).join("")}</span></div>
      <div class="xm-g"><div class="xm-box"><div class="xm-map" id="xmsob"></div></div><aside class="xm-side" id="xmsobs"></aside></div></div>`;
    const ref=pS.querySelector("section.p:not(.xlede)");ref?ref.after(sec):pS.appendChild(sec);
    const st={v:"latam",p:""};
    const val=c=>{const P=PAISES[c];if(!P)return null;return st.p?(P.niveles||{})[st.p]||null:esia(P.niveles);};
    const colE=v=>v==null?"#1a2330":v>=75?"#4ee0a0":v>=60?"#7fd4a8":v>=45?"#5ad08a99":v>=30?"#ffb020":"#ff6b5a";
    const colN=v=>v==null?"#1a2330":["#ff6b5a","#ffb020","#c9c36a","#7fd4a8","#4ee0a0"][v-1];
    const col=c=>{const v=val(c);return st.p?colN(v):colE(v);};
    const leyenda=()=>st.p?[[1,"1 · Inicial"],[2,"2 · En desarrollo"],[3,"3 · Definido"],[4,"4 · Gestionado"],[5,"5 · Líder"]].map(([v,l])=>`<span><i style="background:${colN(v)}"></i>${l}</span>`).join(""):[[80,"≥ 75 líder"],[65,"60–75"],[50,"45–60"],[35,"30–45"],[10,"< 30"]].map(([v,l])=>`<span><i style="background:${colE(v)}"></i>${l}</span>`).join("");
    function lado(c){const R=Object.keys(PAISES).map(k=>[k,val(k)]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);
      $("#xmsobs").innerHTML=`<div class="xm-leg">${leyenda()}<span><i style="background:#1a2330"></i>sin perfil</span></div><div class="xm-rk"><b>${st.p?esc(PIL.find(p=>p.id===st.p)?.nombre||""):"Índice ESIA"}</b>${R.map(([k,v],i)=>`<button data-c="${k}" class="${["USA","CHN"].includes(k)?"ref":""}"><span>${i+1}</span>${esc(PAISES[k].nombre)}<b style="color:${st.p?colN(v):colE(v)}">${st.p?v:xnf(v,0)}</b></button>`).join("")}</div><p class="cs-note">Valores estimados con evidencia pública fechada (ver perfil de cada país). EE. UU. y China son los referentes globales.</p>`;
      $("#xmsobs").querySelectorAll("button[data-c]").forEach(b=>b.onclick=()=>window.SOBpais&&window.SOBpais(b.dataset.c));}
    function pintar(fc){const box=$("#xmsob"),t=tipEl(box);
      xMapa(box,fc,{vista:VISTAS[st.v][1],fill:c=>col(c),stroke:c=>c==="USA"?"#7cc4ff":c==="CHN"?"#ff5a5a":"",
        label:c=>{const v=val(c);return v==null?null:{t:st.p?String(v):xnf(v,0),r:13};},
        onHover:(c,e)=>{if(!c||!PAISES[c]){t.hidden=true;return;}const P=PAISES[c],v=esia(P.niveles),ord=PIL.map(p=>[p,(P.niveles||{})[p.id]||0]).sort((a,b)=>a[1]-b[1]);
          t.hidden=false;t.innerHTML=`<b>${esc(P.nombre)}</b>ESIA ${xnf(v,0)}${st.p?` · ${esc(PIL.find(p=>p.id===st.p).nombre)}: nivel ${val(c)}`:""}<br><span style="color:var(--dim)">más débil: ${esc(ord[0][0].nombre)} (${ord[0][1]})</span>`;mover(t,e,box.parentElement);},
        onClick:c=>{if(PAISES[c]&&window.SOBpais)window.SOBpais(c);}});lado();}
    let FC=null;const go=()=>xGeoLoad().then(fc=>{FC=fc;pintar(fc);}).catch(()=>falla($("#xmsob")));
    sec.querySelector(".xm-v").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.v=b.dataset.v;sec.querySelectorAll(".xm-v button").forEach(x=>x.setAttribute("aria-pressed",x===b));FC&&pintar(FC);};
    sec.querySelector(".xm-p").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.p=b.dataset.p;sec.querySelectorAll(".xm-p button").forEach(x=>x.setAttribute("aria-pressed",x===b));FC&&pintar(FC);};
    lado();cuando(sec,go);}
  // ===== 2. Mapa de casos + 3. matriz sector × autonomía =====
  const pC=document.querySelector('[data-pane="casos"]');
  if(pC&&CASOS.length){const AUT=[["asistida","L1","Asistida"],["parcial","L2","Parcial"],["condicional","L3","Condicional"],["alta","L4","Alta"]];
    const sec=document.createElement("section");sec.className="p s12";sec.id="sec-mapa-casos";sec.setAttribute("aria-label","Mapa de casos");
    sec.innerHTML=`<div class="ph"><span class="num" style="color:var(--infra)">CM</span><h2>Mapa de casos</h2><span class="sub">dónde están documentados los ${CASOS.length} casos · toca un país para ver su lista</span></div>
      <div class="pb"><div class="xm-ctl"><span class="tabs xm-v" style="margin:0">${vbtn("latam")}</span><label class="xm-sel">Sector <select id="xmcsec"><option value="">Todos los sectores</option>${SECS.map(s=>`<option value="${s.id}">${esc(s.id+" · "+s.nombre)}</option>`).join("")}</select></label></div>
      <div class="xm-g"><div class="xm-box"><div class="xm-map" id="xmcas"></div></div><aside class="xm-side" id="xmcass"></aside></div></div>`;
    const sec2=document.createElement("section");sec2.className="p s12";sec2.id="sec-matriz";sec2.setAttribute("aria-label","Matriz sector por autonomía");
    sec2.innerHTML=`<div class="ph"><span class="num" style="color:var(--infra)">CX</span><h2>Matriz sector × autonomía</h2><span class="sub">en qué sectores la IA ya pasó de asistir a decidir · toca una celda</span></div><div class="pb"><div class="xm-mx" id="xmmx"></div><div id="xmmxl"></div></div>`;
    const ref=pC.querySelector("section.p:not(.xlede)");if(ref){ref.after(sec);sec.after(sec2);}else{pC.appendChild(sec);pC.appendChild(sec2);}
    const st={v:"latam",sec:"",pais:null,celda:null};
    const filtrados=()=>CASOS.filter(c=>!st.sec||c.sector===st.sec);
    const cuenta=()=>{const m={};filtrados().forEach(c=>{m[c.pais]=(m[c.pais]||0)+1;});return m;};
    const ramp=n=>!n?"#1a2330":n>=40?"#f2a33a":n>=15?"#d98b2e":n>=6?"#a86d2c":n>=3?"#7a5428":"#55402a";
    const lista=(xs,tit)=>`<div class="xm-lt"><b>${esc(tit)}</b> <small>${xs.length} casos</small></div><div class="xm-list">${xs.slice(0,40).map(c=>`<button data-id="${esc(c.id)}"><small>${esc(NP[c.pais]||c.pais)} · ${esc(c.sector)} · ${esc(c.aal||"")} · evid. ${esc(c.evidencia)}</small>${esc(c.titulo)}</button>`).join("")}</div>`;
    const wire=el=>el.querySelectorAll("button[data-id]").forEach(b=>b.onclick=()=>window.CASOsel&&window.CASOsel(b.dataset.id));
    function lado(){const m=cuenta(),R=Object.entries(m).filter(([k])=>XISO[k]).sort((a,b)=>b[1]-a[1]);const xs=st.pais?filtrados().filter(c=>c.pais===st.pais):[];
      $("#xmcass").innerHTML=(st.pais?lista(xs,NP[st.pais]||st.pais)+`<button class="xm-back">← ranking de países</button>`:`<div class="xm-leg">${[[40,"40+"],[15,"15–39"],[6,"6–14"],[3,"3–5"],[1,"1–2"]].map(([n,l])=>`<span><i style="background:${ramp(n)}"></i>${l}</span>`).join("")}</div><div class="xm-rk"><b>Casos por país${st.sec?" · "+esc(st.sec):""}</b>${R.map(([k,n],i)=>`<button data-c="${k}"><span>${i+1}</span>${esc(NP[k]||k)}<b style="color:var(--infra)">${n}</b></button>`).join("")}</div>${(m.GLB||0)+(m.MULTI||0)?`<p class="cs-note">${(m.GLB||0)+(m.MULTI||0)} casos globales o multinacionales no aparecen en el mapa.</p>`:""}`);
      $("#xmcass").querySelectorAll("button[data-c]").forEach(b=>b.onclick=()=>{st.pais=b.dataset.c;lado();});const bk=$("#xmcass").querySelector(".xm-back");if(bk)bk.onclick=()=>{st.pais=null;lado();};wire($("#xmcass"));}
    function pintar(fc){const box=$("#xmcas"),t=tipEl(box),m=cuenta();
      xMapa(box,fc,{vista:VISTAS[st.v][1],fill:c=>ramp(m[c]),stroke:c=>c===st.pais?"#ffd34d":"",label:c=>m[c]?{t:String(m[c]),r:m[c]>=40?17:m[c]>=10?14:11}:null,
        onHover:(c,e)=>{if(!c||!m[c]){t.hidden=true;return;}const xs=filtrados().filter(x=>x.pais===c),A=xs.filter(x=>x.evidencia==="A").length;t.hidden=false;t.innerHTML=`<b>${esc(NP[c]||c)}</b>${xs.length} casos · ${A} con evidencia A<br><span style="color:var(--dim)">${esc([...new Set(xs.map(x=>x.sector))].slice(0,8).join(" · "))}</span>`;mover(t,e,box.parentElement);},
        onClick:c=>{if(m[c]){st.pais=c;lado();pintar(fc);}}});lado();}
    let FC=null;
    sec.querySelector(".xm-v").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.v=b.dataset.v;sec.querySelectorAll(".xm-v button").forEach(x=>x.setAttribute("aria-pressed",x===b));FC&&pintar(FC);};
    sec.querySelector("#xmcsec").onchange=e=>{st.sec=e.target.value;st.pais=null;FC?pintar(FC):lado();};
    lado();cuando(sec,()=>xGeoLoad().then(fc=>{FC=fc;pintar(fc);}).catch(()=>falla($("#xmcas"))));
    // matriz (sin dependencias externas)
    function matriz(){const cnt={},tot={};let mx=1;CASOS.forEach(c=>{const k=c.sector+"|"+c.autonomia;cnt[k]=(cnt[k]||0)+1;tot[c.sector]=(tot[c.sector]||0)+1;mx=Math.max(mx,cnt[k]);});
      const rows=SECS.filter(s=>tot[s.id]).sort((a,b)=>{const av=x=>(cnt[x.id+"|condicional"]||0)+(cnt[x.id+"|alta"]||0);return av(b)-av(a)||tot[b.id]-tot[a.id];});
      $("#xmmx").innerHTML=`<table class="xm-t"><thead><tr><th>Sector</th>${AUT.map(([k,l,n])=>`<th>${n}<small>${l}</small></th>`).join("")}<th>Total</th><th>% autónomo<small>L3 + L4</small></th></tr></thead><tbody>${rows.map(s=>{const au=(cnt[s.id+"|condicional"]||0)+(cnt[s.id+"|alta"]||0),pc=Math.round(au/tot[s.id]*100);
        return `<tr><td>${esc(s.id)} · ${esc(s.nombre)}</td>${AUT.map(([k],j)=>{const n=cnt[s.id+"|"+k]||0,a=n/mx,hue=[200,170,40,15][j];return `<td><button class="xm-cell${st.celda===s.id+"|"+k?" on":""}" data-k="${s.id}|${k}" ${n?"":"disabled"} style="background:${n?`hsla(${hue},85%,58%,${(.12+a*.75).toFixed(2)})`:"transparent"}">${n||""}</button></td>`;}).join("")}<td>${tot[s.id]}</td><td><span class="xm-pc"><i style="width:${pc}%"></i></span>${pc} %</td></tr>`;}).join("")}</tbody></table>
        <p class="cs-note">Autonomía según el AOF: L1 asistida (la persona decide), L2 parcial, L3 condicional (el agente actúa y la persona supervisa) y L4 alta. Las filas se ordenan por el número de casos L3 + L4.</p>`;
      $("#xmmx").querySelectorAll("button.xm-cell").forEach(b=>b.onclick=()=>{st.celda=st.celda===b.dataset.k?null:b.dataset.k;matriz();
        const [s,a]=(st.celda||"|").split("|");$("#xmmxl").innerHTML=st.celda?lista(CASOS.filter(c=>c.sector===s&&c.autonomia===a),`${s} · ${AUT.find(x=>x[0]===a)[2]}`):"";wire($("#xmmxl"));});}
    matriz();}
}
