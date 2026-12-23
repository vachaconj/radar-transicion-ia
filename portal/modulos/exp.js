/* ================= EXPERIENCIA POR CAPAS (iteración 11): 3D, navegación, buscador, recorrido, zoom ================= */
const XDOM=[
  {k:"pulso",n:"1",t:"Pulso",c:"--signal",q:"¿Cómo va la transición a la IA agéntica hoy?",d:"Índice ITA, radar de 45 indicadores oficiales, historia, sectores y exposición de tu ocupación.",tabs:["inicio","radar"]},
  {k:"consultoria",n:"2",t:"Consultoría",c:"--experiencia",q:"¿Qué hacer en cada país, sector y organización?",d:"Soberanía IA (instrumento ESIA), bitácora de casos de los 19 sectores y biblioteca de fuentes oficiales verificadas.",tabs:["soberania","casos","biblioteca"]},
  {k:"framework",n:"3",t:"Framework",c:"--agentes",q:"¿Cómo se diseña y opera una organización con agentes?",d:"AOF al estilo TM Forum: procesos, datos, aplicaciones, arquitectura, niveles de autonomía y KPIs.",tabs:["aof"]},
  {k:"ecosistema",n:"4",t:"Ecosistema",c:"--herramientas",q:"¿Quién mueve la frontera y con qué riesgos?",d:"Grafo vivo de tecnologías y repos, personas clave, riesgos ARCS y el pronóstico AI 2027 contrastado.",tabs:["mando","personas","arcs","futuro"]},
  {k:"atlas",n:"5",t:"Atlas",c:"--memoria",q:"¿Cómo se construye un sistema agéntico, del transistor al enjambre?",d:"Atlas de arquitectura agéntica: pila de 14 capas (L0–L13), cronología, currículo doctoral de 52 semanas, algoritmos, modelos, laboratorios, científicos, herramientas, skills, fuentes y tutor IA.",tabs:["linea","simulador","atlas"]}];
const XTAB={inicio:"Observatorio",radar:"Radar",soberania:"Soberanía IA",casos:"Casos por sector",biblioteca:"Biblioteca",aof:"Framework AOF",mando:"Centro de Mando",personas:"Personas",arcs:"Riesgos ARCS",futuro:"Pronóstico 2027",linea:"Línea de tiempo",simulador:"Simulador",atlas:"Atlas agéntico"};
const XORD=XDOM.flatMap(d=>d.tabs);const XATLAS={capas:[]};
const xdomDe=t=>XDOM.find(d=>d.tabs.includes(t))||XDOM[0];
const xnorm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const xnf=(v,d=1)=>v==null||isNaN(v)?"—":Number(v).toFixed(d).replace(".",",");
const xscol=s=>s==null?"#4a5768":s>=70?"#4ee0a0":s>=55?"#9be7c4":s>=45?"#8a97a8":s>=30?"#ffb98a":"#ff7a45";
const xanillo=s=>s==null?"Sin dato reciente":s>=70?"Acelera fuerte":s>=55?"Acelera":s>=45?"Ritmo normal":s>=30?"Frena":"Frena fuerte";
const xsafe=u=>/^https:\/\//.test(u||"")?u:"";
const XLS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function xspark(serie,{w=300,h=56,col="#ffd34d",log=false}={}){const p=(serie||[]).filter(x=>x[1]!=null&&(!log||x[1]>0)).slice(-60);if(p.length<2)return"";
  const ys=p.map(x=>log?Math.log10(x[1]):x[1]);let y0=Math.min(...ys),y1=Math.max(...ys);if(y1-y0<1e-9){y0-=1;y1+=1;}
  const X=k=>2+k/(p.length-1)*(w-4),Y=v=>h-3-(v-y0)/(y1-y0)*(h-8);const d=ys.map((v,k)=>`${k?"L":"M"}${X(k).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  const gid="xg"+Math.random().toString(36).slice(2,7);
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${X(p.length-1)},${h}L2,${h}Z" fill="url(#${gid})"/><path d="${d}" fill="none" stroke="${col}" stroke-width="1.6" vector-effect="non-scaling-stroke"/><circle cx="${X(p.length-1)}" cy="${Y(ys.at(-1))}" r="2.6" fill="${col}"/></svg>`;}

/* ---------- carga de three.js (cdnjs) con caída a 2D ---------- */
function x3dOK(){try{const c=document.createElement("canvas");return !!(window.WebGLRenderingContext&&(c.getContext("webgl")||c.getContext("experimental-webgl")));}catch(e){return false;}}
function x3dLoad(){if(window.THREE)return Promise.resolve(window.THREE);if(x3dLoad.p)return x3dLoad.p;
  x3dLoad.p=new Promise((ok,ko)=>{if(!x3dOK())return ko(new Error("sin WebGL"));const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";s.crossOrigin="anonymous";s.onload=()=>window.THREE?ok(window.THREE):ko(new Error("three"));s.onerror=()=>ko(new Error("no se pudo descargar three.js"));document.head.appendChild(s);});
  return x3dLoad.p;}
function xBloomLoad(){if(xBloomLoad.p)return xBloomLoad.p;const base="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/";
  const js=u=>new Promise((ok,ko)=>{const s=document.createElement("script");s.src=base+u;s.crossOrigin="anonymous";s.onload=ok;s.onerror=()=>ko(new Error(u));document.head.appendChild(s);});
  xBloomLoad.p=(async()=>{for(const f of["shaders/CopyShader.js","shaders/LuminosityHighPassShader.js","postprocessing/EffectComposer.js","postprocessing/RenderPass.js","postprocessing/ShaderPass.js","postprocessing/UnrealBloomPass.js"])await js(f);return THREE.UnrealBloomPass;})();
  xBloomLoad.p.catch(()=>{xBloomLoad.p=null;});return xBloomLoad.p;}
const xBloomOK=()=>!RM&&innerWidth>=900&&!matchMedia("(pointer:coarse)").matches;
function xHalo(T){if(xHalo.t)return xHalo.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.25,"rgba(255,255,255,.55)");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,64,64);return xHalo.t=new T.CanvasTexture(c);}
function xTxt(T,l1,l2,{h=.9,c1="#e6edf3",c2="#8a97a8",size=40,fijo=false}={}){const c=document.createElement("canvas"),g=c.getContext("2d");
  const f1=`700 ${size}px "Chakra Petch",Bahnschrift,sans-serif`,f2=`600 ${Math.round(size*.78)}px "JetBrains Mono",Consolas,monospace`;
  g.font=f1;const w1=g.measureText(l1).width;g.font=f2;const w2=l2?g.measureText(l2).width:0;
  c.width=Math.ceil(Math.max(w1,w2)+20);c.height=Math.ceil(size*(l2?2.15:1.25)+10);
  g.textAlign="center";g.textBaseline="top";g.shadowColor="rgba(0,0,0,.95)";g.shadowBlur=10;g.font=f1;g.fillStyle=c1;g.fillText(l1,c.width/2,5);
  if(l2){g.font=f2;g.fillStyle=c2;g.fillText(l2,c.width/2,size*1.18+5);}
  const t=new T.CanvasTexture(c);t.minFilter=T.LinearFilter;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:!fijo,sizeAttenuation:!fijo}));if(fijo)s.renderOrder=10;const k=h/(size*1.25);s.scale.set(c.width*k,c.height*k,1);return s;}
/* órbita propia: arrastre horizontal gira, pellizco o Ctrl+rueda acerca, auto-giro en reposo */
function xOrbit(T,cam,el,o){const S={r:o.r,th:o.th,ph:o.ph,R:o.r,TH:o.th,PH:o.ph,tg:new T.Vector3(),TG:new T.Vector3(),auto:!RM&&o.auto!==false,idle:0,min:o.min||6,max:o.max||80,moved:false,ptr:new Map(),pinch:0,onTap:null};
  const now=()=>performance.now();
  el.addEventListener("pointerdown",e=>{S.ptr.set(e.pointerId,[e.clientX,e.clientY]);S.moved=false;S.idle=now();S.down=[e.clientX,e.clientY];if(S.ptr.size===2){const [a,b]=[...S.ptr.values()];S.pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);}el.classList.add("grabbing");});
  el.addEventListener("pointermove",e=>{const p=S.ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];S.ptr.set(e.pointerId,[e.clientX,e.clientY]);S.idle=now();
    if(S.ptr.size===2){const [a,b]=[...S.ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(S.pinch){S.R=Math.max(S.min,Math.min(S.max,S.R*S.pinch/d));}S.pinch=d;S.moved=true;return;}
    if(Math.hypot(e.clientX-S.down[0],e.clientY-S.down[1])>4)S.moved=true;S.TH+=dx*.0065;S.PH=Math.max(.08,Math.min(1.48,S.PH-dy*.005));});
  const up=e=>{const tap=S.ptr.has(e.pointerId)&&!S.moved&&S.ptr.size===1;S.ptr.delete(e.pointerId);if(S.ptr.size<2)S.pinch=0;el.classList.remove("grabbing");if(tap&&S.onTap&&e.type==="pointerup")S.onTap(e);};
  el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")up(e);});
  el.addEventListener("wheel",e=>{if(!(e.ctrlKey||e.metaKey||S.focus))return;e.preventDefault();S.idle=now();S.R=Math.max(S.min,Math.min(S.max,S.R*Math.exp(e.deltaY*.0012)));},{passive:false});
  S.zoom=f=>{S.idle=now();S.R=Math.max(S.min,Math.min(S.max,S.R*f));};
  S.update=dt=>{if(S.auto&&now()-S.idle>3500&&!S.ptr.size)S.TH+=dt*.00005;const k=1-Math.exp(-dt/140);
    S.r+=(S.R-S.r)*k;S.th+=(S.TH-S.th)*k;S.ph+=(S.PH-S.ph)*k;S.tg.lerp(S.TG,k);
    cam.position.set(S.tg.x+S.r*Math.sin(S.ph)*Math.cos(S.th),S.tg.y+S.r*Math.cos(S.ph),S.tg.z+S.r*Math.sin(S.ph)*Math.sin(S.th));cam.lookAt(S.tg);};
  S.fly=(tg,r,th,ph)=>{S.TG.copy(tg);if(r!=null)S.R=r;if(th!=null){let d=th-S.TH;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;S.TH+=d;}if(ph!=null)S.PH=ph;S.idle=now();};
  return S;}
/* bucle compartido: solo dibuja lo visible */
function xLoop(host,frame){let vis=false,last=performance.now(),raf=0;
  const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting&&host.clientWidth>20;if(vis&&!raf){last=performance.now();raf=requestAnimationFrame(f);}},{threshold:.02});io.observe(host);
  function f(t){raf=0;if(!vis||document.hidden||host.clientWidth<20){vis=vis&&host.clientWidth>=20;if(document.hidden||host.clientWidth<20)setTimeout(()=>{if(!raf&&vis)raf=requestAnimationFrame(f);},400);return;}
    const dt=Math.min(64,t-last);last=t;frame(dt,t);raf=requestAnimationFrame(f);}
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&vis&&!raf){last=performance.now();raf=requestAnimationFrame(f);}});
  return {kick(){vis=host.clientWidth>20;if(!raf){last=performance.now();raf=requestAnimationFrame(f);}}};}

