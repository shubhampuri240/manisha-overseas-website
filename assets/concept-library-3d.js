/* Manisha Overseas | 3D Concept Library
   34 WebGL procedural garment/process previews. These are not photos, scans,
   fitted sewing patterns or exact copies of photographed Manisha garments.
   The separate downloadable .GLB concept pack uses equivalent silhouette ideas. */
(() => {
"use strict";
const rows=[
["alina-cotton-midi","Alina Cotton Midi","Dresses","a-line","midi","#82977D"],
["marina-tiered-maxi","Marina Tiered Maxi","Dresses","tiered","maxi","#EDE7DA"],
["poppy-short-shift","Poppy Short Shift","Dresses","shift","mini","#C99194"],
["tara-wrap-midi","Tara Wrap Midi","Dresses","wrap","midi","#B67458"],
["nora-shirt-dress","Nora Shirt Dress","Dresses","shirt","midi","#D5C5A8"],
["serena-puff-maxi","Serena Puff Maxi","Dresses","puff","maxi","#9FB6C5"],
["ella-schiffli-midi","Ella Schiffli Midi","Dresses","eyelet","midi","#F6F2E6"],
["amaya-resort-kaftan","Amaya Resort Kaftan","Dresses","kaftan","maxi","#4B6986"],
["mina-tunic-dress","Mina Tunic Dress","Dresses","tunic","mini","#BB9785"],
["isla-fit-flare","Isla Fit & Flare","Dresses","fitflare","midi","#29495D"],
["rio-asym-hem","Rio Asymmetric Hem","Dresses","asym","midi","#81916A"],
["mila-empire-maxi","Mila Empire Maxi","Dresses","empire","maxi","#E5CBAA"],
["luna-sundress","Luna Sundress","Dresses","sundress","midi","#759077"],
["ivy-off-shoulder","Ivy Off-Shoulder Maxi","Dresses","offshoulder","maxi","#B9A5C4"],
["sora-long-sleeve","Sora Long Sleeve Mini","Dresses","longsleeve","mini","#43637A"],
["zeena-pleated-maxi","Zeena Pleated Maxi","Dresses","pleated","maxi","#C5AB81"],
["roha-cotton-blouse","Roha Cotton Blouse","Tops","blouse","top","#F0E7D9"],
["aria-schiffli-crop","Aria Schiffli Crop","Tops","crop","crop","#F3EDDE"],
["flora-puff-blouse","Flora Puff Blouse","Tops","puffblouse","top","#D9ADAB"],
["nia-long-tunic","Nia Long Tunic","Tops","longtunic","tunic","#6A8A78"],
["kasturi-palazzo","Kasturi Palazzo","Bottoms","palazzo","pants","#CDBEA6"],
["rose-wide-leg","Rose Wide-Leg Trousers","Bottoms","trousers","pants","#BC8890"],
["faye-maxi-skirt","Faye Maxi Skirt","Bottoms","maxiskirt","skirt","#AA8F77"],
["clea-culottes","Clea Cotton Culottes","Bottoms","culotte","pants","#93A9B4"],
["nova-resort-coord","Nova Resort Co-ord","Co-ords","coord","pants","#8FAEAA"],
["dahlia-tunic-coord","Dahlia Tunic Co-ord","Co-ords","tuniccoord","skirt","#C4AA94"],
["amira-jumpsuit","Amira Wide-Leg Jumpsuit","Jumpsuits","jumpsuit","pants","#477387"],
["pia-resort-playsuit","Pia Resort Playsuit","Jumpsuits","playsuit","shortpants","#D58D7D"],
["cotton-plant","Cotton Plant","Materials & Process","cottonplant","object","#839A75"],
["cotton-boll","Cotton Boll","Materials & Process","boll","object","#EEE9DD"],
["cotton-bale","Packed Cotton Bale","Materials & Process","bale","object","#DDD5C4"],
["yarn-spool","Yarn Spool","Materials & Process","spool","object","#E3D5B6"],
["fabric-roll","Woven Fabric Roll","Materials & Process","fabricroll","object","#C9C0B2"],
["cutting-table","Fabric Cutting Table","Materials & Process","table","object","#BC9A7B"]
].map(([id,name,category,shape,length,color])=>({id,name,category,shape,length,color}));
const $=s=>document.querySelector(s);
const list=$("#concept-list"),stage=$("#concept-render"),canvas=$("#concept-canvas");
const title=$("#concept-title"),detail=$("#concept-description"),nameplate=$("#concept-nameplate"),status=$("#concept-status");
if(!list||!stage||!canvas)return;
const categorySelect=$("#concept-category"),search=$("#concept-search"),colour=$("#concept-color");
const modeButtons=[...document.querySelectorAll("[data-view-mode]")];
const modelCount=$("#concept-count");
const matchReduced=matchMedia("(prefers-reduced-motion: reduce)");
let T,renderer,scene,camera,root,raf=0,angle=-.28,pitch=.09,zoom=1,spinning=!matchReduced.matches,initialized=false,selected=rows[0];
let canSpin=true, inView=true;
const geom={}; // reusable unit-shape caches
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const TAU=Math.PI*2;
const material=(hex,rough=.87)=>new T.MeshStandardMaterial({color:hex,roughness:rough,metalness:0,side:T.DoubleSide});
const darkTrim="#D1BA9B";
function unitSphere(){return geom.sph||(geom.sph=new T.SphereGeometry(1,16,12))}
function shape(group,g,m,x=0,y=0,z=0){const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);group.add(mesh);return mesh;}
function sphere(group,x,y,z,rx,ry,rz,color){const a=shape(group,unitSphere(),material(color),x,y,z);a.scale.set(rx,ry,rz);return a;}
function cylinderBetween(group,start,end,r1,r2,col){
 const a=new T.Vector3(...start),b=new T.Vector3(...end),v=b.clone().sub(a),len=v.length();
 const c=shape(group,new T.CylinderGeometry(r2,r1,len,12),material(col));
 c.position.copy(a).add(b).multiplyScalar(.5);
 c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return c;
}
function ringSurface(group,rings,color,folds=11,depth=.035){
 const N=64,verts=[],norm=[],faces=[];
 const maxY=Math.max(...rings.map(a=>a[0])),minY=Math.min(...rings.map(a=>a[0]));
 for(let k=0;k<rings.length;k++){
  const [y,rx,rz]=rings[k],t=(maxY-y)/(maxY-minY||1);
  for(let i=0;i<N;i++){
   const a=i/N*Math.PI*2,texture=1+depth*(.12+t*t)*Math.sin(a*folds+t*2.2);
   verts.push(Math.cos(a)*rx*texture,y+.011*t*Math.sin(a*folds),Math.sin(a)*rz*texture);
  }
 }
 for(let k=0;k<rings.length-1;k++)for(let i=0;i<N;i++){
  const a=k*N+i,b=k*N+(i+1)%N,c=(k+1)*N+i,d=(k+1)*N+(i+1)%N;
  faces.push(a,c,b,b,c,d);
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(verts,3));g.setIndex(faces);g.computeVertexNormals();
 return shape(group,g,material(color));
}
function seams(group,points,color=darkTrim,rad=.008){
 const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
 return shape(group,new T.TubeGeometry(path,Math.max(8,points.length*5),rad,6,false),material(color));
}
function torso(g,color,style){
 const wide=style==="kaftan",short=style==="crop",shoulder=style==="offshoulder";
 const waist=wide?.46:style==="shift"?.37:.29;
 const rings=[[2.79,shoulder?.27:.17,.13],[2.68,wide?.51:.40,.21],[2.45,wide?.53:.43,.23],[2.24,wide?.50:.37,.21],[1.98,waist,.19],[1.70,waist*1.12,.22]];
 if(short)rings.splice(5,1,[1.72,.34,.22]);
 ringSurface(g,rings,color,6,.012);
 const collar=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI*2;collar.push([Math.cos(a)*(shoulder?.27:.17),2.804,Math.sin(a)*.13]);}
 seams(g,collar,darkTrim,.008);
 const sleeve=style==="puff"||style==="puffblouse"?"puff":style==="longsleeve"||style==="kaftan"||style==="longtunic"?"long":style==="sundress"||style==="offshoulder"?"none":"short";
 if(sleeve!=="none")for(const sign of [-1,1]){
  const length=sleeve==="long"?.86:sleeve==="puff"?.39:.31;
  const p0=[sign*.4,2.58,0],p1=[sign*(.54+length*.16),2.46-length*.45,0],p2=[sign*(.54+length*.3),2.45-length,0];
  cylinderBetween(g,p0,p1,sleeve==="puff"?.25:.17,sleeve==="puff"?.23:.17,color);
  cylinderBetween(g,p1,p2,sleeve==="puff"?.23:.17,sleeve==="puff"?.16:.13,color);
 }
 if(["shirt","longtunic"].includes(style)){
  seams(g,[[0,2.67,.22],[0,2.35,.24],[0,2,.2],[0,1.7,.23]],"#D3B99B");
  for(let i=0;i<4;i++)sphere(g,0,2.55-i*.19,.237,.017,.017,.015,"#F6EEE0");
 }
 if(["eyelet","crop","puffblouse"].includes(style)){
  for(let y=2.38;y>=1.98;y-=.18)for(let x=-.25;x<=.26;x+=.10){
   const z=.235*Math.sqrt(Math.max(.02,1-(x/.46)**2));
   sphere(g,x,y,z,.012,.012,.012,"#E9D3B9");
  }
 }
}
function skirt(g,color,style,length){
 const low=length==="maxi"?.16:length==="mini"?1.24:.64;
 const radius=style==="shift"?.54:style==="kaftan"?.96:["tiered","fitflare","pleated"].includes(style)?1.35:.96;
 const rings=[];
 for(let k=0;k<=16;k++){
  const t=k/16,y=1.70+(low-1.70)*t;
  const r=.36+radius*Math.pow(t,style==="fitflare"?2.1:1.19);
  rings.push([y,r,.245+(.34*t)]);
 }
 ringSurface(g,rings,color,style==="pleated"?19:11,style==="pleated"?.09:.053);
 if(style==="tiered")for(const t of [.38,.7]){
  const k=Math.round(t*16),a=rings[k],band=[[a[0]+.026,a[1]*1.015,a[2]],[a[0]-.06,a[1]*1.04,a[2]*1.02]];
  ringSurface(g,band,color,11,.08);
 }
 if(style==="wrap"){
  seams(g,[[.0,1.75,.26],[.09,1.46,.39],[.23,1.05,.47],[.48,.63,.54]],darkTrim,.011);
 }
 if(style==="pleated")for(let i=0;i<8;i++){
  const a=Math.PI*2*i/8;
  seams(g,rings.map(([y,rx,rz])=>[Math.cos(a)*rx,y,Math.sin(a)*rz]),"#C1AE93",.005);
 }
}
function trousers(g,color,style,shorts=false){
 ringSurface(g,[[1.70,.34,.24],[1.49,.37,.27],[1.35,.38,.27]],color,5,.009);
 const end=shorts?.95:.12;
 for(const sign of [-1,1]){
  const rings=[];
  for(let k=0;k<=14;k++){
   const t=k/14,y=1.36+(end-1.36)*t;
   const rx=.215+(style==="trousers"?-.03*t:.16*t);
   rings.push([y,rx,.18+.08*t]);
  }
  // build individually offset tubes
  const leg=new T.Group();leg.position.x=sign*.22;g.add(leg);
  ringSurface(leg,rings,color,7,.028);
 }
 ringSurface(g,[[1.76,.355,.25],[1.67,.355,.25]],"#C9B59B",4,0);
}
function garment(m){
 const g=new T.Group(),s=m.shape,cat=m.category,color=colour.value||m.color;
 if(cat==="Bottoms"){
  if(s==="maxiskirt")skirt(g,color,"a-line","maxi");
  else trousers(g,color,s,false);
 }else if(cat==="Co-ords"){
  torso(g,color,s==="tuniccoord"?"longtunic":"crop");
  if(s==="coord")trousers(g,color,"palazzo");
  else skirt(g,color,"a-line","maxi");
 }else if(cat==="Jumpsuits"){
  torso(g,color,"blouse");
  trousers(g,color,"palazzo",s==="playsuit");
 }else if(cat==="Tops"){
  torso(g,color,s);
 }else{
  torso(g,color,s);
  skirt(g,color,s,m.length);
 }
 return g;
}
function prop(m){
 const g=new T.Group(),name=m.shape;
 if(name==="cottonplant"){
  cylinderBetween(g,[0,.2,0],[0,2.55,0],.043,.017,"#64854A");
  for(let i=0;i<10;i++){
   const y=.48+i*.205,a=i*2.42,rad=.42+i*.013,x=Math.cos(a)*rad,z=Math.sin(a)*rad;
   cylinderBetween(g,[0,y,0],[x,y+.22,z],.022,.012,"#739251");
   const leaf=sphere(g,x*.77,y+.16,z*.77,.23,.065,.125,"#7CA268");
   leaf.rotation.y=a;
   if(i%2===0)for(let k=0;k<4;k++){
    const aa=k*Math.PI/2;
    sphere(g,x+Math.cos(aa)*.09,y+.3,z+Math.sin(aa)*.09,.14,.15,.14,"#F6F0E3");
   }
  }
  sphere(g,0,.14,0,.45,.09,.42,"#695F4D");
 }
 if(name==="boll"){
  for(let k=0;k<5;k++){
   const a=k*Math.PI*2/5;
   sphere(g,Math.cos(a)*.16,.35,Math.sin(a)*.16,.43,.49,.43,"#F6F2E8");
  }
  sphere(g,0,.07,0,.4,.17,.4,"#8B755A");
  cylinderBetween(g,[0,-.32,0],[0,.02,0],.055,.065,"#6E8C56");
 }
 if(name==="bale"){
  shape(g,new T.BoxGeometry(2,1.3,1.23),material("#DAD0BF"));
  for(const x of [-.64,.64])shape(g,new T.BoxGeometry(.07,1.36,1.27),material("#958473"),x);
 }
 if(name==="spool"){
  shape(g,new T.CylinderGeometry(.53,.53,1.48,55),material("#E8DAC1"));
  for(const y of [-.79,.79])shape(g,new T.CylinderGeometry(.65,.65,.11,55),material("#9C8465"),0,y);
  for(let i=0;i<14;i++){
   const pts=[];for(let k=0;k<=30;k++){
    const t=k/30,a=i*TAU/14+t*TAU*.7;pts.push([.536*Math.sin(a),-.68+1.36*t,.536*Math.cos(a)]);
   }
   seams(g,pts,"#F4E8D1",.011);
  }
 }
 if(name==="fabricroll"){
  const roll=shape(g,new T.CylinderGeometry(.43,.43,2.05,50),material("#C4B8A5"));
  roll.rotation.z=Math.PI/2;
  const core=shape(g,new T.CylinderGeometry(.12,.12,2.06,36),material("#98856D"));
  core.rotation.z=Math.PI/2;
  ringSurface(g,[[.49,.68,.45],[.19,.77,.42],[-.23,.82,.40],[-.69,.86,.37]],"#DED3C0",9,.075);
 }
 if(name==="table"){
  shape(g,new T.BoxGeometry(2.8,.13,1.6),material("#AE9174"),0,.90,0);
  for(const x of [-1.19,1.19])for(const z of [-.65,.65])
   shape(g,new T.BoxGeometry(.12,.86,.11),material("#786350"),x,.44,z);
  shape(g,new T.BoxGeometry(2.16,.025,1.2),material("#EFE5D7"),0,.983,0);
  shape(g,new T.BoxGeometry(.61,.014,.72),material("#D0BFAB"),-.35,1.005,0);
 }
 return g;
}
function clearRoot(){
 if(!root)return;
 root.traverse(obj=>{
  if(obj.geometry&&!Object.values(geom).includes(obj.geometry))obj.geometry.dispose();
  if(obj.material){const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose());}
 });
 scene.remove(root);
}
function rebuildModel(m){
 clearRoot();
 root=m.category==="Materials & Process"?prop(m):garment(m);
 scene.add(root);
 const bounds=new T.Box3().setFromObject(root);
 const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
 root.position.sub(center);root.position.y-=.06;
 return size;
}
function show(m){
 selected=m;colour.value=m.color;
 const size=rebuildModel(m);
 const extent=Math.max(size.x,size.y,size.z,1);
 camera.position.set(0,.25,extent*2.15+2);
 camera.lookAt(0,0,0);
 angle=-.24;pitch=.09;zoom=1;
 title.textContent=m.name;
 nameplate.textContent=m.category+" / 3D CONCEPT "+String(rows.indexOf(m)+1).padStart(2,"0");
 detail.textContent=m.category==="Materials & Process"?
 "Illustrative 3D object for the cotton-to-garment story. It does not document a specific supplier or factory machine.":
 "Rotatable conceptual silhouette. Not a scan or fit-accurate replica of an existing Manisha Overseas style; discuss sampling before production.";
 $("#concept-quote").href="contact.html?style="+encodeURIComponent(m.name)+"&category="+encodeURIComponent(m.category);
 list.querySelectorAll("[data-model-id]").forEach(b=>{
  const on=b.dataset.modelId===m.id;
  b.classList.toggle("is-selected",on);b.setAttribute("aria-pressed",String(on));
 });
 status.textContent=m.name+" loaded as 3D concept.";
 render();
}
function renderList(){
 const group=categorySelect.value,query=search.value.trim().toLowerCase();
 const matches=rows.filter(m=>(group==="All"||m.category===group)&&(!query||(m.name+" "+m.category).toLowerCase().includes(query)));
 list.innerHTML="";
 matches.forEach(m=>{
  const b=document.createElement("button");b.type="button";
  b.className="concept-card";b.dataset.modelId=m.id;b.setAttribute("aria-pressed",String(selected.id===m.id));
  const sw=document.createElement("span");sw.className="concept-card__swatch";sw.style.background=m.color;
  const n=document.createElement("strong");n.textContent=m.name;
  const type=document.createElement("small");type.textContent=m.category+" / 3D concept";
  b.append(sw,n,type);b.addEventListener("click",()=>show(m));list.appendChild(b);
  b.classList.toggle("is-selected",selected.id===m.id);
 });
 modelCount.textContent=matches.length+" of "+rows.length+" models";
 if(!matches.length){const p=document.createElement("p");p.textContent="No models match. Try another category.";list.append(p);}
}
function resize(){
 if(!renderer)return;
 const b=stage.getBoundingClientRect();if(b.width<5||b.height<5)return;
 renderer.setSize(b.width,b.height,false);
 camera.aspect=b.width/b.height;camera.updateProjectionMatrix();
 render();
}
function render(){
 if(!renderer||!root)return;
 root.rotation.y=angle;root.rotation.x=pitch;
 root.scale.setScalar(zoom);
 renderer.render(scene,camera);
}
function loop(){
 raf=0;if(!initialized||document.hidden||!inView)return;
 if(spinning && !matchReduced.matches){angle+=.002;render();}
 if(spinning && !matchReduced.matches)raf=requestAnimationFrame(loop);
}
function reschedule(){
 if(raf)cancelAnimationFrame(raf);raf=0;
 if(spinning&&!matchReduced.matches&&!document.hidden&&inView)raf=requestAnimationFrame(loop);
}
function init(){
 if(initialized)return;
 if(!window.THREE)throw Error("3D renderer was not loaded");
 T=window.THREE;
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"low-power"});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
 renderer.setClearColor("#eeeae2",1);
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.12;
 scene=new T.Scene();scene.background=new T.Color("#eeeae2");
 camera=new T.PerspectiveCamera(36,1,.05,200);
 scene.add(new T.HemisphereLight("#ffffff","#949b85",2.4));
 const key=new T.DirectionalLight("#fff7ea",3);key.position.set(-5,8,7);scene.add(key);
 const fill=new T.DirectionalLight("#d4e1f3",1.5);fill.position.set(5,4,-6);scene.add(fill);
 initialized=true;show(selected);resize();reschedule();
 if("ResizeObserver" in window)new ResizeObserver(resize).observe(stage);
 if("IntersectionObserver" in window){
   new IntersectionObserver(entries=>{
     inView=!!entries[0]?.isIntersecting;
     if(inView)render();
     reschedule();
   },{threshold:.01}).observe(stage);
 }
 else window.addEventListener("resize",resize,{passive:true});
 const controls={down:false,x:0,y:0};
 canvas.addEventListener("pointerdown",e=>{controls.down=true;controls.x=e.clientX;controls.y=e.clientY;spinning=false;reschedule();canvas.setPointerCapture?.(e.pointerId)});
 canvas.addEventListener("pointermove",e=>{
  if(!controls.down)return;
  angle+=(e.clientX-controls.x)*.009;pitch=clamp(pitch+(e.clientY-controls.y)*.004,-.3,.3);
  controls.x=e.clientX;controls.y=e.clientY;render();
 });
 canvas.addEventListener("pointerup",()=>{controls.down=false});
 canvas.addEventListener("pointercancel",()=>{controls.down=false});
 canvas.addEventListener("wheel",e=>{
  if(e.ctrlKey||matchMedia("(pointer:fine)").matches){e.preventDefault();zoom=clamp(zoom-e.deltaY*.0008,.5,1.9);render();}
 },{passive:false});
 canvas.addEventListener("keydown",e=>{
  if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(e.key)){
   e.preventDefault();spinning=false;reschedule();
   if(e.key==="ArrowLeft")angle-=.16;
   if(e.key==="ArrowRight")angle+=.16;
   if(e.key==="ArrowUp")pitch=clamp(pitch-.09,-.3,.3);
   if(e.key==="ArrowDown")pitch=clamp(pitch+.09,-.3,.3);
   if(e.key==="+")zoom=clamp(zoom+.1,.5,1.9);
   if(e.key==="-")zoom=clamp(zoom-.1,.5,1.9);
   render();
  }
 });
 document.addEventListener("visibilitychange",reschedule);
 matchReduced.addEventListener?.("change",()=>{if(matchReduced.matches)spinning=false;reschedule();});
}
const watcher=()=>{
 const script=document.createElement("script");
 script.src="assets/vendor/three-0.152.2.min.js";script.defer=true;
 script.onload=()=>{try{init()}catch(e){status.textContent="3D viewer unavailable on this device. The concepts remain listed.";console.warn(e)}};
 script.onerror=()=>{status.textContent="The 3D renderer could not load. Please try again online."};
 document.head.append(script);
};
categorySelect.addEventListener("change",renderList);search.addEventListener("input",renderList);
colour.addEventListener("input",()=>{
 if(!initialized)return;
 rebuildModel(selected);render();
 status.textContent="Colour is a concept preview; sampling is needed to verify the fabric.";
});
$("#concept-auto").addEventListener("click",()=>{
 spinning=!spinning;$("#concept-auto").textContent=spinning?"Pause rotation":"Auto rotate";reschedule();
});
$("#concept-reset").addEventListener("click",()=>{angle=-.24;pitch=.09;zoom=1;render()});
$("#concept-left").addEventListener("click",()=>{angle-=Math.PI/6;spinning=false;reschedule();render()});
$("#concept-right").addEventListener("click",()=>{angle+=Math.PI/6;spinning=false;reschedule();render()});
renderList();watcher();
})();
