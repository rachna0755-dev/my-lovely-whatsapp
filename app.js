const starterChats = [
  {id:"mia",name:"Mia Rose",initials:"MR",color:"pink",status:"online",time:"now",preview:"That sounds lovely!",unread:2,messages:[{text:"Hii! How has your day been?",mine:false,time:"10:24"},{text:"Pretty good, thank you! How about yours?",mine:true,time:"10:25"},{text:"That sounds lovely!",mine:false,time:"10:26"}]},
  {id:"sophie",name:"Sophie",initials:"S",color:"lavender",status:"last seen recently",time:"9:42",preview:"Sent you the pictures",unread:1,messages:[{text:"I sent you the pictures from yesterday.",mine:false,time:"9:42"}]},
  {id:"weekend",name:"Weekend besties",initials:"WB",color:"peach",status:"3 members",time:"Yesterday",preview:"A picnic sounds perfect",unread:0,messages:[{text:"A picnic sounds perfect. Let's plan it!",mine:false,time:"Yesterday"}]},
  {id:"notes",name:"My saved notes",initials:"♡",color:"mint",status:"Only you",time:"Mon",preview:"Remember the little things",unread:0,messages:[{text:"Remember the little things that make you happy.",mine:true,time:"Mon"}]}
];
let chats = loadChats();
let activeChatId = null;
const $ = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function loadChats(){try{const saved=localStorage.getItem("mlw-preview-chats");return saved?JSON.parse(saved):structuredClone(starterChats)}catch{return structuredClone(starterChats)}}
function saveChats(){try{localStorage.setItem("mlw-preview-chats",JSON.stringify(chats))}catch{}}
function renderChats(filter=""){
  const list=$("chatList");const q=filter.trim().toLowerCase();
  const visible=chats.filter(c=>c.name.toLowerCase().includes(q)||c.preview.toLowerCase().includes(q));
  list.innerHTML=visible.length?visible.map(c=>`<button class="chat-item ${c.id===activeChatId?"active":""}" data-chat="${escapeHTML(c.id)}"><div class="avatar ${c.color==="lavender"?"avatar-self":""}">${escapeHTML(c.initials)}</div><div class="chat-meta"><div class="chat-meta-top"><strong>${escapeHTML(c.name)}</strong><time>${escapeHTML(c.time)}</time></div><div class="chat-meta-bottom"><p>${escapeHTML(c.preview)}</p>${c.unread?`<span class="unread-count">${c.unread}</span>`:""}</div></div></button>`).join(""):'<p class="empty-list">No chats found.</p>';
  list.querySelectorAll("[data-chat]").forEach(button=>button.addEventListener("click",()=>openChat(button.dataset.chat)));
}
function openChat(id){
  activeChatId=id;const chat=chats.find(c=>c.id===id);if(!chat)return;
  chat.unread=0;$("welcomePanel").classList.add("hidden");$("chatView").classList.remove("hidden");
  $("activeName").textContent=chat.name;$("activeAvatar").textContent=chat.initials;$("activeStatus").textContent=chat.status;
  $("activeAvatar").className="avatar "+(chat.color==="lavender"?"avatar-self":"");
  renderMessages(chat);renderChats($("chatSearch").value);
  document.querySelector(".app-shell").classList.add("mobile-chat");
}
function renderMessages(chat){
  $("messageArea").innerHTML='<div class="day-divider">Today</div>'+chat.messages.map(m=>`<article class="message ${m.mine?"mine":""}"><p>${escapeHTML(m.text)}</p><time>${escapeHTML(m.time)}</time></article>`).join("");
  $("messageArea").scrollTop=$("messageArea").scrollHeight;
}
$("chatList").addEventListener("click",event=>{const button=event.target.closest("[data-chat]");if(button)openChat(button.dataset.chat)});
$("chatSearch").addEventListener("input",event=>renderChats(event.target.value));
$("messageForm").addEventListener("submit",event=>{
  event.preventDefault();const input=$("messageInput");const text=input.value.trim();if(!text||!activeChatId)return;
  const chat=chats.find(c=>c.id===activeChatId);const now=new Date();const time=now.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
  chat.messages.push({text,mine:true,time});chat.preview=text;chat.time=time;saveChats();input.value="";renderMessages(chat);renderChats($("chatSearch").value);
});
$("newChatButton").addEventListener("click",()=>{const name=prompt("Who would you like to chat with?");if(!name||!name.trim())return;const clean=name.trim().slice(0,40);const id="chat-"+Date.now();chats.unshift({id,name:clean,initials:clean.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase(),color:"pink",status:"Preview contact",time:"now",preview:"Start a lovely conversation",unread:0,messages:[]});saveChats();renderChats($("chatSearch").value);openChat(id)});
$("unreadButton").addEventListener("click",()=>{ $("chatSearch").value="";renderChats("") });
renderChats();
/* Feature 1 interactions: welcome -> account choices */
const welcomeScreen = $("welcomeScreen");
const authScreen = $("authScreen");
$("welcomeContinue").addEventListener("click",()=>{welcomeScreen.classList.add("hidden");authScreen.classList.remove("hidden");$("authBack").focus()});
$("authBack").addEventListener("click",()=>{showAccountChoices();authScreen.classList.add("hidden");welcomeScreen.classList.remove("hidden");$("welcomeContinue").focus()});
$("createAccountButton").addEventListener("click",()=>showAccountForm("create"));
$("loginButton").addEventListener("click",()=>showAccountForm("login"));
$("authFormBack").addEventListener("click",showAccountChoices);
$("previewContinue").addEventListener("click",()=>{
  welcomeScreen.classList.add("hidden");
  authScreen.classList.add("hidden");
  document.querySelector(".app-shell").inert=false;
  document.querySelector(".app-shell").removeAttribute("aria-hidden");
  $("chatSearch").focus();
});
function showAccountForm(mode){
  const creating=mode==="create";
  $("authChoices").classList.add("hidden");
  $("authFormPanel").classList.remove("hidden");
  authScreen.setAttribute("aria-labelledby","authFormTitle");
  $("authFormTitle").textContent=creating?"Create Account":"Log In";
  $("authFormDescription").textContent=creating?"Enter an email and password to preview the account creation form.":"Enter your email and password to preview the login form.";
  $("authSubmit").textContent=creating?"Create Account":"Log In";
  $("authPassword").minLength=creating?8:0;
  $("authPassword").value="";
  $("authFormFeedback").textContent="Preview only: do not enter a real password. Nothing is sent or saved, and authentication is not available.";
  $("authEmail").focus();
}
function showAccountChoices(){
  $("authFormPanel").classList.add("hidden");
  $("authChoices").classList.remove("hidden");
  authScreen.setAttribute("aria-labelledby","authTitle");
  $("accountForm").reset();
  $("createAccountButton").focus();
}
$("accountForm").addEventListener("submit",event=>{
  event.preventDefault();
  $("authPassword").value="";
  $("authFormFeedback").textContent="This is only a form preview. No account was created and no sign-in was attempted.";
});
const providerMessages = {
  Google: "Google sign-in is coming soon! We're preparing secure account access.",
  Apple: "Apple sign-in is coming soon! We're preparing secure account access.",
  Email: "Email sign-in is coming soon! We're preparing secure account access."
};
document.querySelectorAll("[data-provider]").forEach(button=>button.addEventListener("click",()=>{
  $("authFeedback").textContent=providerMessages[button.dataset.provider];
}));
document.querySelectorAll("[data-preview-info]").forEach(link=>link.addEventListener("click",event=>{
  event.preventDefault();
  $("authFeedback").textContent=link.dataset.previewInfo;
}));

