/* Manisha Overseas — From the Field to the Finished Dress
   A scroll-controlled nine-chapter film: no scroll hijacking, no frameworks.
   Only the weaving scene requests video; accessible still photos are the fallback. */
(() => {
 "use strict";
 const root=document.querySelector(".mo-origin");
 if(!root)return;
 const screen=root.querySelector(".mo-origin__screen");
 const chapters=[...root.querySelectorAll(".mo-origin__chapter")];
 const scenes=[...root.querySelectorAll(".mo-origin__scene")];
 const marker=root.querySelector(".mo-origin__topline");
 const label=root.querySelector(".mo-origin__bottomline");
 const fill=root.querySelector(".mo-origin__progress span");
 const video=root.querySelector(".mo-origin__scene--loom video");
 const loom=root.querySelector(".mo-origin__scene--loom");
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const narrow=matchMedia("(max-width: 760px)");
 const saveData=!!navigator.connection?.saveData;
 const captions=[
  "From earth, a cotton plant.",
  "Grown and gathered.",
  "Collected for the textile trade.",
  "Fibres become yarn.",
  "Yarn becomes fabric.",
  "Fabric reaches our workroom.",
  "Patterns take shape.",
  "Sewn with care.",
  "Ready for your collection."
 ];
 const total=chapters.length;
 if(!screen||total!==9||scenes.length!==total)return;
 let active=-1,scheduled=false,onscreen=false,videoLoaded=false;
 if(video){
  video.addEventListener("playing",()=>loom?.classList.add("is-playing"));
  for(const ev of ["error","stalled","pause"])video.addEventListener(ev,()=>loom?.classList.remove("is-playing"));
 }
 function pauseVideo(){
  if(video&&!video.paused)video.pause();
  loom?.classList.remove("is-playing");
 }
 function loadAndPlayVideo(){
  if(!video||narrow.matches||reduced.matches||saveData||!onscreen||document.hidden)return;
  if(!videoLoaded){
    const src=video.getAttribute("data-src");
    if(!src||!src.startsWith("https://videos.pexels.com/"))return;
    video.src=src;video.load();videoLoaded=true;
  }
  if(!video.paused)return;
  const result=video.play();
  if(result&&typeof result.catch==="function")result.catch(()=>loom?.classList.remove("is-playing"));
 }
 function activate(index){
  index=Math.max(0,Math.min(total-1,index));
  if(index!==active){
   active=index;
   scenes.forEach((s,i)=>s.classList.toggle("is-current",i===index));
   chapters.forEach((s,i)=>s.classList.toggle("is-current",i===index));
   screen.setAttribute("data-current",String(index));
   if(marker)marker.textContent="FROM FIELD TO FASHION / "+String(index+1).padStart(2,"0")+" — "+String(total).padStart(2,"0");
   if(label)label.textContent=captions[index];
   if(fill)fill.style.width=((index+1)/total*100)+"%";
  }
  if(index===4)loadAndPlayVideo();else pauseVideo();
 }
 function update(){
  scheduled=false;
  const area=root.getBoundingClientRect();
  const film=screen.getBoundingClientRect();
  onscreen=(area.bottom>0&&area.top<innerHeight&&!document.hidden);
  root.classList.toggle("is-inview",onscreen&&film.top<innerHeight*.88&&film.bottom>0);
  if(!onscreen){pauseVideo();return;}
  const focus=innerHeight*(narrow.matches ? .69 : .56);
  let best=0,distance=Infinity;
  chapters.forEach((el,i)=>{
    const box=el.getBoundingClientRect();
    const d=Math.abs((box.top+box.bottom)/2-focus);
    if(d<distance){distance=d;best=i;}
  });
  activate(best);
 }
 function schedule(){
  if(scheduled)return;
  scheduled=true;requestAnimationFrame(update);
 }
 addEventListener("scroll",schedule,{passive:true});
 addEventListener("resize",schedule,{passive:true});
 document.addEventListener("visibilitychange",()=>document.hidden?pauseVideo():schedule());
 reduced.addEventListener?.("change",()=>{pauseVideo();schedule();});
 narrow.addEventListener?.("change",()=>{pauseVideo();schedule();});
 schedule();
})();
