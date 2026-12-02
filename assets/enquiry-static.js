/* Manisha Overseas — GitHub Pages quotation-email fallback.
   GitHub Pages cannot run the existing submit-enquiry.php handler.
   On static hosts we prepare a mailto and show a clearly worded send reminder.
   On PHP hosting the existing server form remains untouched. */
(() => {
 "use strict";
 const form=document.querySelector('form.form[action="submit-enquiry.php"]');
 if(!form)return;
 const isStatic=location.hostname.endsWith(".github.io") || location.protocol==="file:";
 if(!isStatic)return;
 const btn=form.querySelector('button[type="submit"]');
 const note=form.querySelector(".form-note");
 const status=document.createElement("p");
 status.className="form-note";
 status.setAttribute("role","status");
 status.setAttribute("aria-live","polite");
 status.style.cssText="color:#2c554c;font-size:12px;line-height:1.7";
 const copy=document.createElement("button");
 copy.type="button";copy.textContent="Copy enquiry details";
 copy.hidden=true;
 copy.className="button";
 copy.style.cssText="display:none;margin-top:8px;background:transparent;color:#24404b;border:1px solid #24404b";
 const wrapper=document.createElement("div");
 wrapper.className="field full";
 wrapper.append(status,copy);
 form.append(wrapper);
 if(btn)btn.textContent="Prepare enquiry email ↗";
 if(note)note.textContent="This website prepares an email in your email app. Your enquiry is not submitted until you press Send there. We do not store this form on GitHub Pages.";
 let lastMessage="";
 function compose(){
  const data=new FormData(form);
  const get=key=>String(data.get(key)||"").trim();
  const fields=[
    ["Name",get("name")],["Email",get("email")],
    ["Company / brand",get("company")],["Country",get("country")],
    ["Business type",get("company_type")],["Category",get("category")],
    ["Estimated quantity",get("quantity")],["Target timeline",get("timeline")],
    ["Project details",get("message")]
  ];
  return "New wholesale enquiry — Manisha Overseas\n\n"+
    fields.filter(x=>x[1]).map(x=>x[0]+": "+x[1]).join("\n")+"\n\nSent from the Manisha Overseas website.";
 }
 form.addEventListener("submit",event=>{
   event.preventDefault();
   if(!form.reportValidity())return;
   const data=new FormData(form);
   if(String(data.get("website")||"").trim())return; // honeypot
   lastMessage=compose();
   const subject="Wholesale enquiry — "+String(data.get("company")||data.get("name")||"New buyer").trim().slice(0,80);
   const uri="mailto:salil@manishaexports.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(lastMessage);
   status.textContent="Your email app should open with the quotation request. Please press Send in your email app. If nothing opens, use “Copy enquiry details” and email salil@manishaexports.com.";
   copy.hidden=false;copy.style.display="inline-flex";
   window.location.href=uri;
 });
 copy.addEventListener("click",async()=>{
   if(!lastMessage)return;
   try{
     if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(lastMessage);status.textContent="Enquiry details copied. Paste them into an email to salil@manishaexports.com and press Send.";}
     else throw Error("Clipboard not available");
   }catch{
     const field=document.createElement("textarea");
     field.value=lastMessage;field.setAttribute("aria-label","Copy your enquiry");
     field.style.cssText="display:block;width:100%;min-height:130px;white-space:pre-wrap";
     wrapper.append(field);field.select();
     status.textContent="Select and copy your enquiry details, then email salil@manishaexports.com.";
   }
 });
})();