/* ================= RADAR 3D ================= */
function xRadar3D(host,R,opt={}){const T=THREE,SEC=Object.keys(R.sectores),n=SEC.length,span=2*Math.PI/n,a0=-Math.PI/2-span/2,RAD=10;
  const CAPCOL={"IA":"#5b8fc2","Economía":"#c39248","Civilización":"#55a183"};
  const rad=s=>(100-Math.max(0,Math.min(100,s)))/100*RAD,P=(r,a,y=0)=>new T.Vector3(r*Math.cos(a),y,r*Math.sin(a));
  const ren=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance",preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(2,devicePixelRatio||1));host.appendChild(ren.domElement);host.classList.add("grab");
  const sc=new T.Scene();sc.fog=new T.FogExp2(0x070a10,.016);const cam=new T.PerspectiveCamera(opt.fov||40,1,.1,500);
  sc.add(new T.AmbientLight(0xdfe4ea,.7));const dl=new T.DirectionalLight(0xffffff,.8);dl.position.set(12,26,8);sc.add(dl);const fl=new T.DirectionalLight(0xc9d2dc,.55);fl.position.set(-10,8,22);sc.add(fl);const pl=new T.PointLight(0xffd34d,1.4,26);pl.position.set(0,3,0);sc.add(pl);
  const halo=xHalo(T),G=new T.Group();sc.add(G);
  // suelo con brillo radial
  {const c=document.createElement("canvas");c.width=c.height=512;const g=c.getContext("2d"),r=g.createRadialGradient(256,256,0,256,256,256);r.addColorStop(0,"rgba(255,211,77,.22)");r.addColorStop(.18,"rgba(63,182,232,.10)");r.addColorStop(.85,"rgba(20,30,46,.55)");r.addColorStop(1,"rgba(20,30,46,0)");g.fillStyle=r;g.fillRect(0,0,512,512);
    const m=new T.Mesh(new T.CircleGeometry(RAD+1.2,128).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.position.y=-.01;G.add(m);}
  const fan=(r0,r1,a,b,seg=24)=>{const p=[];for(let k=0;k<seg;k++){const t0=a+(b-a)*k/seg,t1=a+(b-a)*(k+1)/seg,Q=(r,t)=>[r*Math.cos(t),0,r*Math.sin(t)];p.push(...Q(r0,t0),...Q(r1,t0),...Q(r1,t1),...Q(r0,t0),...Q(r1,t1),...Q(r0,t1));}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));return g;};
  const loop=(r,col,op,dash)=>{const pts=[];for(let k=0;k<=160;k++){const t=k/160*2*Math.PI;pts.push(P(r,t,.02));}const g=new T.BufferGeometry().setFromPoints(pts);const m=dash?new T.LineDashedMaterial({color:col,transparent:true,opacity:op,dashSize:.25,gapSize:.2}):new T.LineBasicMaterial({color:col,transparent:true,opacity:op});const l=new T.Line(g,m);if(dash)l.computeLineDistances();G.add(l);return l;};
  // franja de ritmo normal (45–55) y anillos
  G.add(new T.Mesh(fan(rad(55),rad(45),0,2*Math.PI,96),new T.MeshBasicMaterial({color:0x8a97a8,transparent:true,opacity:.07,side:T.DoubleSide,depthWrite:false})));
  [[70,"acelera fuerte",.35,0],[55,"acelera",.28,1],[45,"ritmo normal",.28,1],[30,"frena",.35,0],[0,"",.5,0]].forEach(([s,l,op,d])=>{loop(rad(s),0x9fb0c4,op,d);if(l&&opt.etiquetas!==false){const t=xTxt(T,l,"",{h:.42,c1:"#6f7f93",size:30});t.position.copy(P(rad(s),a0+.02,.05));t.position.y=.25;G.add(t);}});
  // cuñas por sector + etiquetas
  const labels=[];
  SEC.forEach((k,j)=>{const a=a0+j*span,s=R.sectores[k];
    if(j%2===0)G.add(new T.Mesh(fan(0,RAD,a,a+span,16),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.022,side:T.DoubleSide,depthWrite:false})));
    G.add(new T.Line(new T.BufferGeometry().setFromPoints([P(0,a,.02),P(RAD+.4,a,.02)]),new T.LineBasicMaterial({color:0x2a3646,transparent:true,opacity:.9})));
    const lb=xTxt(T,s.nombre,s.score==null?"—":xnf(s.score,0)+" · "+xanillo(s.score).toLowerCase(),{h:opt.compact?.03:.025,c1:"#cfd4da",c2:xscol(s.score),fijo:true});lb.position.copy(P(RAD+2.6,a+span/2,.25));G.add(lb);labels.push({lb,k,a});});
  // núcleo
  const core=new T.Mesh(new T.SphereGeometry(.32,24,16),new T.MeshBasicMaterial({color:0xffd34d}));core.position.y=.3;G.add(core);
  const coreH=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xffd34d,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.9}));coreH.scale.set(3.2,3.2,1);coreH.position.y=.3;G.add(coreH);
  const beam=new T.Mesh(new T.CylinderGeometry(.05,.5,9,24,1,true),new T.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.07,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));beam.position.y=4.5;G.add(beam);
  // haz de barrido (shader)
  const swU={uA:{value:0},uC:{value:new T.Color(0xffd34d)},uR:{value:RAD}};
  const sweep=new T.Mesh(new T.CircleGeometry(RAD,128).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:swU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:"varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform float uA;uniform vec3 uC;uniform float uR;varying vec2 vP;void main(){float r=length(vP)/uR;float a=atan(vP.y,vP.x);float d=mod(uA-a+12.566370,6.2831853);float al=exp(-d*3.2)*.2*(.25+.75*r)+ (1.0-smoothstep(0.0,0.018,d))*.5;gl_FragColor=vec4(uC,al);}"}));
  sweep.position.y=.03;sweep.visible=!RM;G.add(sweep);
  // polvo de fondo
  {const N=900,p=new Float32Array(N*3);for(let k=0;k<N;k++){const r=30+Math.random()*90,t=Math.random()*2*Math.PI,f=Math.acos(2*Math.random()-1);p.set([r*Math.sin(f)*Math.cos(t),r*Math.cos(f)*.6,r*Math.sin(f)*Math.sin(t)],k*3);}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));sc.add(new T.Points(g,new T.PointsMaterial({color:0x5b6b80,size:.18,transparent:true,opacity:.6,depthWrite:false})));}
  // columnas = indicadores
  const pillars=[],hit=[],geoC=new T.CylinderGeometry(.17,.2,1,14,1).translate(0,.5,0),geoS=new T.SphereGeometry(.2,16,12),geoK=new T.ConeGeometry(.3,.55,18);let ALT=XLS.get("x_alt","impulso");const UP=new T.Color(0x6fb894),DN=new T.Color(0xc77a52);
  SEC.forEach((sk,j)=>{const xs=R.indicadores.filter(i=>i.sector===sk);xs.forEach((i,q)=>{if(i.score==null)return;
    const a=a0+j*span+span*(q+1)/(xs.length+1),col=new T.Color(CAPCOL[i.capa]||"#ffffff"),r=rad(i.score),h=.35+i.score/100*6.2,base=P(r,a);
    const m=new T.Mesh(geoC,new T.MeshPhongMaterial({color:col,emissive:col,emissiveIntensity:.08,transparent:true,opacity:i.sentido?.95:.3,wireframe:false,shininess:120,specular:0x8a8f96}));m.position.copy(base);m.scale.y=.001;G.add(m);
    const cap=new T.Mesh(geoK,new T.MeshBasicMaterial({color:col,transparent:true}));cap.position.copy(base);G.add(cap);
    const hs=new T.Sprite(new T.SpriteMaterial({map:halo,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.22}));hs.scale.set(1,1,1);G.add(hs);
    const foot=new T.Mesh(new T.CircleGeometry(.42,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.18,depthWrite:false}));foot.position.copy(base).setY(.025);G.add(foot);
    let trail=null;if(i.antes!=null&&Math.abs(i.antes-i.score)>.5){const g=new T.BufferGeometry().setFromPoints([P(rad(i.antes),a,.04),P(r,a,.04)]);trail=new T.Line(g,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.35}));G.add(trail);
      const gh=new T.Mesh(new T.RingGeometry(.1,.16,16).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.45,side:T.DoubleSide}));gh.position.copy(P(rad(i.antes),a,.045));G.add(gh);trail.userData.gh=gh;}
    const d0=i.antes!=null?i.score-i.antes:0;const o={i,a,h,m,cap,hs,foot,trail,base,col,k:pillars.length,vis:true,glow:0,s:i.score,ts:i.score,pv:1,d:d0,td:d0};m.userData.o=cap.userData.o=o;pillars.push(o);hit.push(m,cap);});});
  const selRing=new T.Mesh(new T.RingGeometry(.55,.7,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));selRing.visible=false;selRing.position.y=.05;G.add(selRing);
  // cámara, tamaño, interacción
  const TY=opt.ty??1;const V={iso:[opt.r||29,Math.PI/2,.95],top:[opt.r?opt.r*.95:26,Math.PI/2,.09],side:[opt.r?opt.r*.9:25,Math.PI/2,1.36]};
  const orb=xOrbit(T,cam,ren.domElement,{r:V.iso[0]*1.6,th:Math.PI/2-1.2,ph:.5,min:8,max:60});orb.fly(new T.Vector3(0,TY,0),V.iso[0],V.iso[1],V.iso[2]);
  function size(){const w=host.clientWidth,h=host.clientHeight;if(w<20||h<20)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=(opt.fov||40)*(w<480?1.75:w<700?1.4:1);if(opt.shift&&w>900)cam.setViewOffset(w,h,-w*opt.shift,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();labels.forEach(L=>L.lb.visible=w>=700);}
  new ResizeObserver(size).observe(host);size();
  const tip=document.createElement("div");tip.className="x3tip";tip.hidden=true;host.appendChild(tip);
  const rc=new T.Raycaster(),mv=new T.Vector2();let hov=null,sel=null;
  const pick=e=>{const b=ren.domElement.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);rc.setFromCamera(mv,cam);const x=rc.intersectObjects(hit.filter(m=>m.userData.o.vis&&m.userData.o.pv>.3))[0];return x?x.object.userData.o:null;};
  ren.domElement.addEventListener("pointermove",e=>{if(orb.ptr.size&&orb.moved){tip.hidden=true;return;}const o=pick(e);hov=o;host.classList.toggle("hot",!!o);if(!o){tip.hidden=true;return;}const b=host.getBoundingClientRect(),i=o.i;
    const sv=modoT?o.ts:i.score,dd=o.td;tip.hidden=false;tip.innerHTML=`<b>${esc(i.nombre)}</b>${esc(i.capa)} · ritmo <b style="display:inline;color:${xscol(sv)}">${xnf(sv,0)}</b> · ${esc(xanillo(sv))} · <span style="color:${dd>=0?"#4ee0a0":"#ff7a45"}">${dd>=0?"▲ +":"▼ "}${xnf(dd,1)} en 3 meses</span>${modoT?` <span style="color:var(--signal)">(${esc(modoT)})</span>`:""}<br><span style="color:var(--dim)">${esc(i.fuente||"")}</span>`;
    tip.style.left=Math.min(e.clientX-b.left+14,b.width-270)+"px";tip.style.top=Math.min(e.clientY-b.top+14,b.height-80)+"px";});
  ren.domElement.addEventListener("pointerleave",()=>{tip.hidden=true;hov=null;});
  orb.onTap=e=>{const o=pick(e);select(o?o.i.id:null,true);};
  function select(id,fromUser){const o=pillars.find(p=>p.i.id===id)||null;sel=o;
    if(o){selRing.visible=true;selRing.position.set(o.base.x,.05,o.base.z);orb.fly(new T.Vector3(o.base.x*.8,o.h*.45,o.base.z*.8),opt.compact?17:15,o.a,.9);}
    else{selRing.visible=false;orb.fly(new T.Vector3(0,TY,0),V.iso[0],null,V.iso[2]);}
    if(opt.onSelect&&fromUser!==false)opt.onSelect(o?o.i:null);}
  function filter(fn){pillars.forEach(o=>{o.vis=!fn||fn(o.i);const op=o.vis?1:.08;o.m.material.opacity=(o.i.sentido?.92:.55)*op;o.cap.material.opacity=op;o.hs.material.opacity=.55*op;o.foot.material.opacity=.18*op;if(o.trail){o.trail.material.opacity=.35*op;o.trail.userData.gh.material.opacity=.45*op;}});}
  function view(v){const x=V[v]||V.iso;orb.fly(new T.Vector3(0,TY,0),x[0],null,x[2]);}
  // máquina del tiempo: puntuaciones de otra fecha (null = hoy)
  let modoT=null;
  function setSectores(m){labels.forEach(L=>{const s=R.sectores[L.k],v=m?m[L.k]:s.score;const nl=xTxt(T,s.nombre,v==null?"—":xnf(v,0)+" · "+xanillo(v).toLowerCase(),{h:opt.compact?.03:.025,c1:"#cfd4da",c2:xscol(v),fijo:true});nl.position.copy(L.lb.position);nl.visible=host.clientWidth>=700;G.remove(L.lb);L.lb.material.map.dispose();L.lb.material.dispose();G.add(nl);L.lb=nl;});}
  function setScores(map,etiqueta,secs,prev){setSectores(map?secs||{}:null);modoT=map?etiqueta||"histórico":null;pillars.forEach(o=>{o.ts=map?(map[o.i.id]??null):o.i.score;o.td=map?(o.ts!=null&&prev&&prev[o.i.id]!=null?o.ts-prev[o.i.id]:0):(o.i.antes!=null?o.i.score-o.i.antes:0);if(o.trail){o.trail.visible=!map;o.trail.userData.gh.visible=!map;}});elegirClaves();}
  // vista clave: solo los indicadores que más se movieron llevan color y rótulo; el resto queda en gris acero
  let CLAVE=opt.clave===true,claves=new Set();const NEU=new T.Color(0x3a4757);
  const callBox=document.createElement("div");callBox.className="x3calls";host.appendChild(callBox);const lista=document.createElement("div");lista.className="x3keys";(opt.clave!==undefined&&host.parentElement?host.parentElement:host).appendChild(lista);
  function elegirClaves(){const xs=CLAVE?pillars.filter(o=>o.i.sentido&&o.ts!=null).sort((a,b)=>Math.abs(b.td)-Math.abs(a.td)).slice(0,6):[];claves=new Set(xs);callBox._xs=xs;
    callBox.innerHTML=xs.map((o,j)=>`<div class="x3n">${j+1}</div>`).join("");
    lista.innerHTML=xs.length?`<div class="k">Datos clave · mayor movimiento en 3 meses</div>`+xs.map((o,j)=>`<button data-id="${esc(o.i.id)}"><span class="n">${j+1}</span><span class="t">${esc(o.i.nombre)}<small>${esc(o.i.capa)} · ${esc(R.sectores[o.i.sector]?.nombre||"")}</small></span><em style="color:${xscol(o.ts)}">${xnf(o.ts,0)}</em><i class="${o.td>=0?"up":"dn"}">${o.td>=0?"▲ +":"▼ "}${xnf(o.td,1)}</i></button>`).join(""):"";
    lista.hidden=!xs.length;lista.querySelectorAll("button").forEach(b=>b.onclick=()=>select(b.dataset.id,true));}
  function setClave(v){CLAVE=!!v;elegirClaves();}
  elegirClaves();
  // animación
  let t0=null,sw=0;
  const L=xLoop(host,(dt,t)=>{if(t0==null)t0=t;const e=t-t0;
    if(!RM){sw=(sw+dt*.00075)%(2*Math.PI);swU.uA.value=sw;}
    const kk=RM?1:1-Math.exp(-dt/160);
    pillars.forEach(o=>{if(o.ts!=null){o.s+=(o.ts-o.s)*kk;o.pv+=(1-o.pv)*kk;}else o.pv+=(0-o.pv)*kk;
      o.d+=(o.td-o.d)*kk;o.h=ALT==="impulso"?.35+Math.min(7.2,Math.abs(o.d)*.3):.35+o.s/100*6.2;o.base.copy(P(rad(o.s),o.a));o.m.position.copy(o.base);o.foot.position.set(o.base.x,.025,o.base.z);
      const k=RM?1:Math.min(1,Math.max(0,(e-250-o.k*28)/900)),ease=1-Math.pow(1-k,3),hh=Math.max(.001,o.h*ease*o.pv);
      o.m.scale.y=hh;const dn=ALT==="impulso"&&o.d<-.05;o.cap.position.set(o.base.x,hh+(dn?.3:.25),o.base.z);o.cap.rotation.x=dn?Math.PI:0;const neu=CLAVE&&!claves.has(o);o.m.material.color.copy(neu?NEU:o.col);o.m.material.emissive.copy(neu?NEU:o.col);if(CLAVE)o.m.material.opacity=neu?.38:.97;o.cap.material.color.copy(neu?NEU:(ALT==="impulso"?(dn?DN:UP):o.col));o.hs.visible=!neu;if(o.trail&&!modoT){o.trail.visible=!neu;o.trail.userData.gh.visible=!neu;}o.cap.scale.setScalar(Math.max(.01,o.pv));o.hs.position.set(o.base.x,hh+.05,o.base.z);o.foot.visible=o.pv>.1&&!(CLAVE&&!claves.has(o));
      let d=((sw-o.a)%(2*Math.PI)+4*Math.PI)%(2*Math.PI);const g=RM?0:Math.exp(-d*5);o.glow=Math.max(g,o.glow*.94);
      const hl=(o===hov||o===sel)?1:0;o.m.material.emissiveIntensity=(CLAVE&&!claves.has(o))?.04+hl*.3:.16+o.glow*.35+hl*.3;const s=(.9+o.glow*.7+hl*.6)*Math.max(.01,o.pv);o.hs.scale.set(s,s,1);});
    if(selRing.visible&&sel){const s=1+.15*Math.sin(t/250);selRing.scale.set(s,1,s);selRing.position.set(sel.base.x,.05,sel.base.z);}
    coreH.material.opacity=.35+.12*Math.sin(t/600);
    orb.update(dt);if(comp)comp.render();else ren.render(sc,cam);
    if(callBox._xs&&callBox._xs.length){const W=host.clientWidth,H=host.clientHeight;callBox._xs.forEach((o,j)=>{const el=callBox.children[j];if(!el)return;const v=new T.Vector3(o.base.x,o.m.scale.y+.5,o.base.z).project(cam);
      el.style.transform=`translate(${((v.x*.5+.5)*W).toFixed(0)}px,${((-v.y*.5+.5)*H).toFixed(0)}px)`;el.style.opacity=(v.z<1&&o.pv>.3)?1:0;});}});
  // brillo real (bloom): fondo opaco con degradado para que el postprocesado no ennegrezca
  let comp=null,bloomP=null;
  function setBloom(on){if(!on){comp=null;sc.background=null;return Promise.resolve(false);}
    return xBloomLoad().then(()=>{const c=document.createElement("canvas");c.width=4;c.height=256;const g=c.getContext("2d"),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,"#0a1220");gr.addColorStop(1,"#06080c");g.fillStyle=gr;g.fillRect(0,0,4,256);sc.background=new T.CanvasTexture(c);
      const w=host.clientWidth,h=host.clientHeight;comp=new T.EffectComposer(ren);comp.addPass(new T.RenderPass(sc,cam));bloomP=new T.UnrealBloomPass(new T.Vector2(w,h),.38,.45,.62);comp.addPass(bloomP);comp.setSize(w,h);return true;}).catch(()=>false);}
  new ResizeObserver(()=>{if(comp){comp.setSize(host.clientWidth,host.clientHeight);}}).observe(host);
  function setAlt(m){ALT=m;XLS.set("x_alt",m);}
  const api={select,filter,view,orb,setScores,setClave,clave:()=>CLAVE,setSectores,setBloom,setAlt,alt:()=>ALT,kick:L.kick,toggleAuto(v){orb.auto=v&&!RM;},zoom:f=>orb.zoom(f)};
  return api;}

