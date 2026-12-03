/* Manisha Overseas / original procedural 3D cotton plant.
   Actual Three.js mesh geometry (not a 360-degree photo or a CSS/SVG fake).
   A stylized naturalistic botanical model, NOT a photogrammetric scan.
   Loaded only when cotton scene is visible; the original SVG remains fallback.
   This script requires existing assets/vendor/three-0.152.2.min.js. */
(() => {
  "use strict";
  const shell = document.querySelector(".mo-origin__scene--seed");
  const holder = shell?.querySelector(".mo-origin__plant-3d");
  if (!shell || !holder || !window.THREE) return;
  const T = window.THREE;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(38, 1, .1, 100);
  const renderer = (() => {
    try {
      const r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power", preserveDrawingBuffer: false });
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
      r.setClearColor(0x000000, 0);
      r.outputColorSpace = T.SRGBColorSpace;
      r.toneMapping = T.ACESFilmicToneMapping;
      r.toneMappingExposure = 1.23;
      r.domElement.setAttribute("aria-hidden", "true");
      holder.appendChild(r.domElement);
      return r;
    } catch (e) { return null; }
  })();
  if (!renderer) return;
  let alive = true, visible = false, raf = 0, startTime = 0, lastTime = 0, progress = 0;
  const plant = new T.Group();
  scene.add(plant);
  scene.add(new T.HemisphereLight(0xfff8e9, 0x33472d, 2.4));
  const sun = new T.DirectionalLight(0xffecd1, 3.0);
  sun.position.set(-3, 8, 7);
  scene.add(sun);
  const rim = new T.DirectionalLight(0xe4f7da, 1.55);
  rim.position.set(4, 3, -5);
  scene.add(rim);
  const tw = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => { const q = tw(v); return q*q*(3 - 2*q); };
  const smooth = (t, a, b) => ease((t-a)/(b-a));
  const v3 = (a) => new T.Vector3(...a);
  const stalkMaterial = new T.MeshStandardMaterial({ color: 0x637948, roughness: .94 });
  const newStalkMaterial = new T.MeshStandardMaterial({ color: 0x7a8c52, roughness: .96 });
  const leafMaterials = [
    new T.MeshStandardMaterial({ color: 0x718f4d, roughness: .9, side: T.DoubleSide }),
    new T.MeshStandardMaterial({ color: 0x88a35e, roughness: .92, side: T.DoubleSide }),
    new T.MeshStandardMaterial({ color: 0x547b3d, roughness: .93, side: T.DoubleSide })
  ];
  const veinMat = new T.LineBasicMaterial({ color: 0xc7cf91, transparent: true, opacity: .48 });
  const shellMat = new T.MeshStandardMaterial({ color: 0xf6f0db, roughness: 1 });
  const whiteMat = new T.MeshStandardMaterial({ color: 0xfbfaf1, roughness: 1 });
  const brownMat = new T.MeshStandardMaterial({ color: 0x836b47, roughness: .96, side: T.DoubleSide });
  const earthMat = new T.MeshStandardMaterial({ color: 0x44553a, roughness: 1 });
  const growthCurves = [];
  const leafGrowth = [];
  const cottonGrowth = [];
  const sharedSphere = new T.SphereGeometry(1, 14, 12);
  // Cotton bolls are naturally uneven. Fine surface perturbation breaks up the
  // perfect spheres without extra texture downloads or expensive GPU effects.
  const cottonTuftGeometry = new T.SphereGeometry(1, 22, 16);
  const tuftPositions = cottonTuftGeometry.getAttribute("position");
  for(let k=0; k<tuftPositions.count; k++){
    const x=tuftPositions.getX(k), y=tuftPositions.getY(k), z=tuftPositions.getZ(k);
    const ripple=1+.035*Math.sin(x*13+y*9+z*11)+.018*Math.sin(x*25-y*18+z*22);
    tuftPositions.setXYZ(k,x*ripple,y*ripple,z*ripple);
  }
  tuftPositions.needsUpdate = true;
  cottonTuftGeometry.computeVertexNormals();
  function taperedTube(points, radius, material, sections = 32) {
    const curve = new T.CatmullRomCurve3(points.map(v3));
    const geom = new T.TubeGeometry(curve, sections, radius, 7, false);
    const mesh = new T.Mesh(geom, material);
    plant.add(mesh);
    const maxDraw = geom.index.count;
    geom.setDrawRange(0, 0);
    return { mesh, geom, maxDraw };
  }
  function registerCurve(points, radius, material, t0, t1, sections) {
    const item = taperedTube(points, radius, material, sections);
    growthCurves.push({ ...item, t0, t1 });
  }
  function mesh(geometry, material, parent) {
    const m = new T.Mesh(geometry, material);
    (parent || plant).add(m);
    return m;
  }
  function leafShape(size) {
    // Hand-built curved leaf with raised center ridge: real 3D geometry and lighting.
    const verts = [], uvs = [], inds = [];
    const n = 12;
    for (let i=0;i<=n;i++) {
      const u=i/n;
      const x=size*u;
      const spread = size*.31*Math.sin(Math.PI*u)*(.86+.14*Math.sin(4*u));
      const height = Math.sin(Math.PI*u)*size*.11;
      verts.push(x, height, -spread, x, height + .032*size, 0, x, height, spread);
      uvs.push(u,0,u,.5,u,1);
    }
    for (let i=0;i<n;i++) {
      const a=i*3,b=(i+1)*3;
      inds.push(a,a+1,b+1,a,b+1,b);
      inds.push(a+1,a+2,b+2,a+1,b+2,b+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(verts,3));
    geo.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
    geo.setIndex(inds);
    geo.computeVertexNormals();
    return geo;
  }
  function addLeaf(at, angle, size, tilt, timing, variant) {
    const group=new T.Group();
    group.position.copy(v3(at));
    group.rotation.y=angle;
    group.rotation.z=tilt;
    plant.add(group);
    const leaf=mesh(leafShape(size),leafMaterials[variant%3],group);
    leaf.rotation.x=(variant%2?.21:-.21);
    // Central vein is a subtle physically placed 3D line.
    const pts=[];
    for(let i=0;i<=12;i++){
      const t=i/12;
      pts.push(new T.Vector3(size*t,.031*size+size*.11*Math.sin(Math.PI*t),0));
    }
    group.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),veinMat));
    group.scale.setScalar(.001);
    leafGrowth.push({ group, timing, seed:variant });
    return group;
  }
  function cottonPod(center, timing, size, rotation) {
    const group=new T.Group();
    group.position.copy(v3(center));
    group.rotation.y=rotation;
    plant.add(group);
    // A green-brown husk opening beneath four irregular rounded cotton locks.
    for(let k=0;k<4;k++){
      const a=k*Math.PI/2+.18;
      const sep=size*.29;
      const fluff=mesh(cottonTuftGeometry,k%2?shellMat:whiteMat,group);
      fluff.position.set(Math.cos(a)*sep,size*.34,Math.sin(a)*sep);
      fluff.scale.set(size*.48,size*.55,size*.48);
      fluff.rotation.set(.11*Math.sin(a),a,.1*Math.cos(a));
    }
    const cap=mesh(new T.SphereGeometry(size*.44,9,7),brownMat,group);
    cap.position.y=-size*.2;cap.scale.set(1,.42,1);
    for(let k=0;k<5;k++){
      const a=k*2*Math.PI/5;
      const bract=mesh(leafShape(size*.56),brownMat,group);
      bract.position.set(Math.cos(a)*size*.14,-size*.2,Math.sin(a)*size*.14);
      bract.rotation.y=a;bract.rotation.z=-.29;
    }
    group.scale.setScalar(.001);
    cottonGrowth.push({ group, timing, seed:rotation });
  }
  // Soil mound gives the model a grounded silhouette.
  const soil=mesh(new T.SphereGeometry(.68,24,10),earthMat,plant);
  soil.position.set(0,.015,0);soil.scale.set(1,.11,.77);
  // Main flexible plant stem, over three dimensional curved control points.
  const main = [
    [0,.07,0],[-.065,.39,.015],[.055,.84,0],[-.07,1.33,.035],
    [.08,1.82,0],[-.015,2.30,-.035],[.04,2.82,.04]
  ];
  registerCurve(main,.036,stalkMaterial,.08,.43,48);
  // Branches in true spatial directions, leaf orientations and growing pods.
  const branches=[
    {p:[-.01,.64,.01],v:[-1,.33,.18],len:1.13,t:.32},
    {p:[.04,1.03,0],v:[1,.28,.13],len:1.06,t:.38},
    {p:[-.065,1.41,.02],v:[-.93,.29,-.3],len:.93,t:.45},
    {p:[.07,1.75,-.02],v:[.94,.37,-.27],len:.82,t:.5},
    {p:[-.01,2.11,-.03],v:[-.84,.51,.24],len:.64,t:.57},
    {p:[.04,2.42,.03],v:[.80,.44,.31],len:.53,t:.61}
  ];
  for(let i=0;i<branches.length;i++){
    const b=branches[i], p=b.p, q=b.v, l=b.len;
    const mid=[p[0]+q[0]*l*.43,p[1]+q[1]*l*.62,p[2]+q[2]*l*.46];
    const end=[p[0]+q[0]*l,p[1]+q[1]*l,p[2]+q[2]*l];
    registerCurve([p,mid,end],.021,newStalkMaterial,b.t,b.t+.15,21);
    const angle=Math.atan2(q[2],q[0]);
    const leaf1=[p[0]+q[0]*l*.46,p[1]+q[1]*l*.64,p[2]+q[2]*l*.47];
    const leaf2=[p[0]+q[0]*l*.76,p[1]+q[1]*l*.92,p[2]+q[2]*l*.75];
    addLeaf(leaf1, angle+1.1,.49-i*.022,(i%2?.21:-.16),b.t+.08,i);
    addLeaf(leaf2, angle-1.15,.38-i*.014,(i%2?-.16:.13),b.t+.13,i+8);
    cottonPod([end[0],end[1]+.055,end[2]],b.t+.20,.23-i*.008,angle);
  }
  // Top axial boll with flanking leaf clusters.
  cottonPod([.045,2.91,.02],.83,.235,1.2);
  addLeaf([0,2.59,0],2.3,.31,.13,.72,4);
  addLeaf([0,2.62,0],-1.2,.29,-.1,.74,7);
  // Depth-rich camera with a slow editorial orbit and subtle breeze.
  cam.position.set(2.45,2.18,6.7);
  cam.lookAt(0,1.63,0);
  function resize(){
    if(!alive)return;
    const box=holder.getBoundingClientRect();
    const width=Math.max(1,Math.round(box.width)), height=Math.max(1,Math.round(box.height));
    if(width<3||height<3)return;
    cam.aspect=width/height;
    cam.fov=width<420?49:38;
    cam.updateProjectionMatrix();
    renderer.setSize(width,height,false);
  }
  function render(t){
    raf=0;
    if(!alive || !visible || document.hidden || reduced.matches)return;
    if(!startTime)startTime=t;
    const elapsed=Math.max(0,(t-startTime)/1000);
    lastTime=t;
    progress=Math.min(1,elapsed/7.8);
    for(const item of growthCurves) {
      const reveal=smooth(progress,item.t0,item.t1);
      const raw=Math.floor(item.maxDraw*reveal/3)*3;
      item.geom.setDrawRange(0,raw);
    }
    for(const leaf of leafGrowth){
      const k=smooth(progress,leaf.timing,leaf.timing+.16);
      leaf.group.scale.setScalar(Math.max(.001,k));
    }
    for(const pod of cottonGrowth){
      const k=smooth(progress,pod.timing,pod.timing+.17);
      pod.group.scale.setScalar(Math.max(.001,k));
    }
    // A couple degrees of motion: gentle natural wind, not a spinning toy.
    plant.rotation.z=Math.sin(elapsed*.8)*.015;
    plant.rotation.y=Math.sin(elapsed*.22)*.13;
    cam.position.x=2.45+Math.sin(elapsed*.17)*.23;
    cam.lookAt(0,1.57,0);
    renderer.render(scene,cam);
    if(!holder.classList.contains("mo-3d-ready"))holder.classList.add("mo-3d-ready");
    raf=requestAnimationFrame(render);
  }
  function pause(){if(raf)cancelAnimationFrame(raf);raf=0;startTime=0;}
  function setVisible(next){
    if(!alive)return;
    if(next===visible)return;
    visible=next;
    if(visible && !reduced.matches){
      resize();
      raf=requestAnimationFrame(render);
    }else pause();
  }
  const inViewport=()=>shell.classList.contains("is-current") && !!shell.closest(".mo-origin.is-inview");
  let mutation;
  if("MutationObserver" in window){
    mutation=new MutationObserver(()=>setVisible(inViewport()));
    mutation.observe(shell,{attributes:true,attributeFilter:["class"]});
    const parent=shell.closest(".mo-origin");
    if(parent)mutation.observe(parent,{attributes:true,attributeFilter:["class"]});
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden){pause();}else if(inViewport() && !reduced.matches){visible=false;setVisible(true);}});
  reduced.addEventListener?.("change",event=>{
    if(event.matches){pause();holder.classList.remove("mo-3d-ready");}
    else if(inViewport()){visible=false;setVisible(true);}
  });
  if("ResizeObserver" in window) new ResizeObserver(resize).observe(holder);
  else window.addEventListener("resize",resize,{passive:true});
  renderer.domElement.addEventListener("webglcontextlost",event=>{
    event.preventDefault();pause();alive=false;holder.classList.remove("mo-3d-ready");
  },{passive:false});
  resize();
  setVisible(inViewport());
})();