/* Step 29: Profile Setup — browser-local preview only */
const profileDefaults = {displayName:"Your profile",username:"",about:"Make today lovely",birthday:"",theme:"pink"};
function readProfile(){
  try { return {...profileDefaults,...JSON.parse(localStorage.getItem("mlw-preview-profile")||"{}")}; }
  catch { return {...profileDefaults}; }
}
let currentProfile = readProfile();
function profileInitials(name){
  return String(name||"Y").trim().split(/\\s+/).slice(0,2).map(part=>part[0]||"").join("").toUpperCase() || "Y";
}
function updateProfilePreview(){
  const name = currentProfile.displayName || "Your profile";
  const avatar = profileInitials(name);
  $("profileAvatarPreview").textContent = avatar;
  const stripAvatar = document.querySelector(".profile-strip .avatar");
  if(stripAvatar) stripAvatar.textContent = avatar;
  const copy = document.querySelector(".profile-copy");
  if(copy){ copy.querySelector("strong").textContent=name; copy.querySelector("span").textContent=currentProfile.about || "Make today lovely"; }
  if(stripAvatar) stripAvatar.className = "avatar " + (currentProfile.theme==="lavender" ? "avatar-self" : "theme-avatar-"+currentProfile.theme);
  $("profileSetupScreen").dataset.theme = currentProfile.theme;
}
function openProfileSetup(){
  currentProfile=readProfile();
  $("profileDisplayName").value=currentProfile.displayName==="Your profile"?"":currentProfile.displayName;
  $("profileUsername").value=currentProfile.username;
  $("profileAbout").value=currentProfile.about==="Make today lovely"?"":currentProfile.about;
  $("profileBirthday").value=currentProfile.birthday;
  const choice=document.querySelector('input[name="profileTheme"][value="'+currentProfile.theme+'"]');
  if(choice) choice.checked=true;
  updateProfilePreview();
  $("profileSetupScreen").classList.remove("hidden");
  $("profileDisplayName").focus();
}
function closeProfileSetup(){ $("profileSetupScreen").classList.add("hidden"); $("profileSettingsButton").focus(); }
$("profileSettingsButton").addEventListener("click",openProfileSetup);
$("profileCloseButton").addEventListener("click",closeProfileSetup);
$("profileSetupScreen").addEventListener("click",event=>{if(event.target===$("profileSetupScreen"))closeProfileSetup();});
$("profileDisplayName").addEventListener("input",event=>{$("profileAvatarPreview").textContent=profileInitials(event.target.value);});
$("profileSetupForm").addEventListener("submit",event=>{
  event.preventDefault();
  const username=$("profileUsername").value.trim().replace(/^@/,"");
  if(!/^[A-Za-z0-9_]{3,20}$/.test(username)){
    $("profileSaveNote").textContent="Please use 3–20 letters, numbers or underscores for your username.";
    $("profileUsername").focus();return;
  }
  currentProfile={
    displayName:$("profileDisplayName").value.trim(),
    username,
    about:$("profileAbout").value.trim(),
    birthday:$("profileBirthday").value,
    theme:document.querySelector('input[name="profileTheme"]:checked').value
  };
  try{
    localStorage.setItem("mlw-preview-profile",JSON.stringify(currentProfile));
    $("profileSaveNote").textContent="Profile saved in this browser preview. It is not published or connected to an account.";
  }catch{
    $("profileSaveNote").textContent="This browser could not save the preview profile. Your details have not been sent anywhere.";
  }
  updateProfilePreview();
});
updateProfilePreview();