/* ================= GRAFO ADN 3D (fuerzas en 3D) ================= */
function xGraph3D(host,D,opt={}){const T=THREE,GC=g=>css("--"+g)||"#ffffff";
  const N=D.nodos.map((n,k)=>({...n,k})),by=Object.fromEntries(N.map(n=>[n.id,n])),nN=N.length,X=new Float32Array(nN*3),VV=new Float32Array(nN*3);
  const L=D.enlaces.map(e=>[by[e[0]],by[e[1]],e[2]]).filter(e=>e[0]&&e[1]);const adj={};L.forEach(([a,b])=>{(adj[a.id]||=new Set()).add(b.id);(adj[b.id]||=new Set()).add(a.id);});
  const grupos=Object.keys(D.grupos||{});N.forEach(n=>{const gi=Math.max(0,grupos.indexOf(n.grupo)),ga=gi/grupos.length*2*Math.PI,r=20+Math.random()*8,k=n.k*3;X[k]=r*Math.cos(ga)+(Math.random()-.5)*10;X[k+1]=(Math.random()-.5)*18;X[k+2]=r*Math.sin(ga)+(Math.random()-.5)*10;});
  const LK=L.map(([a,b])=>[a.k*3,b.k*3]),pos=n=>new T.Vector3(X[n.k*3],X[n.k*3+1],X[n.k*3+2]);
  const ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(2,devicePixelRatio||1));host.appendChild(ren.domElement);host.classList.add("grab");
  const sc=new T.Scene();sc.fog=new T.FogExp2(0x070a10,.008);const cam=new T.PerspectiveCamera(45,1,.1,800);
  sc.add(new T.AmbientLight(0xffffff,.6));const dl=new T.DirectionalLight(0xffffff,.8);dl.position.set(30,60,40);sc.add(dl);
  const im=new T.InstancedMesh(new T.SphereGeometry(1,14,10),new T.MeshPhongMaterial({shininess:70}),N.length);const base=[],dim=new T.Color(0x1b2433),tmp=new T.Object3D();
  N.forEach(n=>{n.s=.35+(+n.peso||1)*.13;const c=new T.Color(GC(n.grupo));base.push(c);im.setColorAt(n.k,c);});sc.add(im);
  const lp=new Float32Array(L.length*6),lc=new Float32Array(L.length*6),lg=new T.BufferGeometry();lg.setAttribute("position",new T.BufferAttribute(lp,3));lg.setAttribute("color",new T.BufferAttribute(lc,3));
  const lines=new T.LineSegments(lg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending}));sc.add(lines);
  function colorLines(selId){const nb=selId?adj[selId]||new Set():null;L.forEach(([a,b],k)=>{let c1=base[a.k],c2=base[b.k],f=.55;if(nb){const on=a.id===selId||b.id===selId;f=on?1.3:.06;if(on){c1=c2=new T.Color(0xffd34d);}}lc.set([c1.r*f,c1.g*f,c1.b*f,c2.r*f,c2.g*f,c2.b*f],k*6);});lg.attributes.color.needsUpdate=true;}
  colorLines(null);
  {const p=new Float32Array(1200*3);for(let k=0;k<1200;k++){const r=120+Math.random()*160,t=Math.random()*2*Math.PI,f=Math.acos(2*Math.random()-1);p.set([r*Math.sin(f)*Math.cos(t),r*Math.cos(f),r*Math.sin(f)*Math.sin(t)],k*3);}const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));sc.add(new T.Points(g,new T.PointsMaterial({color:0x4a5768,size:.5,transparent:true,opacity:.7})));}
  const halo=xHalo(T),tops=N.filter(n=>n.tipo==="capa"||n.tipo==="org").concat(N.filter(n=>n.tipo!=="capa"&&n.tipo!=="org").sort((a,b)=>b.peso-a.peso).slice(0,14));
  const lab=tops.map(n=>{const s=xTxt(T,n.nombre.length>28?n.nombre.slice(0,27)+"…":n.nombre,"",{h:n.tipo==="capa"?2.2:1.6,c1:n.tipo==="capa"?"#ffffff":"#c5d0dc",size:34});sc.add(s);const h=new T.Sprite(new T.SpriteMaterial({map:halo,color:base[n.k],transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.5}));h.scale.set(n.s*6,n.s*6,1);sc.add(h);return {n,s,h};});
  // zoom semántico: de lejos se ven los grupos, de cerca los nodos
  const GR=Object.keys(D.grupos||{}).map(g=>{const ms=N.filter(n=>n.grupo===g);if(!ms.length)return null;const c=new T.Color(GC(g));
    const sp=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.18,depthWrite:false}));const hl=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.5}));
    const lb=xTxt(T,`${(D.grupos||{})[g]||g}`,`${ms.length} nodos`,{h:.032,c2:"#c5d0dc",fijo:true});sc.add(sp);sc.add(hl);sc.add(lb);sp.userData.g=g;return {g,ms,sp,hl,lb,c:new T.Vector3(),r:8};}).filter(Boolean);
  function grupoPos(){GR.forEach(G=>{G.c.set(0,0,0);G.ms.forEach(n=>{const k=n.k*3;G.c.x+=X[k];G.c.y+=X[k+1];G.c.z+=X[k+2];});G.c.multiplyScalar(1/G.ms.length);
      let rr=0;G.ms.forEach(n=>{const k=n.k*3;rr+=Math.hypot(X[k]-G.c.x,X[k+1]-G.c.y,X[k+2]-G.c.z);});G.r=Math.max(4,rr/G.ms.length*1.1);
      G.sp.position.copy(G.c);G.sp.scale.setScalar(G.r);G.hl.position.copy(G.c);G.hl.scale.setScalar(G.r*3.2);const dv=G.c.clone();if(dv.length()<1)dv.set(0,1,0);dv.normalize();G.lb.position.copy(G.c).addScaledVector(dv,G.r*1.15+6);});}
  let semF=-1;function semantico(){const f=sel?0:Math.max(0,Math.min(1,(orb.r-95)/70));if(Math.abs(f-semF)<.01)return;semF=f;
    GR.forEach(G=>{G.sp.material.opacity=.2*f;G.hl.material.opacity=.55*f;G.lb.material.opacity=f;G.sp.visible=G.hl.visible=G.lb.visible=f>.02;});
    im.material.opacity=1-.75*f;im.material.transparent=true;lines.material.opacity=.32*(1-.7*f);lab.forEach(({s,h})=>{s.material.opacity=1-f;h.material.opacity=.5*(1-f);});}
  let alpha=RM?.004:1;function tick(){if(alpha<.004)return false;const C2=625;
    for(let i=0;i<nN;i++){const i3=i*3,ax=X[i3],ay=X[i3+1],az=X[i3+2];let fx=0,fy=0,fz=0;for(let j=i+1;j<nN;j++){const j3=j*3;let dx=ax-X[j3],dy=ay-X[j3+1],dz=az-X[j3+2],d2=dx*dx+dy*dy+dz*dz;if(d2>C2)continue;if(d2<4)d2=4;const f=80*alpha/(d2*Math.sqrt(d2));dx*=f;dy*=f;dz*=f;fx+=dx;fy+=dy;fz+=dz;VV[j3]-=dx;VV[j3+1]-=dy;VV[j3+2]-=dz;}VV[i3]+=fx;VV[i3+1]+=fy;VV[i3+2]+=fz;}
    for(const [a3,b3] of LK){const dx=X[b3]-X[a3],dy=X[b3+1]-X[a3+1],dz=X[b3+2]-X[a3+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)+.01,f=(d-5)*.06*alpha/d;VV[a3]+=dx*f;VV[a3+1]+=dy*f;VV[a3+2]+=dz*f;VV[b3]-=dx*f;VV[b3+1]-=dy*f;VV[b3+2]-=dz*f;}
    for(let i=0;i<nN*3;i+=3){VV[i]-=X[i]*.04*alpha;VV[i+1]-=X[i+1]*.056*alpha;VV[i+2]-=X[i+2]*.04*alpha;VV[i]*=.62;VV[i+1]*=.62;VV[i+2]*=.62;const sp=Math.hypot(VV[i],VV[i+1],VV[i+2]);if(sp>3){VV[i]*=3/sp;VV[i+1]*=3/sp;VV[i+2]*=3/sp;}X[i]+=VV[i];X[i+1]+=VV[i+1];X[i+2]+=VV[i+2];}
    alpha*=.975;return true;}
  if(RM){alpha=1;while(tick());}
  function place(){N.forEach(n=>{const k=n.k*3;tmp.position.set(X[k],X[k+1],X[k+2]);const s=n.s*(n===sel?1.8:n===hov?1.5:1);tmp.scale.set(s,s,s);tmp.updateMatrix();im.setMatrixAt(n.k,tmp.matrix);});im.instanceMatrix.needsUpdate=true;
    LK.forEach(([a3,b3],k)=>lp.set([X[a3],X[a3+1],X[a3+2],X[b3],X[b3+1],X[b3+2]],k*6));lg.attributes.position.needsUpdate=true;lg.computeBoundingSphere();
    lab.forEach(({n,s,h})=>{const k=n.k*3;s.position.set(X[k],X[k+1]+n.s+1.4,X[k+2]);h.position.set(X[k],X[k+1],X[k+2]);});}
  const orb=xOrbit(T,cam,ren.domElement,{r:220,th:Math.PI/2,ph:1.05,min:12,max:260});orb.fly(new T.Vector3(),135,null,1.15);
  function size(){const w=host.clientWidth,h=host.clientHeight;if(w<20||h<20)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}new ResizeObserver(size).observe(host);size();
  const tip=document.createElement("div");tip.className="x3tip";tip.hidden=true;host.appendChild(tip);
  const info=document.createElement("div");info.className="x3info";host.appendChild(info);
  const leg=document.createElement("div");leg.className="x3leg";leg.innerHTML=Object.entries(D.grupos||{}).map(([g,l])=>`<span><i style="background:${GC(g)}"></i>${esc(l)}</span>`).join("");host.appendChild(leg);
  const ctl=document.createElement("div");ctl.className="x3ctl";ctl.innerHTML=`<button data-z="0.75" aria-label="Acercar">＋</button><button data-z="1.33" aria-label="Alejar">－</button><button data-r aria-pressed="${!RM}">Giro</button><button data-h>Centrar</button>`;host.appendChild(ctl);
  ctl.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.z)orb.zoom(+b.dataset.z);else if(b.hasAttribute("data-r")){orb.auto=!orb.auto&&!RM;b.setAttribute("aria-pressed",orb.auto);}else select(null);};
  const rc=new T.Raycaster(),mv=new T.Vector2();let hov=null,sel=null;
  const pick=e=>{const b=ren.domElement.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);rc.setFromCamera(mv,cam);const x=rc.intersectObject(im)[0];return x!=null&&x.instanceId!=null?N[x.instanceId]:null;};
  const pickG=e=>{if(semF<.45)return null;const b=ren.domElement.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);rc.setFromCamera(mv,cam);const x=rc.intersectObjects(GR.map(G=>G.sp))[0];return x?GR.find(G=>G.sp===x.object):null;};
  ren.domElement.addEventListener("pointermove",e=>{if(orb.ptr.size&&orb.moved){tip.hidden=true;return;}const n=pick(e);hov=n;host.classList.toggle("hot",!!n);if(!n){tip.hidden=true;return;}const b=host.getBoundingClientRect();tip.hidden=false;
    tip.innerHTML=`<b>${esc(n.nombre)}</b>${esc(n.tipo)} · ${esc((D.grupos||{})[n.grupo]||n.grupo)} · ${(adj[n.id]||new Set()).size} vínculos`;tip.style.left=Math.min(e.clientX-b.left+14,b.width-270)+"px";tip.style.top=Math.min(e.clientY-b.top+14,b.height-60)+"px";if(alpha<.004)place();});
  ren.domElement.addEventListener("pointerleave",()=>{tip.hidden=true;hov=null;});
  orb.onTap=e=>{const G=pickG(e);if(G&&!pick(e)){orb.fly(G.c.clone(),Math.max(45,G.r*4));return;}select(pick(e)?.id||null);};
  function resumen(){info.innerHTML=`<div class="k" style="color:var(--signal)">Grafo ADN · 3D</div><h3>${N.length} nodos · ${L.length} enlaces</h3><p>Capas, procesos, estándares, tecnologías, organizaciones, repositorios y modelos organizados por fuerzas: lo que está muy conectado se agrupa. El color es la capa tecnológica; el tamaño, el peso.</p><p style="color:var(--dim)">Arrastra para girar · pellizca o Ctrl + rueda para acercar. De lejos ves los 8 grupos (toca uno para entrar); de cerca, cada nodo: tócalo para aislar sus vínculos.</p>`;}
  function select(id){const n=by[id]||null;sel=n;N.forEach(m=>im.setColorAt(m.k,!n||m===n||(adj[n.id]||new Set()).has(m.id)?base[m.k]:dim));im.instanceColor.needsUpdate=true;colorLines(n?n.id:null);
    lab.forEach(({n:m,s,h})=>{const on=!n||m===n||(adj[n.id]||new Set()).has(m.id);s.material.opacity=on?1:.12;h.material.opacity=on?.5:.05;});place();
    semF=-1;if(!n){resumen();orb.fly(new T.Vector3(),135,null,1.15);return;}
    orb.fly(pos(n),46);const vec=[...(adj[n.id]||[])].map(i=>by[i]).filter(Boolean).sort((a,b)=>b.peso-a.peso);
    info.innerHTML=`<div class="k" style="color:${GC(n.grupo)}">${esc(n.tipo)} · ${esc((D.grupos||{})[n.grupo]||n.grupo)}</div><h3>${esc(n.nombre)}</h3>${n.desc?`<p>${esc(String(n.desc).slice(0,320))}</p>`:""}<p style="color:var(--dim)">${vec.length} vínculos directos</p><div class="ch">${vec.slice(0,18).map(v=>`<button data-id="${esc(v.id)}">${esc(v.nombre.slice(0,34))}</button>`).join("")}</div><div class="ch" style="margin-top:10px"><button data-2d="${esc(n.id)}">Ver en 2D con pulsos y filtros →</button><button data-id="">✕ Cerrar</button></div>`;
    info.querySelectorAll("button[data-id]").forEach(b=>b.onclick=()=>select(b.dataset.id||null));info.querySelector("button[data-2d]").onclick=()=>opt.on2d&&opt.on2d(n.id);}
  resumen();
  xLoop(host,dt=>{const moving=tick()|tick();if(moving||hov||sel)place();if(moving||!grupoPos.ok){grupoPos();grupoPos.ok=!moving;}semantico();orb.update(dt);ren.render(sc,cam);});place();grupoPos();
  return {select};}

