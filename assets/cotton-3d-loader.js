/* Manisha Overseas — lazy 3D cotton plant loader.
   The existing 2D animated plant is always the fallback.
   No paid API, no external CDN; Three.js is bundled in this repository. */
(() => {
 "use strict";
 const scene=document.querySelector(".mo-origin__scene--seed");
 const holder=scene?.querySelector(".mo-origin__plant-3d");
 if(!scene||!holder)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const saveData=Boolean(navigator.connection?.saveData);
 let initiated=false;
 function canRender(){
   if(reduced.matches||saveData)return false;
   try {
     const c=document.createElement("canvas");
     return !!(c.getContext("webgl2")||c.getContext("webgl")||c.getContext("experimental-webgl"));
   }catch(error){return false;}
 }
 function script(src){
   return new Promise((resolve,reject)=>{
     const el=document.createElement("script");
     el.src=src;el.async=false;
     el.onload=resolve;el.onerror=()=>reject(Error("Unable to load "+src));
     document.head.appendChild(el);
   });
 }
 async function load(){
   if(initiated||!canRender())return;
   initiated=true;
   try{
     if(!window.THREE){
       await script("assets/vendor/three-0.152.2.min.js");
     }
     if(!window.THREE)throw Error("Three.js unavailable");
     await script("assets/cotton-plant-3d.js?v=1");
   }catch(error){
     initiated=false;
     // The original botanical SVG continues to render if 3D cannot load.
     holder.classList.remove("mo-3d-ready");
   }
 }
 function visible(){
   const section=scene.closest(".mo-origin");
   if(!section||!section.classList.contains("is-inview"))return false;
   if(!scene.classList.contains("is-current"))return false;
   const box=scene.getBoundingClientRect();
   return box.width>0&&box.height>0;
 }
 // User sees no blocking loader. Model initializes only when first chapter is in view.
 if("MutationObserver" in window){
   const watch=new MutationObserver(()=>{if(visible())load();});
   watch.observe(scene,{attributes:true,attributeFilter:["class"]});
   const root=scene.closest(".mo-origin");
   if(root)watch.observe(root,{attributes:true,attributeFilter:["class"]});
 }
 if("IntersectionObserver" in window){
   new IntersectionObserver(entries=>{
     if(entries.some(x=>x.isIntersecting)&&visible())load();
   },{threshold:.1}).observe(scene);
 }
 if(visible())load();
})();
