/* ================= SELECTOR DE PALETA (iteración 19) ================= */
function paleta(){
  const P=[["acero","Acero azul","sobrio, tecnológico · por defecto",["#070b12","#101a28","#5aa7f0","#b5d6f6"]],
           ["marino","Marino institucional","gobierno y banca",["#050d1f","#0e1e3c","#22b8e6","#a8e6f8"]],
           ["grafito","Grafito y champán","editorial, cálido",["#0a0c0f","#161a1f","#d4b483","#e9d7b4"]],
           ["titanio","Titanio y cobre","industrial, minería",["#0b0c0e","#191c20","#d9895b","#f2c6a8"]]];
  const act=document.documentElement.dataset.paleta||"acero",tools=document.querySelector(".xbar .xtools");if(!tools)return;
  const w=document.createElement("div");w.className="xpal-btn";
  w.innerHTML=`<button class="xbtn" aria-haspopup="true" aria-expanded="false" title="Cambiar la paleta de colores">◐ <span class="xlbl">Paleta</span></button><div class="xpalm" hidden role="menu"><small>Paleta de colores · se recuerda en este navegador</small>${P.map(([k,n,d,c])=>`<button role="menuitemradio" data-p="${k}" aria-pressed="${k===act}"><i>${c.map(x=>`<b style="background:${x}"></b>`).join("")}</i><span>${n}<small>${d}</small></span></button>`).join("")}</div>`;
  tools.insertBefore(w,tools.firstChild);
  const b=w.querySelector(".xbtn"),m=w.querySelector(".xpalm");
  b.onclick=e=>{e.stopPropagation();m.hidden=!m.hidden;b.setAttribute("aria-expanded",!m.hidden);};
  document.addEventListener("click",e=>{if(!w.contains(e.target)){m.hidden=true;b.setAttribute("aria-expanded",false);}});
  m.querySelectorAll("[data-p]").forEach(x=>x.onclick=()=>{const k=x.dataset.p;if(k===act){m.hidden=true;return;}try{localStorage.setItem("x_paleta",k);}catch(e){}
    document.documentElement.dataset.paleta=k;location.reload();});
}