/* ================= EXPERIENCIA: barra, capas, buscador, recorrido, zoom ================= */
const XHITOS=[
  ["2022-11-30","OpenAI lanza ChatGPT","La IA generativa llega al gran público.","https://openai.com/index/chatgpt/"],
  ["2023-03-14","GPT-4","Salto de capacidad en razonamiento y exámenes profesionales.","https://openai.com/index/gpt-4-research/"],
  ["2024-08-01","Entra en vigor el AI Act de la UE","Primera ley integral de IA, por niveles de riesgo.","https://eur-lex.europa.eu/eli/reg/2024/1689/oj"],
  ["2024-09-12","Modelos de razonamiento (OpenAI o1)","La IA empieza a «pensar» antes de responder.","https://openai.com/index/learning-to-reason-with-llms/"],
  ["2025-01-22","DeepSeek-R1","Razonamiento de frontera con pesos abiertos desde China.","https://arxiv.org/abs/2501.12948"],
  ["2025-07-23","Plan de Acción de IA de EE. UU.","Más de 90 acciones federales: innovación, infraestructura y diplomacia.","https://www.whitehouse.gov/articles/2025/07/white-house-unveils-americas-ai-action-plan/"],
  ["2025-08-26","China lanza la acción «IA+»","Meta de penetración de agentes y terminales inteligentes.","https://www.gov.cn/zhengce/content/202508/content_7037861.htm"],
  ["2026-06-23","LineShine (China), n.º 1 del TOP500","Primer superordenador chino en liderar desde 2017, con chips propios.","https://top500.org/lists/top500/2026/06/"]];
