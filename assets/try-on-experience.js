/* Manisha Overseas | AI customer photo try-on
   Browser keeps user photo locally until explicit consent + Generate click.
   Secure FASHN key must live in the Worker, NEVER in this frontend.
   When no backend is configured, browsing/upload is active but AI generation is OFF. */
(() => {
"use strict";
const $=id=>document.getElementById(id);
const chooser=$("mo-vton-file"),photo=$("mo-vton-person-image"),photoBox=$("mo-vton-person-box");
const zone=$("mo-vton-drop"),consent=$("mo-vton-consent"),generate=$("mo-vton-generate");
const result=$("mo-vton-result-image"),placeholder=$("mo-vton-result-placeholder"),loading=$("mo-vton-result-loading");
const message=$("mo-vton-message"),status=$("mo-vton-availability"),hint=$("mo-vton-generate-hint");
const remove=$("mo-vton-remove"),download=$("mo-vton-download"),clear=$("mo-vton-clear");
if(!chooser||!zone||!generate||!result)return;
const config=window.ManishaTryOnConfig||{};
const apiBase=typeof config.apiBase==="string"?config.apiBase.replace(/\/+$/,""):"";
const turnstileKey=typeof config.turnstileSiteKey==="string"?config.turnstileSiteKey.trim():"";
const live=/^https:\/\/[a-z0-9.-]+(?::\d+)?(?:\/[^?#]*)?$/i.test(apiBase) && Boolean(turnstileKey);
const dressNames={
 "4638":"Floral Long Dress",
 "3476":"Printed Long Dress",
 "7284":"Open-Back Dress",
 "1509":"Tiered Long Dress",
 "2941":"Printed Tiered Dress",
 "9152":"Green Printed Dress",
 "6821":"Printed One-Piece"
};
const garmentAssets={"9152":"style-9152-full.webp"};
let selected="4638",imageURI="",previewURL="",inFlight=false,pollController=null,turnstileToken="",turnstileId=null;
function showMessage(text,error=false){
 message.textContent=text;message.classList.toggle("is-error",Boolean(error));
}
function resetResult(){
 result.removeAttribute("src");result.hidden=true;download.removeAttribute("href");download.hidden=true;
 placeholder.hidden=false;loading.hidden=true;clear.hidden=true;
 showMessage("");
}
function stopJob(){
 pollController?.abort();pollController=null;inFlight=false;
 chooser.disabled=false;consent.disabled=false;
 document.querySelectorAll(".mo-vton__garment").forEach(el=>el.disabled=false);
 generate.textContent="Generate my try-on ↗";
 resetResult();
}
function updateButton(){
 const allowed=live && !inFlight && Boolean(imageURI) && consent.checked && Boolean(turnstileToken);
 generate.disabled=!allowed;
 if(!live)hint.textContent="AI generation is not connected yet. Your photo stays in this browser; no image is uploaded.";
 else if(!imageURI)hint.textContent="Select your photograph to continue.";
 else if(!consent.checked)hint.textContent="Confirm permission and consent before generation.";
 else if(!turnstileToken)hint.textContent="Complete the verification to enable generation.";
 else hint.textContent="Ready. Only pressing Generate sends the photo to our AI service.";
}
function setStyle(code){
 if(!Object.hasOwn(dressNames,code))return;
 if(selected!==code)stopJob();
 selected=code;
 const asset=garmentAssets[code]||("style-"+code+"-front.webp");
 $("mo-vton-product-image").src="assets/visuals/"+asset;
 $("mo-vton-product-image").alt="Selected original Manisha Overseas Style "+code;
 $("mo-vton-product-name").textContent=dressNames[code]+" / Style "+code;
 $("mo-vton-garment-enquiry").href="contact.html?style="+code;
 $("mo-vton-result-quote").href="contact.html?style="+code;
 document.querySelectorAll(".mo-vton__garment").forEach(btn=>{
  const picked=btn.dataset.style===code;
  btn.classList.toggle("is-selected",picked);btn.setAttribute("aria-pressed",String(picked));
 });
 updateButton();
}
function revokePhoto(){
 if(previewURL){URL.revokeObjectURL(previewURL);previewURL=""}
}
function removePhoto(){
 stopJob();revokePhoto();imageURI="";photo.removeAttribute("src");
 photoBox.hidden=true;chooser.value="";consent.checked=false;updateButton();
}
async function loadPhoto(file){
 if(!file)return;
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)){
  showMessage("Choose a JPG, PNG or WebP photograph.",true);return;
 }
 if(file.size>10*1024*1024 || file.size===0){
  showMessage("Choose a non-empty photograph under 10 MB.",true);return;
 }
 stopJob();
 let candidate=URL.createObjectURL(file);
 try{
  const img=await new Promise((resolve,reject)=>{
   const sample=new Image();
   sample.onload=()=>resolve(sample);
   sample.onerror=()=>reject(new Error("This photo could not be opened. Try a JPG or PNG."));
   sample.src=candidate;
  });
  if(img.naturalWidth<400||img.naturalHeight<400)
   throw Error("Choose a clearer photograph at least 400 pixels on each side.");
  const factor=Math.min(1,1600/img.naturalWidth,2000/img.naturalHeight);
  const w=Math.round(img.naturalWidth*factor),h=Math.round(img.naturalHeight*factor);
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const context=c.getContext("2d",{alpha:false});
  if(!context)throw Error("Your browser cannot prepare this image.");
  context.fillStyle="#ffffff";context.fillRect(0,0,w,h);context.drawImage(img,0,0,w,h);
  const compressed=c.toDataURL("image/jpeg",.86);
  if(!compressed.startsWith("data:image/jpeg;base64,")||compressed.length>5*1024*1024)
   throw Error("Please choose a smaller image or try another photo.");
  revokePhoto();previewURL=candidate;candidate="";
  imageURI=compressed;
  photo.src=previewURL;photoBox.hidden=false;
  showMessage("Your photo is ready locally. It has not been uploaded.");
  updateButton();
 }catch(error){
  showMessage(error?.message||"Unable to open this photo.",true);
  updateButton();
 }finally{
  if(candidate)URL.revokeObjectURL(candidate);
 }
}
function setBusy(value){
 inFlight=value;
 chooser.disabled=value;consent.disabled=value;
 document.querySelectorAll(".mo-vton__garment").forEach(el=>el.disabled=value);
 loading.hidden=!value;
 placeholder.hidden=value;
 generate.textContent=value?"Generating your look…":"Generate my try-on ↗";
 updateButton();
}
async function parseJSON(response){
 const text=await response.text();
 let body;try{body=JSON.parse(text)}catch{body={}}
 if(!response.ok){
  let msg=typeof body.error==="string"?body.error:"The try-on service could not complete this request.";
  if(response.status===429)msg="Too many requests. Please try again later.";
  throw Error(msg.slice(0,220));
 }
 return body;
}
function wait(ms,signal){
 return new Promise((resolve,reject)=>{
  if(signal.aborted)return reject(new Error("cancelled"));
  const id=setTimeout(()=>{signal.removeEventListener("abort",cancel);resolve()},ms);
  function cancel(){clearTimeout(id);reject(new Error("cancelled"))}
  signal.addEventListener("abort",cancel,{once:true});
 });
}
async function submit(){
 if(!live||inFlight||!imageURI||!consent.checked||!turnstileToken)return;
 const controller=new AbortController();pollController=controller;
 const selectedStyle=selected;
 resetResult();setBusy(true);
 const token=turnstileToken;
 turnstileToken="";
 try{
  showMessage("Your photo is being processed securely to generate a preview.");
  const resp=await fetch(apiBase+"/run",{
   method:"POST",headers:{"Content-Type":"application/json"},
   body:JSON.stringify({personImage:imageURI,style:selectedStyle,turnstileToken:token}),
   cache:"no-store",signal:controller.signal
  });
  const job=await parseJSON(resp);
  if(typeof job.id!=="string"||typeof job.token!=="string")throw Error("The server returned an incomplete job.");
  let output="";
  for(let tries=0;tries<55;tries++){
   await wait(2600,controller.signal);
   const r=await fetch(apiBase+"/status",{
    method:"GET",headers:{"Authorization":"Bearer "+job.token},
    cache:"no-store",signal:controller.signal
   });
   const state=await parseJSON(r);
   if(state.status==="failed")throw Error("The AI could not generate this look. Try a clearer full-body photo.");
   if(state.status==="completed"){
    const src=Array.isArray(state.output)?state.output[0]:null;
    if(typeof src!=="string"||!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(src))
     throw Error("The image was not returned in the expected format.");
    output=src;break;
   }
   if(!["starting","in_queue","processing"].includes(state.status))
    throw Error("The service returned an unexpected status.");
  }
  if(!output)throw Error("Generation did not finish. Please try again.");
  if(controller.signal.aborted)return;
  result.src=output;result.hidden=false;
  placeholder.hidden=true;download.href=output;download.hidden=false;clear.hidden=false;
  showMessage("Your AI preview is ready. This is a styling simulation, not a guaranteed fit.");
 }catch(error){
  if(!controller.signal.aborted){
   placeholder.hidden=false;
   showMessage(error?.message||"Something went wrong during virtual try-on.",true);
  }
 }finally{
  if(pollController===controller)pollController=null;
  setBusy(false);
  if(window.turnstile&&turnstileId!==null)window.turnstile.reset(turnstileId);
 }
}
function setTurnstile(){
 if(!live)return;
 function initialize(){
  if(!window.turnstile){
   status.textContent="The AI verification could not load. The try-on is temporarily unavailable.";
   return;
  }
  turnstileId=window.turnstile.render("#mo-vton-turnstile",{
   sitekey:turnstileKey,
   callback:token=>{turnstileToken=token;updateButton()},
   "expired-callback":()=>{turnstileToken="";updateButton()},
   "error-callback":()=>{turnstileToken="";updateButton()}
  });
 }
 const script=document.createElement("script");
 script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
 script.async=true;script.defer=true;
 script.onload=initialize;script.onerror=()=>{status.textContent="AI verification unavailable. Please try again later."};
 document.head.appendChild(script);
}
document.querySelectorAll(".mo-vton__garment").forEach(el=>el.addEventListener("click",()=>setStyle(el.dataset.style)));
chooser.addEventListener("change",e=>{if(e.target.files?.[0])loadPhoto(e.target.files[0])});
zone.addEventListener("dragover",e=>{e.preventDefault();zone.classList.add("is-dragging")});
zone.addEventListener("dragleave",()=>zone.classList.remove("is-dragging"));
zone.addEventListener("drop",e=>{
 e.preventDefault();zone.classList.remove("is-dragging");
 if(e.dataTransfer.files?.[0])loadPhoto(e.dataTransfer.files[0]);
});
remove.addEventListener("click",removePhoto);
clear.addEventListener("click",resetResult);
consent.addEventListener("change",updateButton);
generate.addEventListener("click",submit);
window.addEventListener("pagehide",()=>{stopJob();revokePhoto()});
try{setStyle(new URLSearchParams(location.search).get("style")||"4638")}catch{setStyle("4638")}
status.textContent=live?
 "AI fitting room is configured. Upload your photo, confirm consent and complete verification to generate.":
 "Preview mode: choose a dress and upload your photo. Live AI generation requires the secure backend to be connected.";
status.classList.toggle("is-live",live);
setTurnstile();updateButton();
})();
