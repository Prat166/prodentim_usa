/* ====== CONFIG: replace with your real ClickBank HopLink ====== */
const AFFILIATE_LINK = "https://849a8ayw1hvu7x6lucp72rxc0j.hop.clickbank.net";
/* ============================================================== */

document.documentElement.classList.add('js');
document.querySelectorAll('[data-affiliate]').forEach(a => { a.href = AFFILIATE_LINK; });
document.getElementById('yr').textContent = new Date().getFullYear();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- Content (names only; no effect claims) ---- */
const INGREDIENTS = [
  ['Lactobacillus paracasei','Probiotic strain'],
  ['Lactobacillus reuteri','Probiotic strain'],
  ['B. lactis BL-04','Probiotic strain'],
  ['Streptococcus salivarius','Probiotic strain (confirm on label)'],
  ['Inulin','Plant fiber'],
  ['Malic acid','Organic acid'],
  ['Tricalcium phosphate','Mineral compound'],
  ['Peppermint','Flavoring botanical']
];
document.getElementById('ingGrid').innerHTML = INGREDIENTS.map(([n,t]) =>
  `<article class="glass card tilt reveal"><div class="gem" aria-hidden="true"></div><h3>${n}</h3><span class="tag">${t}</span><p>Listed in public product information. Verify on the official label.</p></article>`).join('');

const FAQ = [
 ['Is this the official ProDentim website?','No. This is an independent affiliate review site. Purchases are completed on the seller\'s official page.'],
 ['Does ProDentim treat or cure any condition?','No such claim is made here. It is a dietary supplement and is not intended to diagnose, treat, cure or prevent any disease.'],
 ['Will it whiten teeth or fix bad breath?','We cannot promise any result. Experiences vary, and persistent oral problems should be checked by a dentist.'],
 ['Who should talk to a professional first?','Anyone pregnant, nursing, immunocompromised, on medication or managing a health condition should ask a doctor or dentist before taking a new supplement.'],
 ['What about price and refunds?','Those are set by the seller and can change. Read the current terms on the official page before buying.'],
 ['Do you earn money from this page?','Yes, we may earn a commission from qualifying purchases made through our links, at no extra cost to you.']
];
const acc = document.getElementById('acc');
acc.innerHTML = FAQ.map(([q,a],i) =>
 `<div class="acc-i reveal"><button class="acc-q" aria-expanded="false" aria-controls="a${i}" id="q${i}">${q}<i aria-hidden="true"></i></button><div class="acc-a" id="a${i}" role="region" aria-labelledby="q${i}"><div><p>${a}</p></div></div></div>`).join('');
acc.addEventListener('click', e => {
  const b = e.target.closest('.acc-q'); if(!b) return;
  const open = b.getAttribute('aria-expanded') === 'true';
  acc.querySelectorAll('.acc-q').forEach(x => x.setAttribute('aria-expanded','false'));
  b.setAttribute('aria-expanded', String(!open));
});

/* ---- Nav ---- */
const nav = document.getElementById('nav'), burger = document.getElementById('burger'), menu = document.getElementById('menu');
addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > 40), {passive:true});
burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
menu.addEventListener('click', e => { if(e.target.tagName==='A'){ menu.classList.remove('open'); burger.setAttribute('aria-expanded','false'); }});

/* ---- Card tilt (pointer devices only) ---- */
if (!reduce && matchMedia('(hover:hover)').matches) {
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.tilt'); if(!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5;
    c.style.transform = `perspective(800px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateZ(8px)`;
  });
  document.addEventListener('pointerout', e => { const c = e.target.closest && e.target.closest('.tilt'); if(c) c.style.transform=''; });
}

/* ---- GSAP ---- */
const scrollState = { p: 0 };
if (window.gsap && window.ScrollTrigger && !reduce) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero-copy > *', { opacity:0, y:40, duration:1, stagger:.1, ease:'power3.out' });
  gsap.utils.toArray('.reveal').forEach(el => gsap.to(el, { opacity:1, y:0, duration:.9, ease:'power3.out', scrollTrigger:{ trigger:el, start:'top 88%', once:true }}));
  gsap.to(scrollState, { p:1, ease:'none', scrollTrigger:{ trigger:'.hero', start:'top top', end:'bottom top', scrub:true }});
  gsap.to('.orb', { scale:1.25, scrollTrigger:{ trigger:'.final', scrub:true }});
} else {
  document.querySelectorAll('.reveal').forEach(el => { el.style.opacity=1; el.style.transform='none'; });
}