function experiencia(D){
  const R=D.radar,C=D.consultoria||{},wrap=$(".wrap");
  // ---- barra superior
  const bar=document.createElement("header");bar.className="xbar";bar.innerHTML=`<div class="xr1"><button class="xbrand" data-go="inicio" aria-label="Ir al Observatorio"><span class="xlogo"></span><div><b>ADN · RADAR</b><small>transición agéntica</small></div></button>
    <nav class="xdoms" aria-label="Dominios">${XDOM.map(d=>`<button class="xdom" data-d="${d.k}" style="--c:var(${d.c})"><i>${d.n}</i><span>${d.t}</span></button>`).join("")}</nav>
    <div class="xtools"><button class="xbtn" id="xsearch" aria-label="Buscar en todo el portal">⌕ <span class="xlbl">Buscar</span> <kbd>Ctrl K</kbd></button><button class="xbtn" data-tour aria-label="Recorrido guiado">▶ <span class="xlbl">Recorrido</span></button></div></div>
    <div class="xr2"><div class="xsubs" id="xsubs"></div><div class="xcrumb" id="xcrumb"></div></div><div class="xidx" id="xidx"></div><div class="xprog" id="xprog"></div>`;
  wrap.insertBefore(bar,wrap.firstChild);const viv=$("#vivo");if(viv)bar.querySelector(".xr2").appendChild(viv);
  bar.querySelectorAll(".xdom").forEach(b=>b.onclick=()=>{const d=XDOM.find(x=>x.k===b.dataset.d);const last=XLS.get("x_last_"+d.k,d.tabs[0]);tab(d.tabs.includes(last)?last:d.tabs[0]);});
  document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g){e.preventDefault();tab(g.dataset.go);}const tr=e.target.closest("[data-tour]");if(tr){e.preventDefault();xtour.start();}});
  // ---- portada: mover KPIs
  const k=$("#kpis");if(k)$("#xkpis").appendChild(k);
  // ---- entradas y pies por pestaña
  const st=C.stats||{},casos=C.casos||[],bib=C.biblioteca||[],paises=Object.keys(C.paises||{}).length,ok=bib.filter(b=>(b.ver||{}).estado==="ok").length;
  const aof=D.aof||{},h27=Array.isArray(D.ai2027)?D.ai2027:(D.ai2027?.hitos||[]);
  const LEDE={
    radar:{q:"¿Acelera o frena la transición a la IA agéntica, y en qué frente?",r:"Empieza por el índice ITA (50 = ritmo histórico normal de cada indicador). Luego el radar: cuanto más cerca del centro y más alta la columna, más acelera ese indicador. Toca un punto para ver su serie y su fuente oficial.",n:[[xnf(R?.ita?.valor,1),"ITA hoy"],[R?.indicadores?.length||0,"indicadores"],[Object.keys(R?.sectores||{}).length,"frentes"],[3,"capas"]]},
    soberania:{q:"¿Qué tan soberano es un país u organización en IA y qué brechas cerrar primero?",r:"Elige un país para ver su perfil en 7 pilares, con hechos fechados y su fuente, y su brecha pilar por pilar frente a EE. UU. y China, los dos referentes de la frontera. El evaluador ESIA puntúa a un cliente con 23 preguntas (país) o 15 (organización); la evaluación se guarda solo en tu navegador.",n:[[paises,"países con perfil"],[7,"pilares"],[(C.marco?.preguntas?.pais||[]).length||23,"preguntas país"],[(C.marco?.preguntas?.organizacion||[]).length||15,"preguntas org."]]},
    casos:{q:"¿Qué se está automatizando con IA en cada sector y con qué resultado?",r:"Elige uno de los 19 sectores WACLIQ: verás su ficha (reguladores, normas, procesos automatizables), los casos documentados con nivel de evidencia A/B/C y los registros oficiales de EE. UU. y Reino Unido.",n:[[casos.length,"casos"],[19,"sectores"],[casos.filter(c=>c.evidencia==="A").length,"evidencia A"],[casos.filter(c=>c.pais==="PER").length,"en Perú"]]},
    biblioteca:{q:"¿En qué documento oficial se apoya cada afirmación?",r:"Cada fuente indica emisor, ámbito, tipo, nivel de evidencia y si el enlace sigue vivo. Se verifica cada semana y se guarda una copia archivada en archive.org.",n:[[bib.length,"fuentes"],[ok,"enlaces vivos"],[bib.filter(b=>b.nivel==="A").length,"nivel A"],[new Set(bib.map(b=>b.ambito)).size,"ámbitos"]]},
    aof:{q:"¿Cómo se diseña y opera una organización con agentes?",r:"El Agentic Operations Framework sigue la lógica de TM Forum: procesos (eAOM), datos (AIM), funciones (AFM), arquitectura (ARA), niveles de autonomía (AAL), KPIs e interfaces. Usa las sub-vistas para bajar de nivel.",n:[[(aof.procesos||[]).length,"procesos"],[(aof.componentes||[]).length||10,"componentes"],[(aof.kpis||[]).length,"KPIs"],[xnf(D.kpis?.aal2026,2),"AAL medio 2026"]]},
    mando:{q:"¿Qué se mueve hoy en el ecosistema técnico de la IA agéntica?",r:"El grafo une framework, inventario y GitHub (ahora también en 3D). Debajo: anillos de tecnologías, modelos de frontera, noticias oficiales, papers, modelos abiertos y repositorios.",n:[[D.kpis?.nodos||0,"nodos"],[D.kpis?.repos||0,"repos"],[fmt(D.kpis?.estrellas||0),"estrellas"],[D.kpis?.senales||0,"señales 72 h"]]},
    personas:{q:"¿Quién decide el rumbo de la IA y cómo se conectan entre sí?",r:"Directorio de personas clave con trayectoria, aportes, postura y actividad reciente; la genealogía muestra el flujo de talento entre laboratorios.",n:[[(D.personas||[]).length,"personas"],[new Set((D.personas||[]).map(p=>p.org)).size,"organizaciones"],[(D.voces||[]).length,"voces recientes"]]},
    arcs:{q:"¿Qué riesgos de alineamiento, contención y soberanía importan, y cuánto?",r:"Cada riesgo tiene severidad, probabilidad, tendencia, marcos que lo tratan, actores y fuente. Empieza por la matriz y baja a la ficha.",n:[[(D.arcs||[]).length,"riesgos"],[Object.keys(D.arcs_cats||{}).length||4,"categorías"],[(D.arcs||[]).filter(a=>a.tendencia==="sube").length,"al alza"]]},
    linea:{q:"¿Cómo llegamos hasta aquí, y qué se movió esta semana?",r:"Ochenta años de IA en una sola vista: cada carril es una capa de la pila, del silicio a la auto-mejora. Los puntos grandes son hitos del atlas; los pequeños llegan solos cada día (modelos de frontera, papers de arXiv y noticias de los laboratorios). Reproduce la historia o acércate a los últimos 90 días.",n:[[14,"carriles (capas)"],[80,"años"],["diario","actualización"]]},
    simulador:{q:"¿Cómo funciona la IA por dentro, explicado para una sala?",r:"Diez capítulos animados en 3D: del chip al transformer, del entrenamiento al agente con herramientas, los enjambres y la auto-mejora, y cómo el AOF lo lleva a la empresa. Reprodúcelo como exposición, activa la narración por voz y, en claude.ai, pregúntale a Claude sobre cada escena.",n:[[10,"capítulos"],[14,"capas en 3D"],["voz","narración"]]},
    atlas:{q:"¿Cómo se construye un sistema agéntico, del transistor al enjambre de agentes?",r:"Catorce capas que dependen unas de otras: silicio, sistemas, kernels, frameworks, aprendizaje, redes profundas, transformer, pre-entrenamiento, post-entrenamiento, razonamiento, inferencia, agentes, multiagente y auto-mejora. Cada capa trae conceptos, mecanismo, papers verificados en arXiv, repositorios, preguntas de examen y un proyecto. Usa las pestañas del atlas para cambiar de vista.",n:[[14,"capas"],[12,"vistas"],[87,"papers verificados"],[52,"semanas de currículo"]]},
    futuro:{q:"¿Se está cumpliendo el escenario AI 2027?",r:"Cada hito del pronóstico de ai-2027.com contrastado con lo que ocurrió: cumplido, parcial, adelantado, atrasado o pendiente.",n:[[h27.length||"—","hitos"]]}};
  const panes={};document.querySelectorAll(".pane").forEach(p=>panes[p.dataset.pane]=p);
  Object.entries(LEDE).forEach(([t,L])=>{const p=panes[t];if(!p)return;const d=xdomDe(t),i=d.tabs.indexOf(t);
    const s=document.createElement("section");s.className="p s12 xlede";s.style.setProperty("--c",`var(${d.c})`);s.setAttribute("aria-label","Qué responde esta sección");
    s.innerHTML=`<div class="xl"><div><div class="xl-k">Capa ${d.n} · ${d.t} · ${i+1} de ${d.tabs.length}</div><div class="xl-q">${esc(L.q)}</div><p class="xl-r">${esc(L.r)}</p></div><div class="xl-n">${L.n.map(([v,l])=>`<div><b>${esc(String(v))}</b><span>${esc(l)}</span></div>`).join("")}</div><div class="xl-ruta" data-ruta></div></div>`;
    p.insertBefore(s,p.firstChild);});
  XORD.forEach((t,i)=>{const p=panes[t];if(!p)return;const a=XORD[i-1],b=XORD[i+1],f=document.createElement("div");f.className="xnext";
    f.innerHTML=(a?`<button data-go="${a}"><small>← Anterior</small><b>${esc(XTAB[a])}</b><span>${esc(xdomDe(a).t)}</span></button>`:"<span></span>")+(b?`<button class="n" data-go="${b}"><small>Siguiente →</small><b>${esc(XTAB[b])}</b><span>${esc(xdomDe(b).t)}</span></button>`:`<button class="n" data-go="inicio"><small>Volver →</small><b>Observatorio</b><span>Inicio</span></button>`);p.appendChild(f);});
  // ---- zoom de panel
  const zov=document.createElement("div");zov.className="xzov";zov.hidden=true;zov.setAttribute("role","dialog");zov.setAttribute("aria-modal","true");document.body.appendChild(zov);let zoomed=null;
  function unzoom(){if(!zoomed)return;zoomed.ph.replaceWith(zoomed.sec);zoomed.btn.textContent="⤢";zoomed.btn.setAttribute("aria-label","Ampliar panel");const s=zoomed.sec;zoomed=null;zov.hidden=true;document.body.classList.remove("xz-open");dispatchEvent(new Event("resize"));setTimeout(()=>s.scrollIntoView({block:"start"}),30);}
  function zoom(sec,btn){if(zoomed){unzoom();return;}const ph=document.createComment("panel");sec.before(ph);zov.appendChild(sec);zoomed={sec,ph,btn};btn.textContent="✕";btn.setAttribute("aria-label","Cerrar ampliación");zov.hidden=false;document.body.classList.add("xz-open");setTimeout(()=>dispatchEvent(new Event("resize")),30);btn.focus();}
  zov.addEventListener("click",e=>{if(e.target===zov)unzoom();});
  document.querySelectorAll(".pane>section.p:not(.xlede)").forEach(sec=>{const ph=sec.querySelector(":scope>.ph");if(!ph||sec.classList.contains("xhero"))return;const b=document.createElement("button");b.className="xzm";b.textContent="⤢";b.title="Ampliar a pantalla completa";b.setAttribute("aria-label","Ampliar panel");b.onclick=()=>zoom(sec,b);ph.appendChild(b);});
  // ---- índice de paneles + scroll-spy
  const secsDe=t=>[...(panes[t]?.querySelectorAll(":scope>section.p:not(.xlede)")||[])].filter(s=>s.querySelector(":scope>.ph h2"));
  let spy=null,cur=null;
  function indice(t){const xs=secsDe(t);$("#xidx").innerHTML=t==="inicio"?"":xs.map((s,i)=>{if(!s.id)s.id=`x-${t}-${i}`;const num=s.querySelector(".ph .num")?.textContent||String(i+1);return `<button data-s="${s.id}"><b>${esc(num)}</b>${esc(s.querySelector(".ph h2").textContent)}</button>`;}).join("");
    $("#xidx").querySelectorAll("button").forEach(b=>b.onclick=()=>{const s=document.getElementById(b.dataset.s);s&&s.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"});});
    const ruta=panes[t]?.querySelector("[data-ruta]");if(ruta)ruta.innerHTML=`<span>Ruta sugerida:</span>`+xs.map((s,i)=>`${i?"<i>›</i>":""}<button data-s="${s.id}">${esc(s.querySelector(".ph h2").textContent)}</button>`).join("");
    ruta&&ruta.querySelectorAll("button").forEach(b=>b.onclick=()=>document.getElementById(b.dataset.s)?.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"}));
    spy&&spy.disconnect();spy=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){cur=e.target;$("#xidx").querySelectorAll("button").forEach(b=>b.setAttribute("aria-current",b.dataset.s===e.target.id));const a=$("#xidx").querySelector('[aria-current="true"]');a&&a.scrollIntoView({block:"nearest",inline:"center"});miga(t);}});},{rootMargin:"-35% 0px -60% 0px"});xs.forEach(s=>spy.observe(s));}
  function miga(t){const d=xdomDe(t);$("#xcrumb").innerHTML=`<b>${d.n} · ${esc(d.t)}</b> › ${esc(XTAB[t])}${cur&&panes[t]?.contains(cur)?` › <em>${esc(cur.querySelector(".ph h2")?.textContent||"")}</em>`:""}`;}
  addEventListener("scroll",()=>{const h=document.documentElement,p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);$("#xprog").style.width=(p*100).toFixed(1)+"%";},{passive:true});
  // ---- sincronizar con tab()
  function xsync(t){const d=xdomDe(t);document.body.dataset.tab=t;XLS.set("x_last_"+d.k,t);
    bar.querySelectorAll(".xdom").forEach(b=>b.setAttribute("aria-current",b.dataset.d===d.k));
    $("#xsubs").style.setProperty("--c",`var(${d.c})`);$("#xsubs").innerHTML=d.tabs.map((x,i)=>`<button class="xsub" data-go="${x}" aria-current="${x===t?"page":"false"}"><span class="xn">${d.n}.${i+1}</span>${esc(XTAB[x])}</button>`).join("");
    cur=null;indice(t);miga(t);if(t==="inicio")portada();if(t==="radar")r1();if(t==="mando")g01();if(t==="atlas"){const f=$("#atlasfr");if(f&&!f.src)f.src=f.dataset.src;}document.title=`${XTAB[t]} · ADN Radar`;}
  const _tab=tab;tab=function(t,sub){if(!XTAB[t])t="inicio";if(zoomed)unzoom();_tab(t,sub);xsync(t);};
  // ---- portada
  let r3=null,pinit=false;
  function card(i){const c=$("#xcard");if(!i){c.classList.remove("on");return;}const col={"IA":"--herramientas","Economía":"--infra","Civilización":"--experiencia"}[i.capa]||"--signal";
    c.style.setProperty("--c",`var(${col})`);const u=xsafe(i.url),cre=i.crec==null?"":`${i.crec>=0?"+":""}${xnf(i.crec,1)}${i.transf==="log"?" %":""} en 12 meses`;
    c.innerHTML=`<button class="x" aria-label="Cerrar">✕</button><div class="k">${esc(i.capa)} · ${esc(R.sectores[i.sector]?.nombre||i.sector)}${i.sentido?"":" · contexto"}</div><h3>${esc(i.nombre)}</h3>
      <div class="sc"><b style="color:${xscol(i.score)}">${xnf(i.score,0)}</b><span>${esc(xanillo(i.score))}<br><small style="color:var(--dim)">hace 3 meses ${xnf(i.antes,0)}</small></span></div>
      ${xspark(i.serie,{col:css(col),log:i.transf==="log"})}<p>${esc(i.nota||"")} ${cre?`<b>${esc(cre)}</b>`:""}</p>
      <p style="color:var(--dim)">Último dato: ${esc((i.ultimo||[])[0]||"—")} · ${esc(i.unidad||"")} · ${esc(i.freq||"")}</p>
      <div class="row">${u?`<a class="xbtn" href="${esc(u)}" target="_blank" rel="noopener">Fuente: ${esc(i.fuente)} ↗</a>`:""}<button class="xbtn pri" data-rs="${esc(i.id)}">Ver en el radar →</button></div>`;
    c.classList.add("on");c.querySelector(".x").onclick=()=>{r3&&r3.select(null,false);card(null);};c.querySelector("[data-rs]").onclick=()=>window.RADARsel(i.id);}
  function portada(){if(pinit){r3&&r3.kick();return;}pinit=true;if(!R)return;
    const v=R.ita.valor;const hudHoy=()=>{$("#xita").innerHTML=`<span class="v" style="color:${xscol(v)}">${xnf(v,1)}</span><span class="e" style="color:${xscol(v)}">${esc(xanillo(v))}</span><span class="d">Índice de Transición Agéntica · hace 3 meses ${xnf(R.ita.antes,1)} · hace 12 meses ${xnf(R.ita.hace12m,1)}</span>`;};hudHoy();
    const CC={"IA":"--herramientas","Economía":"--infra","Civilización":"--experiencia"};
    $("#xcaps").innerHTML=Object.entries(R.capas).map(([k,c])=>`<div class="xh-cap" style="--c:var(${CC[k]})"><span>${esc(k)}</span><span class="bar"><i style="width:0"></i><u style="left:${c.antes||0}%"></u></span><b style="color:${xscol(c.score)}">${xnf(c.score,1)}</b></div>`).join("");
    const capsHoy=()=>$("#xcaps").querySelectorAll(".xh-cap").forEach((c,j)=>{const sc=Object.values(R.capas)[j].score;c.querySelector(".bar i").style.width=(sc||0)+"%";c.querySelector(":scope>b").textContent=xnf(sc,1);});setTimeout(capsHoy,120);
    const trim=f=>`T${Math.ceil(+f.slice(5,7)/3)} ${f.slice(0,4)}`,H=R.historia||[],HI=R.historia_ind;
    window.__xhud=k=>{if(k==null){hudHoy();capsHoy();return;}
      const h=H[k],iv=h[1];$("#xita").innerHTML=`<span class="v" style="color:${xscol(iv)}">${xnf(iv,1)}</span><span class="e" style="color:${xscol(iv)}">${esc(xanillo(iv))}</span><span class="d">Índice de Transición Agéntica en <b style="color:var(--signal)">${trim(h[0])}</b> · hoy ${xnf(R.ita.valor,1)}</span>`;
      const ks=Object.keys(R.capas),idx={"IA":2,"Economía":3,"Civilización":4};$("#xcaps").querySelectorAll(".xh-cap").forEach((c,j)=>{const val=h[idx[ks[j]]];c.querySelector(".bar i").style.width=(val||0)+"%";c.querySelector(":scope>b").textContent=xnf(val,1);});};
    $("#xhp").textContent=`Cada columna es uno de los ${R.indicadores.length} indicadores oficiales del radar. Su distancia al centro marca el ritmo (centro = acelera fuerte); su altura, el impulso: cuánto cambió en 3 meses, con punta verde si sube y naranja si baja. Arrastra para girar y toca una columna para ver su fuente.`;
    {const m=document.createElement("div");m.className="xh-secm";m.innerHTML=Object.values(R.sectores).sort((a,b)=>(b.score??-1)-(a.score??-1)).map(s=>`<span>${esc(s.nombre)}<b style="color:${xscol(s.score)}">${s.score==null?"—":xnf(s.score,0)}</b></span>`).join("");$("#x3dsec").appendChild(m);}
    $("#xleg").innerHTML=Object.entries(CC).map(([k,c])=>`<span><i style="background:var(${c})"></i>${k}</span>`).join("")+`<span><i style="border:1px solid var(--dim)"></i>hueca = contexto</span><span><b style="color:#4ee0a0">▲</b> sube <b style="color:#ff7a45">▼</b> baja</span><span>— estela: hace 3 meses</span>`;
    const mov=R.indicadores.filter(i=>i.score!=null&&i.antes!=null).sort((a,b)=>Math.abs(b.score-b.antes)-Math.abs(a.score-a.antes)).slice(0,8);
    $("#xmovl").innerHTML=mov.map(i=>{const dlt=i.score-i.antes,c=dlt>=0?"#4ee0a0":"#ff7a45";return `<button class="xmv" data-rs="${esc(i.id)}" style="--c:${c}"><small>${esc(i.capa)} · ${esc(R.sectores[i.sector]?.nombre||"")}</small><b>${esc(i.nombre)}</b><span class="d"><strong style="color:${xscol(i.score)}">${xnf(i.score,0)}</strong><span style="color:${c}">${dlt>=0?"▲":"▼"} ${xnf(Math.abs(dlt),1)} pts</span></span>${xspark(i.serie,{h:34,col:c,log:i.transf==="log"})}</button>`;}).join("");
    $("#xmovl").querySelectorAll("[data-rs]").forEach(b=>b.onclick=()=>window.RADARsel(b.dataset.rs));
    const cnt={inicio:"",radar:`${R.indicadores.length} indicadores`,soberania:`${paises} países`,casos:`${casos.length} casos`,biblioteca:`${bib.length} fuentes`,aof:`${(aof.procesos||[]).length} procesos`,mando:`${D.kpis?.nodos||0} nodos`,personas:`${(D.personas||[]).length} personas`,arcs:`${(D.arcs||[]).length} riesgos`,futuro:`${h27.length||""} hitos`};
    $("#xcapasl").innerHTML=XDOM.map(d=>`<div class="xcapa" data-n="${d.n}" style="--c:var(${d.c})"><div class="k">Capa ${d.n}</div><h3>${esc(d.t)}</h3><p><b style="color:#e6edf3">${esc(d.q)}</b></p><p>${esc(d.d)}</p><ul>${d.tabs.map(t=>`<li><button data-go="${t}">${esc(XTAB[t])}<span>${esc(cnt[t]||"")} →</span></button></li>`).join("")}</ul></div>`).join("");
    const host=$("#x3d");x3dLoad().then(()=>{r3=xRadar3D(host,R,{onSelect:card,shift:.07,r:34,ty:-1.2,clave:XLS.get("x_clave",true)});
      $("#xctl").innerHTML=`<button data-v="iso" aria-pressed="true">Perspectiva</button><button data-v="top">Cenital</button><button data-v="side">Perfil</button><button data-z="0.8" aria-label="Acercar">＋</button><button data-z="1.25" aria-label="Alejar">－</button><button data-a aria-pressed="${!RM}">Giro</button><button data-clave aria-pressed="${r3.clave()}" title="Resaltar solo los indicadores que más se movieron">${r3.clave()?"Vista: clave":"Vista: todos"}</button><button data-alt title="Qué mide la altura de las columnas">Altura: ${r3.alt()==="impulso"?"impulso":"ritmo"}</button>${xBloomOK()?`<button data-b aria-pressed="false">Brillo</button>`:""}`;
      $("#xctl").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.v){r3.view(b.dataset.v);$("#xctl").querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",x===b));}else if(b.dataset.z)r3.zoom(+b.dataset.z);else if(b.hasAttribute("data-clave")){const v=!r3.clave();r3.setClave(v);XLS.set("x_clave",v);b.setAttribute("aria-pressed",v);b.textContent=v?"Vista: clave":"Vista: todos";}
        else if(b.hasAttribute("data-alt")){const m=r3.alt()==="impulso"?"ritmo":"impulso";r3.setAlt(m);b.textContent="Altura: "+m;}
        else if(b.hasAttribute("data-b")){const on=b.getAttribute("aria-pressed")!=="true";b.textContent="…";r3.setBloom(on).then(ok=>{b.textContent="Brillo";b.setAttribute("aria-pressed",!!(on&&ok));XLS.set("x_bloom",!!(on&&ok));});}
        else{const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);r3.toggleAuto(on);}};
      if(xBloomOK()&&XLS.get("x_bloom",true)){const bb=$("#xctl").querySelector("[data-b]");r3.setBloom(true).then(ok=>{if(bb)bb.setAttribute("aria-pressed",!!ok);});}
      if(H.length>2&&HI&&HI.s&&HI.s.length===H.length)maquina();
      const h=document.createElement("div");h.className="x3hint";h.textContent=matchMedia("(pointer:coarse)").matches?"Desliza en horizontal para girar · pellizca para acercar":"Arrastra para girar · Ctrl + rueda para acercar · clic en una columna";host.appendChild(h);setTimeout(()=>h.style.opacity=0,6000);
    }).catch(()=>{host.classList.add("x3off");host.innerHTML=`<div class="x3off" style="height:100%">La vista 3D necesita WebGL y la biblioteca three.js (cdnjs). <br>Abre el <a href="#radar" data-go="radar">radar 2D</a>.</div>`;});}
  // ---- máquina del tiempo
  function maquina(){const H=R.historia,HI=R.historia_ind,n=H.length,hud=window.__xhud,trim=f=>`T${Math.ceil(+f.slice(5,7)/3)} ${f.slice(0,4)}`;
    const t0=Date.parse(H[0][0]),t1=Date.parse(H[n-1][0]),fr=f=>(Date.parse(f)-t0)/(t1-t0);
    const el=document.createElement("div");el.className="xtime";el.setAttribute("aria-label","Máquina del tiempo del radar");
    el.innerHTML=`<button class="xt-play" aria-label="Reproducir la historia">▶</button><div class="xt-track"><div class="xt-hitos">${XHITOS.map((h,j)=>fr(h[0])>=0&&fr(h[0])<=1?`<button data-h="${j}" style="left:${(fr(h[0])*100).toFixed(2)}%" title="${esc(h[0]+" · "+h[1])}" aria-label="${esc(h[1])}"></button>`:"").join("")}</div><input type="range" min="0" max="${n-1}" value="${n-1}" step="1" aria-label="Trimestre"><div class="xt-ej"><span>${H[0][0].slice(0,4)}</span><span>${H[n-1][0].slice(0,4)}</span></div></div><div class="xt-lbl"><b>Hoy</b><span>ITA ${xnf(R.ita.valor,1)}</span></div>`;
    const call=document.createElement("div");call.className="xt-call";call.hidden=true;
    $("#x3dsec").appendChild(el);$("#x3dsec").appendChild(call);
    const rg=el.querySelector("input"),lbl=el.querySelector(".xt-lbl"),pb=el.querySelector(".xt-play");let k=n-1,tm=null,ultH=null;
    function hito(k){if(k===n-1){call.hidden=true;ultH=null;return;}const a=k>0?Date.parse(H[k-1][0]):-1e15,b=Date.parse(H[k][0]);const hs=XHITOS.filter(h=>{const d=Date.parse(h[0]);return d>a&&d<=b;});
      if(!hs.length)return;const h=hs[hs.length-1];if(ultH===h)return;ultH=h;const u=xsafe(h[3]);
      call.hidden=false;call.innerHTML=`<small>${esc(h[0])} · hito</small><b>${esc(h[1])}</b><span>${esc(h[2])}</span>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">fuente ↗</a>`:""}`;call.classList.remove("pop");void call.offsetWidth;call.classList.add("pop");}
    function ir(nk,user){k=Math.max(0,Math.min(n-1,nk));rg.value=k;const hoy=k===n-1;
      r3.setScores(hoy?null:Object.fromEntries(HI.ids.map((id,j)=>[id,HI.s[k][j]])),trim(H[k][0]),H[k][5],k>0?Object.fromEntries(HI.ids.map((id,j)=>[id,HI.s[k-1][j]])):null);hud(hoy?null:k);
      lbl.innerHTML=hoy?`<b>Hoy</b><span>ITA ${xnf(R.ita.valor,1)}</span>`:`<b>${trim(H[k][0])}</b><span>ITA ${xnf(H[k][1],1)}</span>`;el.classList.toggle("past",!hoy);hito(k);
      el.querySelectorAll(".xt-hitos button").forEach(b=>b.classList.toggle("on",Date.parse(XHITOS[+b.dataset.h][0])<=Date.parse(H[k][0])));
      if(user)parar();}
    function parar(){if(tm){clearInterval(tm);tm=null;}pb.textContent="▶";pb.setAttribute("aria-label","Reproducir la historia");}
    function play(){if(tm){parar();return;}if(k>=n-1)ir(0);ultH=null;pb.textContent="❚❚";pb.setAttribute("aria-label","Pausar");tm=setInterval(()=>{if(k>=n-1){parar();return;}ir(k+1);},RM?1500:850);}
    pb.onclick=play;rg.oninput=()=>ir(+rg.value,true);
    el.querySelectorAll(".xt-hitos button").forEach(b=>b.onclick=()=>{const d=Date.parse(XHITOS[+b.dataset.h][0]);let j=H.findIndex(x=>Date.parse(x[0])>=d);if(j<0)j=n-1;ultH=null;ir(j,true);});
    ir(n-1);}
  // ---- radar R1: interruptor 3D/2D
  let r1done=false,r13=null;
  function r1(){if(r1done)return;r1done=true;const box=$("#rpolarbox");if(!box||!x3dOK())return;const ph=box.closest("section").querySelector(".ph");
    const tg=document.createElement("span");tg.className="xtog";tg.innerHTML=`<button data-m="3d">3D</button><button data-m="2d">2D</button>`;ph.insertBefore(tg,ph.querySelector(".xzm"));
    const host=document.createElement("div");host.className="x3host";box.appendChild(host);
    const pref=XLS.get("x_r3",innerWidth>=760);
    const set=on=>{tg.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",(b.dataset.m==="3d")===on));box.classList.toggle("x3on",on);XLS.set("x_r3",on);
      if(on&&!r13)x3dLoad().then(()=>{r13=xRadar3D(host,R,{compact:true,r:31,onSelect:i=>i&&window.RADARsel(i.id)});filt();}).catch(()=>set(false));if(!on)dispatchEvent(new Event("resize"));else r13&&r13.kick();};
    const filt=()=>{if(!r13)return;const caps=new Set([...$("#rchips").querySelectorAll("button[data-c]")].filter(b=>b.getAttribute("aria-pressed")==="true").map(b=>b.dataset.c));const solo=$("#rchips").querySelector('button[data-x="idx"]')?.getAttribute("aria-pressed")==="true";r13.filter(i=>caps.has(i.capa)&&(!solo||i.sentido));};
    $("#rchips").addEventListener("click",()=>setTimeout(filt,0));
    tg.onclick=e=>{const b=e.target.closest("button");if(b)set(b.dataset.m==="3d");};set(pref);}
  // ---- grafo 01: interruptor 3D/2D
  let g1done=false,g3=null,g3on=false;
  function g01(){if(g1done)return;g1done=true;const box=$(".graphbox");if(!box||!x3dOK())return;const ph=box.closest("section").querySelector(".ph");
    const tg=document.createElement("span");tg.className="xtog";tg.innerHTML=`<button data-m="3d">3D</button><button data-m="2d">2D</button>`;ph.insertBefore(tg,ph.querySelector(".sync")||ph.querySelector(".xzm"));
    const host=document.createElement("div");host.className="x3host";box.appendChild(host);
    const set=on=>{g3on=on;tg.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",(b.dataset.m==="3d")===on));box.classList.toggle("x3on",on);XLS.set("x_g3",on);
      if(on&&!g3)x3dLoad().then(()=>{g3=xGraph3D(host,D,{on2d:id=>{set(false);setTimeout(()=>fADN&&fADN(id),80);}});}).catch(()=>set(false));if(!on)setTimeout(()=>dispatchEvent(new Event("resize")),20);};
    tg.onclick=e=>{const b=e.target.closest("button");if(b)set(b.dataset.m==="3d");};set(XLS.get("x_g3",innerWidth>=900));}
  const fADN=window.ADNfocus;if(fADN)window.ADNfocus=id=>{if(g3on&&g3){tab("mando");setTimeout(()=>{document.querySelector('[aria-label="Grafo ADN"]')?.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"});g3.select(id);},80);}else fADN(id);};
  // ---- buscador global (Ctrl+K)
  const pal=document.createElement("div");pal.className="xpal";pal.hidden=true;pal.setAttribute("role","dialog");pal.setAttribute("aria-label","Buscar en el portal");
  pal.innerHTML=`<div class="xpal-b"><input id="xpq" type="search" placeholder="Busca un indicador, caso, sector, país, fuente, persona, riesgo, tecnología…" aria-label="Buscar" autocomplete="off"><div class="xpal-l" id="xpl" role="listbox"></div><div class="xpal-f"><span>↑↓ moverse</span><span>Enter abrir</span><span>Esc cerrar</span><span>G inicio · [ ] pestaña anterior/siguiente</span></div></div>`;document.body.appendChild(pal);
  let IDX=null,res=[],ix=0;
  function indexar(){const X=[],add=(g,ic,c,n,s,go)=>X.push({g,ic,c,n:String(n||""),s:String(s||""),go,k:xnorm(n),ks:xnorm(s)});
    XORD.forEach(t=>add("Secciones","▣","--signal",XTAB[t],xdomDe(t).t+" · "+(LEDE[t]?.q||"portada"),()=>tab(t)));
    XORD.forEach(t=>secsDe(t).forEach(s=>add("Paneles","◧","--dim",s.querySelector(".ph h2").textContent,XTAB[t]+" · "+(s.querySelector(".ph .sub")?.textContent||""),()=>{tab(t);setTimeout(()=>s.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"}),90);})));
    ["inicio","mapa","ciclo","aal","ara","aim","kpi","aic","evo","glo"].forEach(v=>add("Framework AOF","◆","--agentes","AOF · "+v.toUpperCase(),"vista del framework",()=>tab("aof",v)));
    (R?.indicadores||[]).forEach(i=>add("Indicadores","◉","--herramientas",i.nombre,`${i.capa} · ritmo ${xnf(i.score,0)} · ${i.fuente}`,()=>window.RADARsel(i.id)));
    (C.sectores||[]).forEach(s=>add("Sectores","▤","--experiencia",`${s.id} · ${s.nombre}`,`CIIU ${s.ciiu||""} · ${(s.reguladores_pe||[]).join(", ")}`,()=>window.SECsel&&window.SECsel(s.id)));
    Object.entries(C.paises||{}).forEach(([c,p])=>add("Países","⚑","--experiencia",p.nombre||c,"perfil de soberanía IA",()=>window.SOBpais&&window.SOBpais(c)));
    const NP=C.nombres_pais||{},NS=Object.fromEntries((C.sectores||[]).map(s=>[s.id,s.nombre]));
    casos.forEach(c=>add("Casos","✦","--infra",c.titulo,`${c.org} · ${NP[c.pais]||c.pais} · ${c.sector} ${NS[c.sector]||""} · evidencia ${c.evidencia}`,()=>window.CASOsel&&window.CASOsel(c.id)));
    bib.forEach(b=>add("Fuentes","§","--gobierno",b.titulo,`${b.emisor} · ${NP[b.ambito]||b.ambito} · ${b.tipo}`,()=>window.BIBsel&&window.BIBsel(b.id)));
    (D.personas||[]).forEach(p=>add("Personas","☺","--modelos",p.nombre,`${p.rol||""} · ${p.org||""}`,()=>window.PERsel&&window.PERsel(p.id)));
    (D.arcs||[]).forEach(a=>add("Riesgos ARCS","△","--agentes",a.nombre,`${a.cat_nombre||a.cat} · ${a.sub||""}`,()=>window.ARCSsel&&window.ARCSsel(a.id)));
    const AV={pila:"Pila L0–L13",cronologia:"Cronología 1943–2026",curriculo:"Currículo doctoral",algoritmos:"Inventario de algoritmos",modelos:"Matriz de modelos",labs:"Laboratorios",personas:"Científicos",herramientas:"Herramientas",casos:"Casos de éxito",skills:"Mapa de skills",fuentes:"Radar de fuentes",tutor:"Tutor IA"};
    Object.entries(AV).forEach(([v,l])=>add("Atlas","⌬","--memoria","Atlas · "+l,"Atlas de arquitectura agéntica",()=>atlasIr({vista:v})));
    (XATLAS.capas||[]).forEach(c=>add("Atlas","⌬","--memoria",`L${c.n} · ${c.name}`,"Atlas · "+(c.short||""),()=>atlasIr({capa:c.n})));
    (D.nodos||[]).forEach(n=>add("Grafo","◌","--herramientas",n.nombre,`${n.tipo} · ${(D.grupos||{})[n.grupo]||n.grupo}`,()=>window.ADNfocus&&window.ADNfocus(n.id)));
    return X;}
  const hl=(s,q)=>{if(!q)return esc(s);const t=xnorm(s),k=t.indexOf(q.split(" ")[0]);return k<0?esc(s):esc(s.slice(0,k))+"<mark>"+esc(s.slice(k,k+q.split(" ")[0].length))+"</mark>"+esc(s.slice(k+q.split(" ")[0].length));};
  function buscar(){const q=xnorm($("#xpq").value.trim()),ws=q.split(/\s+/).filter(Boolean);
    if(!ws.length)res=IDX.filter(x=>x.g==="Secciones");
    else{res=IDX.map(x=>{if(!ws.every(w=>x.k.includes(w)||x.ks.includes(w)))return null;let s=0;ws.forEach(w=>{if(x.k.startsWith(w))s+=6;else if(x.k.includes(" "+w))s+=4;else if(x.k.includes(w))s+=3;else s+=1;});if(x.g==="Secciones")s+=3;if(x.g==="Casos"||x.g==="Indicadores")s+=1;if(x.g==="Grafo")s-=1;return [s,x];}).filter(Boolean).sort((a,b)=>b[0]-a[0]);const G=new Map();res.forEach(([sc,x])=>{if(!G.has(x.g))G.set(x.g,[]);G.get(x.g).push(x);});const cap=G.size===1?60:9;res=[...G.values()].flatMap(v=>v.slice(0,cap));}
    ix=0;pintar(ws.join(" "));}
  function pintar(q){let g="",h="";res.forEach((x,i)=>{if(x.g!==g){g=x.g;h+=`<div class="xpal-g">${esc(g)}</div>`;}h+=`<button class="xpal-i" role="option" data-i="${i}" aria-selected="${i===ix}"><span class="ic" style="--c:var(${x.c})">${x.ic}</span><span><b>${hl(x.n,q)}</b><small>${esc(x.s)}</small></span><em>${esc(x.g)}</em></button>`;});
    $("#xpl").innerHTML=h||`<p style="padding:14px;color:var(--dim)">Sin resultados. Prueba con otra palabra (sin tildes también funciona).</p>`;$("#xpl").querySelectorAll(".xpal-i").forEach(b=>{b.onclick=()=>abrir(+b.dataset.i);b.onmousemove=()=>{if(ix!==+b.dataset.i){ix=+b.dataset.i;marcar();}};});}
  const marcar=()=>{$("#xpl").querySelectorAll(".xpal-i").forEach(b=>b.setAttribute("aria-selected",+b.dataset.i===ix));$("#xpl").querySelector('[aria-selected="true"]')?.scrollIntoView({block:"nearest"});};
  function abrir(i){const x=res[i];if(!x)return;cerrarPal();x.go();}
  function abrirPal(){if(!IDX)IDX=indexar();pal.hidden=false;$("#xpq").value="";$("#xpq").focus();buscar();}
  function cerrarPal(){pal.hidden=true;}
  $("#xpq").addEventListener("input",buscar);
  $("#xpq").addEventListener("keydown",e=>{if(e.key==="ArrowDown"){e.preventDefault();ix=Math.min(res.length-1,ix+1);marcar();}else if(e.key==="ArrowUp"){e.preventDefault();ix=Math.max(0,ix-1);marcar();}else if(e.key==="Enter"){e.preventDefault();abrir(ix);}});
  pal.addEventListener("click",e=>{if(e.target===pal)cerrarPal();});$("#xsearch").onclick=abrirPal;
  // ---- atlas: navegación, índice y puente del tutor (capacidad sample de esta página)
  window.ATLASir=m=>atlasIr(m);
  function atlasIr(m){tab("atlas");const f=$("#atlasfr");if(!f)return;if(!f.src)f.src=f.dataset.src;const go=()=>f.contentWindow&&f.contentWindow.postMessage(Object.assign({atlas:"ir"},m),"*");
    if(f.dataset.listo)setTimeout(go,60);else f.addEventListener("load",()=>setTimeout(go,200),{once:true});}
  const ACT={};
  addEventListener("message",async e=>{const f=$("#atlasfr");if(!f||e.source!==f.contentWindow)return;const d=e.data||{},rep=m=>f.contentWindow.postMessage(Object.assign({id:d.id},m),"*");
    if(d.atlas==="indice"){XATLAS.capas=d.capas||[];f.dataset.listo=1;IDX=null;return;}
    const S=async()=>{try{return window.claude&&window.claude.use?await window.claude.use("sample"):null;}catch(err){return null;}};
    if(d.atlas==="has"){rep({t:"has",ok:!!(await S())});}
    else if(d.atlas==="abort"){ACT[d.id]&&ACT[d.id].abort();}
    else if(d.atlas==="sample"){const s=await S();if(!s){rep({t:"err",code:"unavailable"});return;}const ac=new AbortController();ACT[d.id]=ac;
      try{const r=await s(String(d.input||"").slice(0,20000),{signal:ac.signal,modelTier:d.modelTier==="complex"?"complex":"default",cache:false,onText:({text})=>rep({t:"text",text})});rep({t:"done",text:r.text,truncated:r.truncated});}
      catch(err){rep({t:"err",code:err&&err.code,message:err&&err.message,text:err&&err.text});}finally{delete ACT[d.id];}}});
  // ---- recorrido guiado
  const PASOS=[
    {t:"inicio",s:"#x3dsec",h:"El Observatorio en 3D",p:"Cada columna es un indicador oficial (Epoch AI, FRED, OCDE, Banco Mundial…). Cuanto más alta y más cerca del centro, más acelera. El color es la capa: azul IA, ámbar Economía, verde Civilización. Arrastra para girar y toca una columna."},
    {t:"inicio",s:"#xmov",h:"Qué se movió",p:"Los ocho indicadores que más cambiaron de ritmo en tres meses. Cada tarjeta lleva a la ficha con su serie y su fuente."},
    {t:"inicio",s:"#xcapas",h:"Cuatro capas de profundidad",p:"Pulso (cómo va), Consultoría (qué hacer), Framework (cómo operar) y Ecosistema (quién y con qué riesgos). La barra superior siempre te dice en qué capa estás."},
    {t:"radar",s:"#sec-radar",h:"El índice ITA",p:"50 es el ritmo histórico normal. Los pesos de las tres capas son un juicio: muévelos y el índice se recalcula con los tuyos."},
    {t:"radar",s:"#rpolarbox",h:"Radar en 3D o 2D",p:"El mismo radar dentro de la pestaña, con los filtros por capa. Cambia a 2D si prefieres una lectura plana; tu preferencia se recuerda."},
    {t:"radar",s:'section[aria-label="Sectores"]',h:"Ocho frentes",p:"Ritmo actual y de hace tres meses por frente (capacidad, cómputo, inversión, adopción…), con la acción recomendada para cada uno."},
    {t:"soberania",s:'[data-pane="soberania"] section.p:not(.xlede)',h:"Soberanía IA",p:"Perfiles de América Latina y Europa en 7 pilares, medidos siempre frente a los dos referentes globales, EE. UU. y China, con hechos fechados y su fuente oficial. Incluye el evaluador ESIA para clientes (se guarda solo en tu navegador)."},
    {t:"casos",s:'[data-pane="casos"] section.p:not(.xlede)',h:"Casos por sector",p:"La bitácora de casos de automatización en los 19 sectores WACLIQ, con nivel de evidencia y enlace a la fuente."},
    {t:"biblioteca",s:'[data-pane="biblioteca"] section.p:not(.xlede)',h:"Biblioteca verificada",p:"Todas las fuentes en un solo lugar, con estado del enlace y copia archivada."},
    {t:"mando",s:'section[aria-label="Grafo ADN"]',h:"El grafo ADN en 3D",p:"Framework, inventario y GitHub como un solo organismo. Toca un nodo: la cámara vuela hacia él y se aíslan sus vínculos."},
    {t:"simulador",s:"#sec-sim",h:"El simulador: la IA explicada en 3D",p:"Diez capítulos animados, del chip al enjambre de agentes y al AOF. Reprodúcelo como exposición y activa la narración por voz."},
    {t:"inicio",s:".xbar",h:"Atajos para ir rápido",p:"Ctrl + K o / abre el buscador global (indicadores, casos, fuentes, personas, riesgos, nodos). G vuelve al inicio, [ y ] cambian de pestaña y ⤢ amplía cualquier panel."}];
  const tb=document.createElement("div");tb.className="xtour";tb.hidden=true;tb.setAttribute("role","dialog");tb.setAttribute("aria-live","polite");document.body.appendChild(tb);let tp=-1,spot=null;
  const xtour={start(){tp=0;this.go();},go(){const P=PASOS[tp];if(!P)return this.end();tab(P.t);setTimeout(()=>{spot&&spot.classList.remove("xspot");spot=document.querySelector(P.s);if(spot){if(!spot.classList.contains("xbar"))spot.classList.add("xspot");spot.scrollIntoView({behavior:RM?"auto":"smooth",block:"center"});}
      tb.hidden=false;tb.innerHTML=`<div class="k">Recorrido · paso ${tp+1} de ${PASOS.length}</div><div class="dots">${PASOS.map((_,i)=>`<i class="${i<=tp?"on":""}"></i>`).join("")}</div><h3>${esc(P.h)}</h3><p>${esc(P.p)}</p><div class="row"><button class="xbtn" data-a="end">Salir</button><span style="display:flex;gap:6px">${tp?'<button class="xbtn" data-a="prev">← Atrás</button>':""}<button class="xbtn pri" data-a="next">${tp===PASOS.length-1?"Terminar":"Siguiente →"}</button></span></div>`;
      tb.querySelectorAll("button").forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==="end")xtour.end();else{tp+=a==="next"?1:-1;xtour.go();}});tb.querySelector('[data-a="next"]').focus({preventScroll:true});},140);},
    end(){tp=-1;tb.hidden=true;spot&&spot.classList.remove("xspot");spot=null;XLS.set("x_tour_visto",1);}};
  // ---- teclado
  addEventListener("keydown",e=>{const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();pal.hidden?abrirPal():cerrarPal();return;}
    if(e.key==="Escape"){if(!pal.hidden)cerrarPal();else if(tp>=0)xtour.end();else if(zoomed)unzoom();return;}
    if(typing||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==="/"){e.preventDefault();abrirPal();}
    else if(e.key==="g"||e.key==="G")tab("inicio");
    else if(e.key==="]"||e.key==="["){const i=XORD.indexOf(document.body.dataset.tab),j=i+(e.key==="]"?1:-1);if(XORD[j])tab(XORD[j]);}
    else if(tp>=0&&e.key==="ArrowRight"){tp++;xtour.go();}else if(tp>=0&&e.key==="ArrowLeft"&&tp>0){tp--;xtour.go();}});
}
