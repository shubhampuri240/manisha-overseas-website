/* Manisha Overseas / four-scene editorial film
   The page uses normal browser scrolling. No page locks, no heavy animation dependency.
   On mobile and reduced-motion settings we use stills rather than large videos. */
(() => {
  "use strict";
  const root=document.querySelector(".mo-film");
  if(!root)return;
  const chapters=[...root.querySelectorAll(".mo-film-chapter")];
  const scenes=[...root.querySelectorAll(".mo-film-scene")];
  const screen=root.querySelector(".mo-film-screen");
  const label=root.querySelector(".mo-film-film-title");
  const marker=root.querySelector(".mo-film-marker");
  const fill=root.querySelector(".mo-film-progress i");
  const video=root.querySelector(".mo-film-scene--loom video");
  const videoScene=root.querySelector(".mo-film-scene--loom");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const narrow=matchMedia("(max-width: 770px)");
  const saveData=!!navigator.connection?.saveData;
  const labels=["Cotton, into yarn.","Threads become cloth.","Crafted in our workroom.","Ready for the collection."];
  let active=0,scheduled=false,onscreen=false,loaded=false;
  if(chapters.length!==4||scenes.length!==4||!screen)return;
  function stopVideo(){
    if(video && !video.paused)video.pause();
  }
  function playVideo(){
    if(!video || reduced.matches || narrow.matches || saveData || !onscreen)return;
    if(!video.paused)return;
    if(!loaded){
      const src=video.getAttribute("data-src");
      if(!src||!src.startsWith("https://videos.pexels.com/"))return;
      video.src=src;
      video.load();
      loaded=true;
    }
    const promise=video.play();
    if(promise && typeof promise.catch==="function")promise.catch(()=>videoScene.classList.remove("is-playing"));
  }
  if(video){
    video.addEventListener("playing",()=>videoScene.classList.add("is-playing"));
    video.addEventListener("error",()=>videoScene.classList.remove("is-playing"));
    video.addEventListener("stalled",()=>videoScene.classList.remove("is-playing"));
  }
  function setActive(next){
    next=Math.max(0,Math.min(3,next));
    if(active!==next){
      active=next;
      scenes.forEach((el,i)=>el.classList.toggle("is-current",i===active));
      chapters.forEach((el,i)=>el.classList.toggle("is-current",i===active));
      screen.setAttribute("data-current",String(active));
      if(label)label.textContent=labels[active];
      if(marker)marker.textContent="THE MATERIAL JOURNEY / "+String(active+1).padStart(2,"0")+" — 04";
      if(fill)fill.style.width=((active+1)*25)+"%";
    }
    if(active===1)playVideo();else stopVideo();
  }
  function update(){
    scheduled=false;
    const rect=root.getBoundingClientRect();
    onscreen=rect.bottom>0 && rect.top<innerHeight;
    if(!onscreen){stopVideo();return;}
    const focus=innerHeight*(narrow.matches ? .72 : .55);
    let chosen=0,best=Number.POSITIVE_INFINITY;
    chapters.forEach((el,i)=>{
      const box=el.getBoundingClientRect();
      const midpoint=(box.top+box.bottom)/2;
      const distance=Math.abs(midpoint-focus);
      if(distance<best){best=distance;chosen=i;}
    });
    setActive(chosen);
  }
  function schedule(){
    if(scheduled)return;
    scheduled=true;requestAnimationFrame(update);
  }
  addEventListener("scroll",schedule,{passive:true});
  addEventListener("resize",schedule,{passive:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopVideo();else schedule();});
  reduced.addEventListener?.("change",()=>{stopVideo();schedule();});
  schedule();
})();
