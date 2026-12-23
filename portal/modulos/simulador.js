/* ================= SIMULADOR 3D NARRADO (iteración 18): la IA explicada capa por capa, como un gemelo digital ================= */
function simulador(D){
  const sec=document.getElementById("sec-sim");if(!sec)return;
  const host=document.getElementById("simv"),CAPAS=(typeof XATLAS!=="undefined"?XATLAS.capas:[])||[];
  const HUE=c=>(CAPAS[c]&&CAPAS[c].hue)||"#8c939b",NOM=c=>(CAPAS[c]&&CAPAS[c].name)||("Capa "+c);
  const CAP=[
    {k:"pila",c:null,t:"La pila agéntica",cam:[30,1.18,.5,7.6],n:"Un sistema agéntico es una pila de catorce capas. Abajo están los transistores y las redes de GPUs; en medio, el transformer que se entrena con datos y se ajusta con refuerzo; arriba, los agentes, los enjambres y los bucles que mejoran su propio código. Cada capa depende de la de abajo."},
    {k:"silicio",c:[0,1,2],t:"Silicio, redes y kernels",cam:[17,.9,1.0,1.3],n:"Todo empieza en el chip: miles de núcleos multiplican matrices mientras la memoria HBM les entrega datos. El límite casi nunca es el cálculo, sino mover los datos a tiempo. Varias GPUs se unen por enlaces de alta velocidad para entrenar un solo modelo."},
    {k:"transformer",c:[6],t:"El transformer: atención y expertos",cam:[17,.6,1.0,7.5],n:"Cada palabra se convierte en un token. La atención decide cuánto mira cada token a los anteriores: los arcos más gruesos pesan más. Luego un enrutador envía cada token solo a dos de muchos expertos; así el modelo crece en conocimiento sin crecer en costo por respuesta."},
    {k:"pre",c:[7],t:"Pre-entrenamiento: comprimir el conocimiento",cam:[18,.75,1.0,8.6],n:"El pre-entrenamiento lee billones de tokens y ajusta los pesos para predecir el siguiente. La curva de pérdida baja de forma predecible con más datos y más cómputo: son las leyes de escala."},
    {k:"post",c:[8,9],t:"Refuerzo y razonamiento",cam:[16,.7,1.0,10.2],n:"Después, el modelo aprende de recompensas. Genera varias respuestas, un verificador o una preferencia humana las califica, y el modelo se acerca a las buenas. Así aprende a razonar paso a paso antes de responder."},
    {k:"inferencia",c:[10],t:"Inferencia: servir a millones",cam:[16,.8,1.0,11.4],n:"En producción, las peticiones se agrupan en lotes y cada conversación guarda su memoria de atención, la caché KV. Técnicas como la cuantización y la decodificación especulativa abaratan cada respuesta."},
    {k:"agente",c:[11],t:"El agente: un bucle con herramientas",cam:[17,.62,1.0,12.6],n:"Un agente es un modelo dentro de un bucle: percibe, planifica, actúa con herramientas, observa el resultado y recuerda. Las herramientas se conectan con protocolos estándar como MCP: navegador, código, datos y APIs."},
    {k:"multi",c:[12],t:"Enjambres: muchos agentes, un objetivo",cam:[19,.62,1.0,13.8],n:"Un orquestador divide el trabajo y lo reparte entre agentes especializados que se pasan mensajes y resultados. Protocolos como A2A permiten que agentes de distintos proveedores colaboren."},
    {k:"auto",c:[13],t:"Auto-mejora",cam:[17,.7,1.0,15.2],n:"En la cima, los agentes proponen cambios a su propio código o a sus algoritmos, los evalúan y conservan solo lo que mejora la métrica. Es la frontera de 2025 y 2026, y donde más importan la evaluación y el control."},
    {k:"aof",c:null,t:"AOF: llevarlo a la organización",cam:[21,1.0,.1,4.6],n:"El framework AOF traduce todo esto a la empresa: cada proceso sube por niveles de autonomía, de manual a autónomo, solo cuando la evidencia, los controles y los indicadores lo justifican. La escalera muestra procesos reales subiendo de nivel."}];
  const st={i:0,auto:false,narrar:false,listo:false};
  sec.querySelector(".xsim-ui").innerHTML=`<div class="xs-k" id="simk"></div><h3 id="simt"></h3><p id="simn"></p>
    <div class="xs-row"><button class="xbtn" data-a="prev" aria-label="Capítulo anterior">◀</button><button class="xbtn pri" data-a="auto">▶ Reproducir</button><button class="xbtn" data-a="next" aria-label="Capítulo siguiente">▶▏</button><button class="xbtn" data-a="voz" aria-pressed="false">🔈 Narrar</button></div>
    <div class="xs-dots">${CAP.map((c,i)=>`<button data-i="${i}" title="${esc(c.t)}" aria-label="${esc(c.t)}"></button>`).join("")}</div>
    <form class="xs-ask" hidden><input placeholder="Pregúntale a Claude sobre esta escena…" aria-label="Pregunta sobre la escena"><button class="xbtn">Preguntar</button></form><div class="xs-ans" hidden></div>`;
  const ui=sec.querySelector(".xsim-ui");
  // ---- voz: Claude (capacidad tts) o la voz del navegador
  let tts=null,muestra=null;
  (async()=>{try{if(window.claude&&window.claude.use){tts=await window.claude.use("tts");muestra=await window.claude.use("sample");}}catch(e){}if(muestra)ui.querySelector(".xs-ask").hidden=false;})();
  function hablar(txt){if(!st.narrar)return;if(tts){tts.speak(txt,{language:"es"}).catch(()=>{});return;}
    if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang="es-ES";const v=speechSynthesis.getVoices().find(v=>/^es/i.test(v.lang));if(v)u.voice=v;u.rate=1.02;speechSynthesis.speak(u);}}
  function callar(){try{tts&&tts.stop();}catch(e){}if(window.speechSynthesis)speechSynthesis.cancel();}
  ui.querySelector(".xs-ask").onsubmit=async e=>{e.preventDefault();const q=ui.querySelector(".xs-ask input").value.trim();if(!q||!muestra)return;const a=ui.querySelector(".xs-ans");a.hidden=false;a.textContent="Pensando…";const C=CAP[st.i];
    try{const r=await muestra(`Eres el narrador del simulador de IA del portal ADN. Escena: «${C.t}». Lo que muestra: ${C.n}\nResponde en español, en 4-6 frases claras para una exposición ante directivos, sin markdown. Si algo es posterior a tu fecha de corte, dilo.\nPregunta: ${q}`,{cache:false,onText:({text})=>{a.textContent=text;}});a.textContent=r.text;hablar(r.text);}
    catch(err){a.textContent=err&&err.code==="not_granted"?"Permiso denegado para consultar a Claude.":"No se pudo obtener respuesta ahora.";}};
  ui.onclick=e=>{const b=e.target.closest("button");if(!b||b.closest("form"))return;
    if(b.dataset.i)ir(+b.dataset.i);else if(b.dataset.a==="prev")ir(st.i-1);else if(b.dataset.a==="next")ir(st.i+1);
    else if(b.dataset.a==="auto"){st.auto=!st.auto;b.textContent=st.auto?"❚❚ Pausar":"▶ Reproducir";if(st.auto)programar();else clearTimeout(st.tm);}
    else if(b.dataset.a==="voz"){st.narrar=!st.narrar;b.setAttribute("aria-pressed",st.narrar);b.textContent=st.narrar?"🔊 Narrando":"🔈 Narrar";if(st.narrar)hablar(CAP[st.i].n);else callar();}};
  function programar(){clearTimeout(st.tm);if(!st.auto)return;st.tm=setTimeout(()=>{ir((st.i+1)%CAP.length);programar();},Math.max(12000,CAP[st.i].n.length*68));}
  function textos(){const C=CAP[st.i];$("#simk").textContent=`Capítulo ${st.i+1} de ${CAP.length}`+(C.c?` · ${C.c.map(c=>"L"+c).join(" · ")}`:"");$("#simt").textContent=C.t;$("#simn").textContent=C.n;
    ui.querySelectorAll(".xs-dots button").forEach((b,i)=>b.setAttribute("aria-current",i===st.i));ui.querySelector(".xs-ans").hidden=true;}
  let motor=null;
  function ir(i){st.i=(i+CAP.length)%CAP.length;textos();if(motor)motor.escena(st.i);callar();hablar(CAP[st.i].n);if(st.auto)programar();}
  textos();
  const io=new IntersectionObserver(es=>{if(es[0].isIntersecting&&!st.listo){st.listo=true;io.disconnect();
    x3dLoad().then(()=>{motor=crearMotor();motor.escena(st.i);}).catch(()=>{host.innerHTML='<p class="x3off" style="height:100%">El simulador necesita WebGL y la biblioteca three.js (cdnjs).</p>';});}},{rootMargin:"100px"});io.observe(host);
  window.SIMir=i=>{tab("simulador");setTimeout(()=>ir(i),80);};

  function crearMotor(){const T=THREE,ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(2,devicePixelRatio||1));host.appendChild(ren.domElement);host.classList.add("grab");
    const sc=new T.Scene();sc.fog=new T.FogExp2(0x0a0c0f,.012);const cam=new T.PerspectiveCamera(42,1,.1,600);
    sc.add(new T.AmbientLight(0xdfe4ea,.65));const dl=new T.DirectionalLight(0xffffff,.8);dl.position.set(14,30,12);sc.add(dl);const fl=new T.DirectionalLight(0xc9d2dc,.45);fl.position.set(-12,10,20);sc.add(fl);
    const halo=xHalo(T),Y=c=>c*1.15;
    // suelo de rejilla tipo estudio 3D
    const grid=new T.GridHelper(80,40,0x2e353d,0x1a1f25);grid.position.y=-.6;sc.add(grid);
    // pila de capas: losas de vidrio con aristas
    const losas=[];for(let c=0;c<14;c++){const col=new T.Color(HUE(c));const g=new T.BoxGeometry(12,.26,7);
      const m=new T.Mesh(g,new T.MeshPhongMaterial({color:col,transparent:true,opacity:.1,shininess:90,specular:0x9aa3ad,depthWrite:false}));m.position.y=Y(c);sc.add(m);
      const ed=new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color:col,transparent:true,opacity:.45}));ed.position.y=Y(c);sc.add(ed);
      const lb=xTxt(T,`L${c} · ${NOM(c)}`,"",{h:.018,c1:"#cfd4da",fijo:true});lb.position.set(-6.4,Y(c),3.7);sc.add(lb);losas.push({m,ed,lb,y0:Y(c)});}
    // cámara y órbita
    const orb=xOrbit(T,cam,ren.domElement,{r:60,th:Math.PI/2-.9,ph:.6,min:6,max:120});
    function size(){const w=host.clientWidth,h=host.clientHeight;if(w<20||h<20)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=42*(w<600?1.35:1);if(w>900)cam.setViewOffset(w,h,-w*.14,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();comp&&comp.setSize(w,h);}
    let comp=null;new ResizeObserver(size).observe(host);size();
    if(xBloomOK())xBloomLoad().then(()=>{const w=host.clientWidth,h=host.clientHeight;const c=document.createElement("canvas");c.width=4;c.height=256;const g=c.getContext("2d"),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,"#0c1220");gr.addColorStop(1,"#07090c");g.fillStyle=gr;g.fillRect(0,0,4,256);sc.background=new T.CanvasTexture(c);
      comp=new T.EffectComposer(ren);comp.addPass(new T.RenderPass(sc,cam));comp.addPass(new T.UnrealBloomPass(new T.Vector2(w,h),.42,.45,.55));comp.setSize(w,h);}).catch(()=>{});
    // utilidades de escena
    let G=null,upd=null,t0=0;
    const esfera=(col,r=.25,y=0)=>{const m=new T.Mesh(new T.SphereGeometry(r,20,14),new T.MeshPhongMaterial({color:col,emissive:col,emissiveIntensity:.35,shininess:80}));m.position.y=y;return m;};
    const brillo=(col,s=1.2)=>{const h=new T.Sprite(new T.SpriteMaterial({map:halo,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.45}));h.scale.set(s,s,1);return h;};
    const caja=(col,w,h,d,op=.9)=>new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshPhongMaterial({color:col,emissive:col,emissiveIntensity:.15,transparent:op<1,opacity:op,shininess:60}));
    const etiqueta=(txt,sub,col)=>xTxt(T,txt,sub||"",{h:.024,c1:col||"#e3e6ea",c2:"#8c939b",fijo:true});
    const linea=(a,b,col,op=.5)=>{const g=new T.BufferGeometry().setFromPoints([a,b]);return new T.Line(g,new T.LineBasicMaterial({color:col,transparent:true,opacity:op}));};
    const curva=(a,b,alto,col,op)=>{const m=a.clone().add(b).multiplyScalar(.5);m.y+=alto;const c=new T.QuadraticBezierCurve3(a,m,b);const g=new T.BufferGeometry().setFromPoints(c.getPoints(32));const l=new T.Line(g,new T.LineBasicMaterial({color:col,transparent:true,opacity:op}));l.userData.c=c;return l;};
    const en=(o,p)=>{o.position.copy(p);return o;},V=(x,y,z)=>new T.Vector3(x,y,z),GOLD=0xd4b483,STEEL=0x86a9c8,OK=0x6fb894,BAD=0xc77a52;
    const ESC={
      pila(g){losas.forEach((L,c)=>{L.anim={y:L.y0-14-c*1.5};});return t=>{losas.forEach((L,c)=>{const k=Math.min(1,Math.max(0,(t-c*.12)/1.1)),e=1-Math.pow(1-k,3);const y=L.y0+(-16)*(1-e);L.m.position.y=L.ed.position.y=y;L.lb.position.y=y;});};},
      silicio(g){const y0=Y(0)+.3;const cores=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++){const d=caja(0x9a5b2c,1.1,.25,1.1,.95);d.position.set(-3+i*1.6,y0,-2.4+j*1.6);g.add(d);cores.push(d);}
        const hbm=[];[-5.4,5.4].forEach(x=>{for(let k=0;k<3;k++){const h=caja(0xc39248,.7,1.2,.9);h.position.set(x,y0+.5,-1.8+k*1.8);g.add(h);hbm.push(h);}});
        const pk=[];for(let n=0;n<26;n++){const p=esfera(GOLD,.09);g.add(p);pk.push({p,a:hbm[n%hbm.length].position.clone(),b:cores[n%cores.length].position.clone(),o:Math.random()});}
        const y1=Y(1)+.4,nodos=[];for(let i=0;i<6;i++){const a=i/6*6.283;const n=caja(0xa87531,1.2,.5,1.2);n.position.set(Math.cos(a)*4,y1,Math.sin(a)*2.6);g.add(n);nodos.push(n);}
        const pul=[];nodos.forEach((n,i)=>{const m=nodos[(i+1)%6];g.add(linea(n.position,m.position,0xa87531,.6));const p=esfera(0xe9d7b4,.1);g.add(p);pul.push({p,a:n.position,b:m.position});});
        g.add(en(etiqueta("HBM → núcleos","el cuello de botella es mover datos"),V(0,y0+1.9,0)));g.add(en(etiqueta("NVLink / red","las GPUs entrenan juntas"),V(0,y1+1.4,0)));
        return t=>{pk.forEach(q=>{const k=((t*.6+q.o)%1);q.p.position.lerpVectors(q.a,q.b,k);q.p.position.y+=Math.sin(k*Math.PI)*.8;});pul.forEach((q,i)=>{const k=(t*.5+i/6)%1;q.p.position.lerpVectors(q.a,q.b,k);});cores.forEach((c,i)=>c.material.emissiveIntensity=.15+.5*Math.max(0,Math.sin(t*3+i)));};},
      transformer(g){const y=Y(6)+1.1,pal=["Los","agentes","usan","herramientas","para","actuar"],tk=pal.map((w,i)=>{const s=esfera(STEEL,.32);s.position.set(-5+i*2,y,1.5);g.add(s);const l=etiqueta(w,"",'#e3e6ea');l.position.set(-5+i*2,y+.75,1.5);g.add(l);return s;});
        const arcos=[];for(let i=1;i<tk.length;i++)for(let j=0;j<i;j++){const c=curva(tk[i].position,tk[j].position,.6+(i-j)*.45,GOLD,.2);g.add(c);arcos.push({c,i,j});}
        const exp=[];for(let e=0;e<8;e++){const b=caja(0x1f8f86,1,.7,.7,.85);b.position.set(-4.9+e*1.4,y-.2,-2.2);g.add(b);exp.push(b);}
        const rut=[linea(V(0,0,0),V(0,0,0),OK,.9),linea(V(0,0,0),V(0,0,0),OK,.9)];rut.forEach(r=>g.add(r));
        g.add(en(etiqueta("Atención","cada token mira a los anteriores"),V(0,y+3.6,1.5)));g.add(en(etiqueta("Expertos (MoE)","solo 2 de 8 se activan"),V(0,y+1,-3.4)));
        return t=>{const foco=1+Math.floor(t/1.6)%(tk.length-1);arcos.forEach(a=>{const w=a.i===foco?(.25+.75*Math.abs(Math.sin(a.j*1.7+t))):.05;a.c.material.opacity=w;});tk.forEach((s,i)=>s.material.emissiveIntensity=i===foco?.9:.25);
          const e1=(foco*3)%8,e2=(foco*5+1)%8;[e1,e2].forEach((e,k)=>{const r=rut[k],p=r.geometry.attributes.position;p.setXYZ(0,tk[foco].position.x,tk[foco].position.y,tk[foco].position.z);p.setXYZ(1,exp[e].position.x,exp[e].position.y,exp[e].position.z);p.needsUpdate=true;});
          exp.forEach((b,i)=>b.material.emissiveIntensity=(i===e1||i===e2)?.8:.1);};},
      pre(g){const y=Y(7)+1,mod=caja(0x26809e,2.4,1.6,2.4,.9);mod.position.set(2.6,y+.3,0);g.add(mod);const lb=etiqueta("Modelo","pesos que se ajustan");lb.position.set(2.6,y+1.7,0);g.add(lb);
        const dat=[];for(let n=0;n<60;n++){const b=caja(0xcfd4da,.18,.1,.12,.9);g.add(b);dat.push({b,o:Math.random(),x:-6+Math.random()*2,z:-2+Math.random()*4});}
        const pts=[];for(let k=0;k<=60;k++){const x=-5.5+k*.18,l=.4+3.2*Math.pow(1+k*.25,-.6);pts.push(V(x,y+l-1,-3));}const lc=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:GOLD}));g.add(lc);
        const l2=etiqueta("Pérdida ↓","ley de escala: baja con más datos y cómputo");l2.position.set(-2.5,y+3,-3);g.add(l2);
        return t=>{dat.forEach(d=>{const k=(t*.35+d.o)%1;d.b.position.set(d.x+(2.6-d.x)*k,y+2.4-k*2+Math.sin(k*3.14)*.6,d.z*(1-k));});const n=Math.min(61,Math.floor((t%9)/9*61)+2);lc.geometry.setDrawRange(0,n);mod.rotation.y=t*.15;};},
      post(g){const y=Y(8)+1.2,pol=esfera(0x3a6fb0,.55);pol.position.set(0,y,0);g.add(pol);g.add(en(brillo(0x3a6fb0,2.6),pol.position.clone()));
        const l=etiqueta("Política (el modelo)","genera, recibe recompensa, mejora");l.position.set(0,y+1.3,0);g.add(l);
        const ram=[];for(let i=0;i<6;i++){const a=-Math.PI/2+i/5*Math.PI;const p=V(Math.cos(a)*4.6,y+1.4+Math.sin(i)*.4,Math.sin(a)*2.4);const c=curva(pol.position,p,.8,0xcfd4da,.35);g.add(c);const s=esfera(0x8c939b,.22);s.position.copy(p);g.add(s);ram.push({s,c,bueno:i%2===0||i===5});}
        const yb=Y(9)+1.4;const arbol=[];for(let k=0;k<4;k++){const s=esfera(0x5361b5,.14);s.position.set(-4+k*1.3,yb+(k%2)*.5,3.2);g.add(s);arbol.push(s);if(k)g.add(linea(arbol[k-1].position,s.position,0x5361b5,.7));}
        const l2=etiqueta("Cadena de pensamiento","razona paso a paso");l2.position.set(-2,yb+1.3,3.2);g.add(l2);
        return t=>{const fase=(t%6)/6;ram.forEach((r,i)=>{const on=fase>.25+i*.05;r.s.material.color.setHex(on?(r.bueno?OK:BAD):0x8c939b);r.s.material.emissive.setHex(on?(r.bueno?OK:BAD):0x333333);r.c.material.opacity=on&&r.bueno&&fase>.7?.9:.3;});pol.scale.setScalar(1+(fase>.75?.12*Math.sin((fase-.75)*25):0));arbol.forEach((s,k)=>s.material.emissiveIntensity=((t*1.5)%4)>k?.9:.1);};},
      inferencia(g){const y=Y(10)+.9,mod=caja(0x3a6fb0,2,1.4,2,.9);mod.position.set(3,y+.2,0);g.add(mod);
        const req=[];for(let n=0;n<10;n++){const b=caja(STEEL,.5,.5,.5);g.add(b);req.push({b,o:n/10});}
        const kv=[];for(let c=0;c<5;c++){const col=[];for(let k=0;k<8;k++){const b=caja(GOLD,.5,.18,.5,.85);b.position.set(-2+c*.8,y-.25+k*.22,-2.8);b.visible=false;g.add(b);col.push(b);}kv.push(col);}
        g.add(en(etiqueta("Lote de peticiones","se procesan juntas"),V(-3,y+1.8,0)));g.add(en(etiqueta("Caché KV","memoria de cada conversación"),V(-.4,y+2.4,-2.8)));
        return t=>{req.forEach(r=>{const k=(t*.25+r.o)%1;r.b.position.set(-7+k*10,y,Math.sin(r.o*20)*.9);r.b.visible=k<.98;});kv.forEach((col,c)=>{const h=Math.floor(((t*2+c*1.7)%10));col.forEach((b,k)=>b.visible=k<h);});};},
      agente(g){const y=Y(11)+1.4,R=3.6,EST=["Percibir","Planificar","Actuar","Observar","Recordar"];
        const tor=new T.Mesh(new T.TorusGeometry(R,.05,8,120),new T.MeshBasicMaterial({color:0x2f8f86,transparent:true,opacity:.6}));tor.rotation.x=Math.PI/2;tor.position.y=y;g.add(tor);
        const est=EST.map((n,i)=>{const a=i/EST.length*6.283-Math.PI/2;const s=esfera(0x2f8f86,.34);s.position.set(Math.cos(a)*R,y,Math.sin(a)*R);g.add(s);const l=etiqueta(n,"");l.position.set(Math.cos(a)*(R+1.1),y+.4,Math.sin(a)*(R+1.1));g.add(l);return s;});
        const nuc=esfera(GOLD,.6);nuc.position.set(0,y,0);g.add(nuc);g.add(en(brillo(GOLD,2.4),nuc.position.clone()));const ln=etiqueta("Modelo","el razonamiento central");ln.position.set(0,y+1.1,0);g.add(ln);
        const pul=esfera(0xe9d7b4,.18);g.add(pul);g.add(Object.assign(brillo(0xe9d7b4,1.3),{name:"ph"}));
        const dir=V(est[2].position.x,0,est[2].position.z).normalize(),tg=V(-dir.z,0,dir.x),base=est[2].position.clone().addScaledVector(dir,-.6).add(V(0,1.9,0));const herr=["Navegador","Código","Datos","API"].map((n,i)=>{const p=base.clone().addScaledVector(tg,-2.4+i*1.6);const b=caja(STEEL,.7,.45,.45);b.position.copy(p);g.add(b);const l=etiqueta(n,"");l.position.copy(p).add(V(0,.55,0));g.add(l);const ln=linea(est[2].position,p,STEEL,.15);g.add(ln);return {b,ln};});
        const mcp=etiqueta("MCP","protocolo de herramientas");mcp.position.copy(base).add(V(0,1.3,0));g.add(mcp);
        const mem=caja(0x8b7cf6,.9,.2,.9);mem.position.copy(est[4].position).add(V(-1.2,-.6,0));g.add(mem);
        return t=>{const a=(t*.55)%6.283-Math.PI/2;pul.position.set(Math.cos(a)*R,y,Math.sin(a)*R);g.getObjectByName("ph").position.copy(pul.position);const i=Math.floor(((a+Math.PI/2)/6.283)*5+.5)%5;
          est.forEach((s,k)=>s.material.emissiveIntensity=k===i?.9:.2);herr.forEach((h,k)=>{const on=i===2&&k===Math.floor(t*1.5)%4;h.ln.material.opacity=on?.95:.12;h.b.material.emissiveIntensity=on?.8:.1;});mem.scale.y=1+((t*.3)%3);};},
      multi(g){const y=Y(12)+1.3,orq=esfera(GOLD,.6);orq.position.set(0,y,0);g.add(orq);g.add(en(brillo(GOLD,2.6),orq.position.clone()));const lo=etiqueta("Orquestador","divide y asigna");lo.position.set(0,y+1.1,0);g.add(lo);
        const ROL=["Investigador","Programador","Revisor","Analista","Redactor"],ag=ROL.map((n,i)=>{const a=i/5*6.283;const s=esfera(0x3f6fb5,.38);s.position.set(Math.cos(a)*4.6,y+Math.sin(i*2)*.5,Math.sin(a)*3);g.add(s);g.add(linea(orq.position,s.position,0x3f6fb5,.25));const l=etiqueta(n,"");l.position.copy(s.position).add(V(0,.75,0));g.add(l);return s;});
        const ms=[];for(let n=0;n<7;n++){const p=esfera(0xe9d7b4,.12);g.add(p);ms.push({p,o:n/7});}
        return t=>{ms.forEach((m,n)=>{const k=(t*.45+m.o)%1,a=Math.floor(t*.45+m.o+n)%5,b=(a+2)%5;const ida=k<.5;const A=ida?orq.position:ag[a].position,B=ida?ag[a].position:(n%3===0?ag[b].position:orq.position);m.p.position.lerpVectors(A,B,(k%.5)*2);});ag.forEach((s,i)=>s.material.emissiveIntensity=.25+.5*Math.max(0,Math.sin(t*2+i)));};},
      auto(g){const y=Y(13)+.4,pts=[];for(let k=0;k<=200;k++){const a=k/200*6.283*3;pts.push(V(Math.cos(a)*2.6,y+k/200*3.4,Math.sin(a)*2.6));}const hel=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x9d97c8,transparent:true,opacity:.7}));g.add(hel);
        const p=esfera(0xe9d7b4,.22);g.add(p);g.add(Object.assign(brillo(0xe9d7b4,1.5),{name:"ph"}));const bar=caja(OK,.6,1,.6);bar.position.set(4.4,y,0);g.add(bar);const lb=etiqueta("Métrica","solo se conserva lo que mejora");lb.position.set(4.4,y+4.4,0);g.add(lb);
        const lv=etiqueta("versión n → n+1","propone, evalúa, conserva");lv.position.set(0,y+4.2,0);g.add(lv);
        return t=>{const k=(t*.12)%1,a=k*6.283*3;p.position.set(Math.cos(a)*2.6,y+k*3.4,Math.sin(a)*2.6);g.getObjectByName("ph").position.copy(p.position);const h=.4+Math.floor(k*8)*.4;bar.scale.y=h;bar.position.y=y+h/2;};},
      aof(g){const x0=11,niv=["AAL 0 · Manual","AAL 1 · Asistido","AAL 2 · Parcial","AAL 3 · Condicional","AAL 4 · Alto","AAL 5 · Autónomo"],esc=niv.map((n,i)=>{const b=caja(i<3?0x59616a:i<5?0xc39248:OK,3,.3,3,.9);b.position.set(x0+i*.4,i*1.6,0);g.add(b);const l=etiqueta(n,"");l.position.set(x0+i*.4+2.6,i*1.6+.3,1.6);g.add(l);return b;});
        const PRO=[["Atención al cliente",3],["Facturación",2],["Mantenimiento predictivo",4]],pr=PRO.map(([n,m],i)=>{const s=caja(GOLD,.5,.5,.5);g.add(s);const l=etiqueta(n,"");g.add(l);return {s,l,m,o:i*.33};});
        return t=>{pr.forEach(q=>{const k=((t*.08+q.o)%1),lvl=Math.min(q.m,Math.floor(k*(q.m+1.5)));const z=-.9+PRO.findIndex(x=>x[0]===q.l.userData)*.9;q.s.position.set(x0+lvl*.4,lvl*1.6+.45,(q.o*3-1)*1.1);q.l.position.copy(q.s.position).add(V(0,.75+q.o*.9,0));});};},
    };
    function escena(i){if(G){sc.remove(G);G.traverse(o=>{o.geometry&&o.geometry.dispose();});}G=new T.Group();sc.add(G);const C=CAP[i];
      losas.forEach((L,c)=>{const on=!C.c||C.c.includes(c);L.m.material.opacity=C.c?(on?.28:.04):.12;L.ed.material.opacity=C.c?(on?.95:.12):.5;L.lb.material.opacity=C.c?(on?1:0):.9;L.lb.visible=!C.c||on;if(C.k!=="pila"){L.m.position.y=L.ed.position.y=L.lb.position.y=L.y0;}});
      upd=(ESC[C.k]||(()=>null))(G);t0=performance.now();const [r,ph,thOff,ty]=C.cam;orb.fly(new T.Vector3(C.k==="aof"?12:0,ty,0),r,Math.PI/2-thOff,ph);}
    xLoop(host,(dt,t)=>{const s=(performance.now()-t0)/1000;upd&&upd(s);orb.update(dt);if(comp)comp.render();else ren.render(sc,cam);});
    return {escena};}
}
