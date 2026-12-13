(() => {
 const config=window.SWASTIK_CHAT_CONFIG||{};
 const api=(config.API_BASE||"").replace(/\/$/,"");
 const panel=document.createElement("section");panel.id="sw-chat-panel";panel.setAttribute("aria-label","Swastik Infotech chat");
 panel.innerHTML=`<div class="sw-chat-head"><div><strong>Swastik AI Assistant</strong><small>CCTV & security enquiries • Malegaon</small></div><button class="sw-chat-close" aria-label="Close">×</button></div>
 <div class="sw-chat-lang"><label>Language: <select id="sw-chat-language"><option value="auto">Auto detect</option><option value="mr">मराठी</option><option value="hi">हिंदी</option><option value="en">English</option></select></label></div>
 <div class="sw-chat-messages" id="sw-chat-messages"><div class="sw-msg bot">Namaste! Ask me about CCTV installation, cameras, mobile viewing, repairs or quotations.</div></div>
 <form class="sw-chat-form" id="sw-chat-form"><input id="sw-chat-input" maxlength="500" placeholder="Type your question…" required><button type="submit">Send</button></form>
 <div class="sw-chat-actions"><button type="button" id="sw-chat-enquiry" class="secondary">Request a callback</button><button type="button" id="sw-chat-whatsapp">WhatsApp</button></div>
 <form class="sw-enquiry" id="sw-enquiry-form"><input name="name" placeholder="Your name" maxlength="120" required><input name="phone" placeholder="Phone number" maxlength="20" required><input name="service" placeholder="Requirement (e.g. 4 cameras)" maxlength="160"><input name="location" placeholder="Your area / location" maxlength="160"><textarea name="notes" placeholder="Additional details (optional)" maxlength="1000" rows="2"></textarea><button type="submit">Submit enquiry</button></form><div class="sw-chat-note">Please don't share passwords or sensitive personal information.</div>`;
 const launch=document.createElement("button");launch.id="sw-chat-launch";launch.type="button";launch.textContent="💬 Chat with us";
 document.body.append(launch,panel);
 const messages=panel.querySelector("#sw-chat-messages");
 const add=(text,who)=>{const el=document.createElement("div");el.className="sw-msg "+who;el.textContent=text;messages.append(el);messages.scrollTop=messages.scrollHeight;};
 const lang=()=>panel.querySelector("#sw-chat-language").value;
 const form=panel.querySelector("#sw-chat-form");
 launch.addEventListener("click",()=>panel.classList.toggle("open"));
 panel.querySelector(".sw-chat-close").addEventListener("click",()=>panel.classList.remove("open"));
 panel.querySelector("#sw-chat-enquiry").addEventListener("click",()=>panel.querySelector("#sw-enquiry-form").classList.toggle("open"));
 panel.querySelector("#sw-chat-whatsapp").addEventListener("click",()=>{
  const number=String(config.WHATSAPP_NUMBER||"").replace(/\D/g,"");
  if(!number){add("WhatsApp contact is not configured yet. Please submit the callback form or contact us on Instagram.", "bot");return;}
  window.open("https://wa.me/"+number+"?text="+encodeURIComponent("Hello Swastik Infotech, I have a CCTV/security enquiry."),"_blank","noopener");
 });
 form.addEventListener("submit",async e=>{
  e.preventDefault();const input=form.querySelector("input");const message=input.value.trim();if(!message)return;
  add(message,"user");input.value="";const send=form.querySelector("button");send.disabled=true;send.textContent="…";
  if(!api){add("Chat service is not connected yet. Please contact Swastik Infotech on Instagram while the API is being configured.","bot");send.disabled=false;send.textContent="Send";return;}
  try{
   const r=await fetch(api+"/api/chatbot/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message,language:lang()})});
   const data=await r.json();if(!r.ok)throw new Error(data.message||"Request failed");add(data.reply||"Please try again.","bot");
  }catch{add("Sorry, chat is temporarily unavailable. Please try again or submit a callback request.","bot");}
  finally{send.disabled=false;send.textContent="Send";}
 });
 panel.querySelector("#sw-enquiry-form").addEventListener("submit",async e=>{
  e.preventDefault();const f=e.currentTarget;const data=Object.fromEntries(new FormData(f).entries());
  if(!api){add("Enquiry service is not connected yet. Please contact us on Instagram.","bot");return;}
  const button=f.querySelector("button");button.disabled=true;button.textContent="Submitting…";
  try{
   const r=await fetch(api+"/api/chatbot/enquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
   const result=await r.json();if(!r.ok)throw new Error(result.message||"Could not submit");
   add("Thank you! Your enquiry has been received. Our team can follow up using the phone number you provided.","bot");f.reset();f.classList.remove("open");
   const number=String(config.WHATSAPP_NUMBER||"").replace(/\D/g,"");
   if(number)window.open("https://wa.me/"+number+"?text="+encodeURIComponent("New website enquiry: "+data.name+", "+data.phone+", "+(data.service||"CCTV enquiry")+", "+(data.location||"")), "_blank","noopener");
  }catch(err){add(err.message||"Could not submit enquiry. Please try again.","bot");}
  finally{button.disabled=false;button.textContent="Submit enquiry";}
 });
})();