/* ---- Three.js hero ---- */
function initScene(){
  const canvas = document.getElementById('scene');
  if (!window.THREE) { canvas.style.display='none'; return; }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:'high-performance'}); }
  catch(e){ canvas.style.display='none'; return; }
  const small = innerWidth < 820;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100); camera.position.set(0,.2,9);

  /* reflections: tiny procedural studio environment */
  const envScene = new THREE.Scene();
  [[0x2fe6d2,[-6,3,2],[4,6]],[0x2f7bff,[6,2,-2],[4,8]],[0xffffff,[0,7,0],[8,3]]].forEach(([c,p,s]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s[0],s[1]), new THREE.MeshBasicMaterial({color:c, side:THREE.DoubleSide}));
    m.position.set(...p); m.lookAt(0,0,0); envScene.add(m);
  });
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(envScene, .04).texture;

  const key = new THREE.DirectionalLight(0xbfe8ff, 1.6); key.position.set(3,6,5); key.castShadow = true;
  key.shadow.mapSize.set(1024,1024); key.shadow.camera.left=-4; key.shadow.camera.right=4; key.shadow.camera.top=4; key.shadow.camera.bottom=-4;
  const rim = new THREE.PointLight(0x2f7bff, 30, 20); rim.position.set(-4,2,-3);
  const fill = new THREE.PointLight(0x2fe6d2, 18, 20); fill.position.set(4,-1,3);
  scene.add(key, rim, fill, new THREE.AmbientLight(0x4466aa, .35));

  /* label texture (generic, illustrative) */
  const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 512;
  const g = lc.getContext('2d');
  const lg = g.createLinearGradient(0,0,1024,512); lg.addColorStop(0,'#071a4d'); lg.addColorStop(.6,'#0d4f8f'); lg.addColorStop(1,'#1fd3c4');
  g.fillStyle = lg; g.fillRect(0,0,1024,512);
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3;
  for(let i=0;i<5;i++){ g.beginPath(); g.arc(150+i*180,256,70+i*8,0,7); g.stroke(); }
  g.fillStyle = '#fff'; g.textAlign = 'center';
  g.font = '700 72px Sora, sans-serif'; g.fillText('ORAL PROBIOTIC', 512, 230);
  g.font = '400 38px Figtree, sans-serif'; g.fillText('Illustrative 3D model', 512, 300);
  const labelTex = new THREE.CanvasTexture(lc); labelTex.encoding = THREE.sRGBEncoding; labelTex.anisotropy = 4;

  const bottle = new THREE.Group();
  const prof = [[0,0],[.95,0],[1,.06],[1,2.1],[.96,2.3],[.8,2.5],[.55,2.62],[.5,2.7],[0,2.7]].map(p => new THREE.Vector2(p[0],p[1]));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), new THREE.MeshPhysicalMaterial({color:0xf3f8ff, roughness:.18, metalness:0, clearcoat:1, clearcoatRoughness:.08, envMapIntensity:1.4}));
  body.castShadow = true;
  const label = new THREE.Mesh(new THREE.CylinderGeometry(1.012,1.012,1.55,72,1,true), new THREE.MeshStandardMaterial({map:labelTex, roughness:.45, metalness:.1}));
  label.position.y = 1.2;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.62,.64,.62,64), new THREE.MeshPhysicalMaterial({color:0x0a2a6e, roughness:.28, metalness:.55, clearcoat:.8}));
  cap.position.y = 3.0; cap.castShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.64,.035,16,64), new THREE.MeshStandardMaterial({color:0x2fe6d2, emissive:0x1aa89a, emissiveIntensity:.7, metalness:.8, roughness:.25}));
  ring.rotation.x = Math.PI/2; ring.position.y = 2.7;
  bottle.add(body,label,cap,ring); bottle.position.y = -1.6; bottle.rotation.z = .08;
  const holder = new THREE.Group(); holder.add(bottle); scene.add(holder);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14,14), new THREE.ShadowMaterial({opacity:.35}));
  floor.rotation.x = -Math.PI/2; floor.position.y = -1.65; floor.receiveShadow = true; scene.add(floor);

  /* floating abstract shapes */
  const shapes = [];
  const sm = new THREE.MeshPhysicalMaterial({color:0x4aa8ff, roughness:.08, metalness:.1, transparent:true, opacity:.5, clearcoat:1});
  for(let i=0;i<(small?5:9);i++){
    const geo = i%3===0 ? new THREE.TorusGeometry(.35,.1,16,40) : i%3===1 ? new THREE.IcosahedronGeometry(.3,0) : new THREE.SphereGeometry(.22,24,24);
    const m = new THREE.Mesh(geo, sm); const a = Math.random()*6.28, r = 2.3+Math.random()*2.2;
    m.position.set(Math.cos(a)*r, (Math.random()-.5)*4.5, Math.sin(a)*r-1); m.userData = {s:.2+Math.random()*.5, o:Math.random()*9};
    shapes.push(m); scene.add(m);
  }

  /* particles */
  const N = small ? 250 : 600, pos = new Float32Array(N*3);
  for(let i=0;i<N;i++){ pos[i*3]=(Math.random()-.5)*16; pos[i*3+1]=(Math.random()-.5)*10; pos[i*3+2]=(Math.random()-.5)*10-2; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos,3));
  const parts = new THREE.Points(pg, new THREE.PointsMaterial({color:0x7fe9ff, size:.035, transparent:true, opacity:.75, depthWrite:false, blending:THREE.AdditiveBlending}));
  scene.add(parts);

  function layout(){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w,h,false); camera.aspect = w/h;
    const mobile = w < 820;
    holder.position.x = mobile ? 0 : 2.6; holder.position.y = mobile ? 1.6 : 0;
    const s = mobile ? .62 : 1; holder.scale.setScalar(s);
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', layout); layout();

  const mouse = {x:0,y:0,tx:0,ty:0};
  addEventListener('pointermove', e => { mouse.tx = e.clientX/innerWidth-.5; mouse.ty = e.clientY/innerHeight-.5; }, {passive:true});

  const clock = new THREE.Clock(); let visible = true, raf;
  function frame(){
    const t = clock.getElapsedTime();
    mouse.x += (mouse.tx-mouse.x)*.05; mouse.y += (mouse.ty-mouse.y)*.05;
    bottle.position.y = -1.6 + Math.sin(t*.9)*.12;
    holder.rotation.y = t*.35 + mouse.x*1.1 + scrollState.p*Math.PI*1.5;
    holder.rotation.x = mouse.y*.25;
    camera.position.x = mouse.x*.6; camera.position.y = .2 - mouse.y*.4; camera.lookAt(0,0,0);
    shapes.forEach(m => { m.rotation.x += .004*m.userData.s*4; m.rotation.y += .006; m.position.y += Math.sin(t*m.userData.s+m.userData.o)*.0025; });
    parts.rotation.y = t*.02 + mouse.x*.15; parts.position.y = scrollState.p*-1.5;
    renderer.render(scene,camera);
    if(visible && !reduce) raf = requestAnimationFrame(frame);
  }
  if (reduce) { frame(); addEventListener('resize', frame); }
  else {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if(visible) frame(); }, {threshold:0}).observe(document.querySelector('.hero'));
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; cancelAnimationFrame(raf); if(visible) frame(); });
    frame();
  }
}


/* ---- Load Three.js only after the page is interactive (keeps LCP/INP fast) ---- */
function loadScene(){
  const c = navigator.connection;
  const canvas = document.getElementById('scene');
  if (c && c.saveData) { canvas.style.display = 'none'; return; }
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.async = true; s.onload = initScene; s.onerror = () => { canvas.style.display = 'none'; };
  document.head.appendChild(s);
}
const kick = () => ('requestIdleCallback' in window) ? requestIdleCallback(loadScene, {timeout:2000}) : setTimeout(loadScene, 300);
(document.readyState === 'complete') ? kick() : addEventListener('load', kick);
/* Safety net: never leave content hidden if GSAP failed to load */
addEventListener('load', () => { if (!window.gsap) document.querySelectorAll('.reveal').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; }); });
