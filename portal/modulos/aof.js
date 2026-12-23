/* ================= AOF legible (iteración 19): marco en bandas y escalera de autonomía ================= */
function aofMarco(A,ir,N){
  const C=Object.fromEntries(A.componentes.map(c=>[c.codigo,c]));
  const BANDAS=[["Estrategia y valor","qué hacemos y cómo medimos",["eAOM","AKM"]],["Operación del agente","cómo nace, trabaja y cuánta autonomía tiene",["ALC","AAL"]],
    ["Arquitectura y tecnología","con qué se construye",["ARA","AFM","AIM","AIC"]],["Gobierno y personas","riesgos, control y quién decide",["ARCS","PER"]]];
  return `<div class="am">${BANDAS.map(([t,s,cs],bi)=>`<section class="am-b" style="--n:${bi}"><header><b>${t}</b><small>${s}</small></header><div class="am-r" style="grid-template-columns:repeat(${cs.length},minmax(0,1fr))">${cs.filter(k=>C[k]).map(k=>{const c=C[k],n=N[k]||["",""];
    return `<button class="am-c" data-go="${ir[k]||"aof/inicio"}"><span class="am-k">${esc(k)}</span><span class="am-n trama">${esc(String(n[0]))}<small>${esc(n[1])}</small></span><b>${esc(c.nombre)}</b><span class="am-a">${esc(c.analogo||"")}</span><p>${esc(c.proposito||"")}</p><span class="am-go">Abrir →</span></button>`;}).join("")}</div></section>`).join("")}</div>`;}
function aofAAL(A,rows,cls){
  const tot26=rows.reduce((s,r)=>s+r[1],0)||1,tot28=rows.reduce((s,r)=>s+r[2],0)||1;
  const med=(i)=>rows.reduce((s,r)=>s+r[0]*r[i],0)/(i===1?tot26:tot28),mx=Math.max(1,...rows.flatMap(r=>[r[1],r[2]]));
  const NV=Object.fromEntries((A.aal||[]).map(a=>[a.nivel,a]));
  return `<div class="aal-h"><div class="trama"><span>Autonomía media 2026</span><b>L${med(1).toFixed(2).replace(".",",")}</b></div><div class="trama"><span>Objetivo 2028</span><b class="to">L${med(2).toFixed(2).replace(".",",")}</b></div><div class="trama"><span>Procesos L3 evaluados</span><b>${tot26}</b></div><p>Cada proceso del eAOM sube de nivel solo cuando la evidencia, los controles y los KPIs lo justifican. Las barras muestran cuántos procesos hay en cada nivel hoy y cuántos se prevén en 2028.</p></div>
  <div class="aal-esc">${rows.map(([n,a,b])=>{const L=NV["L"+n]||{};return `<div class="aal-s" style="--h:${28+n*14}%"><div class="aal-st"><span class="lv">L${n}</span><b>${esc(L.nombre||"")}</b><p>${esc(L.descripcion||"")}</p>
      <div class="aal-bars"><span><i style="width:${a/mx*100}%"></i><em>${a}</em><small>2026</small></span><span class="t28"><i style="width:${b/mx*100}%"></i><em>${b}</em><small>2028</small></span></div>
      ${L.ejemplo&&L.ejemplo!=="Ninguno"?`<small class="ej">Ej.: ${esc(L.ejemplo)}</small>`:""}</div></div>`;}).join("")}</div>
  <details class="aal-mx"><summary>Matriz de control · quién ejecuta cada función en cada nivel (H humano · H/A compartido · A agente)</summary><div class="tbl2"><table><thead><tr><th>Nivel</th>${A.aal_dimensiones.map(x=>`<th>${esc(x)}</th>`).join("")}<th>Horizonte</th><th>Controles</th></tr></thead><tbody>${A.aal.map(a=>`<tr><td><b>${a.nivel}</b> ${esc(a.nombre)}</td>${a.matriz.map(m=>`<td class="m${cls(m)}">${m}</td>`).join("")}<td>${esc(a.horizonte||"")}</td><td>${esc(a.controles)}</td></tr>`).join("")}</tbody></table></div></details>`;}
