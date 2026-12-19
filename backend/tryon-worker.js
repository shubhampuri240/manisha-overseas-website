/**
 * Manisha Overseas — Privacy-conscious FASHN Try-On Worker.
 *
 * Deploy separately from static GitHub Pages using Cloudflare Workers.
 * Required secrets: FASHN_API_KEY, TURNSTILE_SECRET_KEY, STATUS_SIGNING_SECRET.
 * Required vars: ALLOWED_ORIGINS, PUBLIC_GARMENT_BASE_URL.
 * Optional: ALLOWED_TURNSTILE_HOSTNAMES.
 *
 * Security:
 * - no secrets in frontend
 * - Turnstile on EVERY generation (fails closed)
 * - exact CORS origin allowlist
 * - server-owned garment paths; no arbitrary URLs accepted
 * - signed, short-lived status access token
 * - no image persistence or logging
 * - personal photo sent to FASHN only after explicit browser action
 * - FASHN inputs/outputs base64, output expires at provider
 */
const GARMENT={
 "4638":"style-4638-front.webp","3476":"style-3476-front.webp",
 "7284":"style-7284-front.webp","1509":"style-1509-front.webp",
 "2941":"style-2941-front.webp","9152":"style-9152-full.webp",
 "6821":"style-6821-front.webp"
};
const maxBodyBytes=5_800_000;
const txt=new TextEncoder();
const decoder=new TextDecoder();
function origins(env){
 return String(env.ALLOWED_ORIGINS||"").split(",").map(s=>s.trim()).filter(Boolean);
}
function headers(origin,env){
 const h={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Vary":"Origin"};
 if(origin&&origins(env).includes(origin)){
  h["Access-Control-Allow-Origin"]=origin;
  h["Access-Control-Allow-Headers"]="Content-Type, Authorization";
  h["Access-Control-Allow-Methods"]="GET, POST, OPTIONS";
  h["Access-Control-Max-Age"]="300";
 }
 return h;
}
function json(data,status,origin,env){
 return new Response(JSON.stringify(data),{status,headers:headers(origin,env)});
}
function base64url(bytes){
 let str="";for(const n of bytes)str+=String.fromCharCode(n);
 return btoa(str).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function unbase64url(s){
 const b=s.replace(/-/g,"+").replace(/_/g,"/");
 const decoded=atob(b.padEnd(Math.ceil(b.length/4)*4,"="));
 return Uint8Array.from(decoded,c=>c.charCodeAt(0));
}
async function signingKey(secret){
 return crypto.subtle.importKey("raw",txt.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);
}
async function makeToken(id,secret){
 const body=base64url(txt.encode(JSON.stringify({id,expiry:Date.now()+16*60*1000})));
 const sig=base64url(new Uint8Array(await crypto.subtle.sign("HMAC",await signingKey(secret),txt.encode(body))));
 return body+"."+sig;
}
async function verifyToken(token,secret){
 if(typeof token!=="string"||token.length>500||!token.includes("."))return null;
 try{
  const [b,s]=token.split(".");
  if(!b||!s||token.split(".").length!==2)return null;
  const valid=await crypto.subtle.verify("HMAC",await signingKey(secret),unbase64url(s),txt.encode(b));
  if(!valid)return null;
  const body=JSON.parse(decoder.decode(unbase64url(b)));
  if(typeof body.id!=="string"||!/^[\w-]{16,120}$/.test(body.id))return null;
  if(!Number.isSafeInteger(body.expiry)||body.expiry<Date.now()||body.expiry>Date.now()+17*60*1000)return null;
  return body.id;
 }catch{return null}
}
function configured(env){
 return Boolean(env.FASHN_API_KEY&&env.TURNSTILE_SECRET_KEY&&env.STATUS_SIGNING_SECRET&&
  env.ALLOWED_ORIGINS&&env.PUBLIC_GARMENT_BASE_URL);
}
async function verifyHuman(token,ip,env,origin){
 if(typeof token!=="string"||token.length<10||token.length>2048)return false;
 const body=new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:token});
 if(ip)body.set("remoteip",ip);
 let result;
 try{
  const response=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{
   method:"POST",body,headers:{"Content-Type":"application/x-www-form-urlencoded"},
   signal:AbortSignal.timeout(12000)
  });
  if(!response.ok)return false;
  result=await response.json();
 }catch{return false}
 if(!result.success)return false;
 try{
  const host= new URL(origin).hostname;
  const approved=String(env.ALLOWED_TURNSTILE_HOSTNAMES||"").split(",").map(s=>s.trim()).filter(Boolean);
  return result.hostname===host && (approved.length===0 || approved.includes(host));
 }catch{return false}
}
async function run(req,env,origin){
 if(!configured(env))return json({error:"The AI fitting room is not configured."},503,origin,env);
 const len=Number(req.headers.get("content-length")||0);
 if(len>maxBodyBytes)return json({error:"Photo is too large."},413,origin,env);
 let data;
 try{
  const body=await req.text();
  if(body.length>maxBodyBytes)return json({error:"Photo is too large."},413,origin,env);
  data=JSON.parse(body);
 }catch{return json({error:"Invalid photo request."},400,origin,env)}
 if(!data||!Object.hasOwn(GARMENT,data.style))
  return json({error:"Choose a supported Manisha style."},400,origin,env);
 const img=data.personImage;
 if(typeof img!=="string"||img.length<500||img.length>5_500_000||
   !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(img))
  return json({error:"Upload a valid JPEG photo."},400,origin,env);
 const valid=await verifyHuman(data.turnstileToken,req.headers.get("CF-Connecting-IP"),env,origin);
 if(!valid)return json({error:"Complete the verification and try again."},403,origin,env);
 let base;
 try{
  const u=new URL(env.PUBLIC_GARMENT_BASE_URL);
  if(u.protocol!=="https:")throw Error("Bad asset origin");
  base=u.href.replace(/\/+$/,"")+"/";
 }catch{return json({error:"Garment service is not configured correctly."},503,origin,env)}
 const asset=base+GARMENT[data.style];
 let dataResponse;
 try{
  const response=await fetch("https://api.fashn.ai/v1/run",{
   method:"POST",headers:{
    "Authorization":"Bearer "+env.FASHN_API_KEY,
    "Content-Type":"application/json"
   },
   body:JSON.stringify({
    model_name:"tryon-max",
    inputs:{
     model_image:img,
     product_image:asset,
     generation_mode:"balanced",
     resolution:"1k",
     num_images:1,
     output_format:"jpeg",
     return_base64:true
    }
   }),
   signal:AbortSignal.timeout(25000)
  });
  if(!response.ok)return json({error:"The AI provider could not start the request."},502,origin,env);
  dataResponse=await response.json();
 }catch{return json({error:"The AI provider did not respond. Please retry."},502,origin,env)}
 const id=dataResponse?.id;
 if(typeof id!=="string"||!/^[\w-]{16,120}$/.test(id))
  return json({error:"AI service did not return a valid job."},502,origin,env);
 const token=await makeToken(id,env.STATUS_SIGNING_SECRET);
 return json({id,token},200,origin,env);
}
async function status(req,env,origin){
 if(!configured(env))return json({error:"The AI service is not available."},503,origin,env);
 const auth=req.headers.get("authorization")||"";
 const id=await verifyToken(auth.startsWith("Bearer ")?auth.slice(7):"",env.STATUS_SIGNING_SECRET);
 if(!id)return json({error:"Invalid or expired try-on session."},401,origin,env);
 let payload;
 try{
  const response=await fetch("https://api.fashn.ai/v1/status/"+encodeURIComponent(id),{
   headers:{"Authorization":"Bearer "+env.FASHN_API_KEY},
   signal:AbortSignal.timeout(15000)
  });
  if(!response.ok)return json({error:"Unable to check try-on status."},502,origin,env);
  payload=await response.json();
 }catch{return json({error:"Unable to reach try-on provider."},502,origin,env)}
 const st=payload?.status;
 if(!["starting","in_queue","processing","completed","failed"].includes(st))
  return json({error:"Unexpected AI status."},502,origin,env);
 if(st==="failed")return json({status:"failed",error:"Generation failed."},200,origin,env);
 if(st!=="completed")return json({status:st},200,origin,env);
 const image=payload?.output?.[0];
 if(typeof image!=="string"||!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(image)){
  return json({error:"The AI result was not returned in private image mode."},502,origin,env);
 }
 return json({status:"completed",output:[image]},200,origin,env);
}
export default {
 async fetch(req,env){
  const origin=req.headers.get("Origin")||"";
  const path=new URL(req.url).pathname.replace(/\/+$/,"");
  const allowed=Boolean(origin&&origins(env).includes(origin));
  if(!allowed){
   return new Response(JSON.stringify({error:"Origin not allowed."}),{
    status:403,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}
   });
  }
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:headers(origin,env)});
  if(path==="/run"&&req.method==="POST")return run(req,env,origin);
  if(path==="/status"&&req.method==="GET")return status(req,env,origin);
  if(path==="/health"&&req.method==="GET")return json({available:configured(env)},200,origin,env);
  return json({error:"Not found."},404,origin,env);
 }
};
