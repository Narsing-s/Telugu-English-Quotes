(() => {
  "use strict";
  const KEY = "manasuloni-advanced-v1";
  const CATEGORIES = ["memories","friendship","friendship-break","love","heartbreak","life","motivation","devotional","attitude","self-respect","family","loneliness","indirect-quotes"];
  const $ = id => document.getElementById(id);
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  let state = Object.assign({profile:"", journal:[], folders:[], submissions:[], folderItems:{}}, read());
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { notice("Storage is full. Export a backup and clear old entries."); } };
  const notice = message => { const el = $("toast"); if (el) { el.textContent = message; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 2400); } };
  let quotes = [], selected = null;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function download(name, data) {
    const blob = new Blob([typeof data === "string" ? data : JSON.stringify(data, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function load() {
    const lists = await Promise.all(CATEGORIES.map(async category => {
      try { const response = await fetch("./quotes/" + category + ".json"); if (!response.ok) return [];
        const data = await response.json(); return Array.isArray(data) ? data.filter(q => q && q.id && q.telugu && q.english) : [];
      } catch { return []; }
    }));
    quotes = lists.flat();
  }
  function chooseQuote() {
    if (!quotes.length) return null;
    const mood = $("smartMood").value;
    const prompt = $("smartPrompt").value.trim().toLocaleLowerCase();
    const map = {hopeful:["motivation","life"],happy:["family","friendship","life"],friendship:["friendship","memories"],love:["love"],sad:["heartbreak","loneliness","friendship-break"],lonely:["loneliness","memories"],motivated:["motivation","self-respect"],peaceful:["devotional","life"]};
    const terms = prompt.split(/\s+/).filter(w => w.length > 2);
    let matches = quotes.filter(q => (map[mood] || []).includes(q.category));
    if (terms.length) {
      const ranked = matches.map(q => ({q, score:terms.reduce((n,t) => n + ([q.telugu,q.english,q.transliteration,...(q.tags||[])].join(" ").toLocaleLowerCase().includes(t) ? 1 : 0),0)})).sort((a,b)=>b.score-a.score);
      if (ranked[0]?.score) matches = ranked.filter(x=>x.score===ranked[0].score).map(x=>x.q);
    }
    if (!matches.length) matches = quotes;
    const daySeed = new Date().toISOString().slice(0,10).split("").reduce((n,c)=>n+c.charCodeAt(0),0);
    return matches[daySeed % matches.length];
  }
  function renderSmart() {
    selected = chooseQuote();
    const box = $("smartResult");
    if (!selected) { box.textContent = "Quote library is not available yet. Please reconnect and try again."; return; }
    box.replaceChildren();
    const te = document.createElement("p"); te.className="smart-telugu"; te.textContent=selected.telugu;
    const en = document.createElement("p"); en.className="smart-english"; en.textContent=selected.english;
    const meta = document.createElement("small"); meta.textContent="From " + selected.category.replaceAll("-"," ") + " · Offline quote match";
    box.append(te,en,meta);
    $("saveSmartQuote").disabled=false;
    $("shareSmartQuote").disabled=false;
  }
  function saveSmart() {
    if (!selected) return;
    const key = "memories-favorites-v2";
    let favs=[]; try { favs=JSON.parse(localStorage.getItem(key))||[]; } catch {}
    if (!favs.includes(selected.id)) favs.push(selected.id);
    localStorage.setItem(key,JSON.stringify(favs));
    const count=$("favoriteCount"); if(count) count.textContent=favs.length;
    notice("Added to your favourites ♡");
  }
  async function shareSmart() {
    if (!selected) return;
    const text=selected.telugu+"\n\n"+selected.english+"\n\n— మనసులోని మాటలు";
    if (navigator.share) { try { await navigator.share({title:"మనసులోని మాటలు",text}); } catch(e) { if(e.name!=="AbortError") notice("Sharing is unavailable."); } }
    else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); notice("Quote copied."); }
    else notice("Sharing is not supported in this browser.");
  }
  function renderJournal() {
    $("journalSummary").textContent=state.journal.length ? state.journal.length+" private entr"+(state.journal.length===1?"y":"ies")+" saved on this device. Latest: "+state.journal[0].date+" · "+state.journal[0].mood : "Your journal stays on this device.";
  }
  function renderProfile() {
    $("profileName").value=state.profile||"";
    $("profileSummary").textContent=state.profile ? "Welcome, "+state.profile+". Your preferences are stored locally." : "A personal space, saved on this device.";
  }
  function renderFolders() {
    const list=$("folderList"); list.replaceChildren();
    if(!state.folders.length){list.textContent="No collections yet.";return;}
    state.folders.forEach(name=>{
      const row=document.createElement("div");row.className="folder-row";
      const label=document.createElement("span");label.textContent="♡ "+name+" · "+(state.folderItems[name]||[]).length;
      const add=document.createElement("button");add.type="button";add.textContent="Save current";add.addEventListener("click",()=>{
        const id=selected?.id; if(!id){notice("Generate a quote first.");return;}
        state.folderItems[name]=state.folderItems[name]||[];
        if(!state.folderItems[name].includes(id))state.folderItems[name].push(id);
        persist();renderFolders();notice("Saved to "+name);
      });
      row.append(label,add);list.append(row);
    });
  }
  function renderSubmissions() {$("submissionSummary").textContent=state.submissions.length+" private quote draft"+(state.submissions.length===1?"":"s")+" saved on this device.";}
  function saveJournal() {
    const note=$("journalNote").value.trim();
    if(!note){notice("Write a short note before saving.");return;}
    state.journal.unshift({date:new Date().toLocaleDateString("en-IN"),mood:$("journalMood").value,note,createdAt:new Date().toISOString()});
    state.journal=state.journal.slice(0,200);persist();$("journalNote").value="";renderJournal();notice("Private journal entry saved.");
  }
  function saveSubmission() {
    const telugu=$("submitTelugu").value.trim(),english=$("submitEnglish").value.trim();
    if(!telugu||!english){notice("Add both Telugu and English text.");return;}
    state.submissions.unshift({id:"USER-"+Date.now(),telugu,english,category:$("submitCategory").value,createdAt:new Date().toISOString(),status:"private-draft"});
    persist();$("submitTelugu").value="";$("submitEnglish").value="";renderSubmissions();notice("Your quote draft is saved.");
  }
  function backup() { download("manasuloni-maatalu-backup.json",{format:"manasuloni-maatalu-backup",version:1,exportedAt:new Date().toISOString(),advanced:state,favorites:localStorage.getItem("memories-favorites-v2"),history:localStorage.getItem("memories-history-v2"),theme:localStorage.getItem("memories-theme-v2"),streak:localStorage.getItem("memories-streak-v2")}); }
  async function importBackup(file) {
    try {
      const data=JSON.parse(await file.text());
      if(data.format!=="manasuloni-maatalu-backup"||!data.advanced)throw Error("This is not a valid app backup.");
      state=Object.assign({profile:"",journal:[],folders:[],submissions:[],folderItems:{}},data.advanced);persist();
      for(const k of ["favorites","history","theme","streak"]) if(typeof data[k]==="string") localStorage.setItem("memories-"+k+"-v2",data[k]);
      renderAll();notice("Backup restored. Reload to apply all settings.");
    } catch(e) { notice(e.message||"Could not read this backup."); }
  }
  function renderAll(){renderJournal();renderProfile();renderFolders();renderSubmissions();}
  function bind() {
    $("generateSmartQuote").addEventListener("click",renderSmart);
    $("saveSmartQuote").addEventListener("click",saveSmart);
    $("shareSmartQuote").addEventListener("click",shareSmart);
    $("saveJournal").addEventListener("click",saveJournal);
    $("saveProfile").addEventListener("click",()=>{state.profile=$("profileName").value.trim().slice(0,32);persist();renderProfile();notice("Profile saved.");});
    $("createFolder").addEventListener("click",()=>{const name=$("folderName").value.trim().slice(0,32);if(!name)return notice("Enter a collection name.");if(state.folders.some(x=>x.toLowerCase()===name.toLowerCase()))return notice("That collection already exists.");state.folders.push(name);state.folderItems[name]=[];$("folderName").value="";persist();renderFolders();});
    $("saveSubmission").addEventListener("click",saveSubmission);
    $("exportSubmissions").addEventListener("click",()=>download("my-telugu-quote-drafts.json",state.submissions));
    $("exportBackup").addEventListener("click",backup);
    $("importBackup").addEventListener("click",()=>$("backupFile").click());
    $("backupFile").addEventListener("change",e=>{if(e.target.files[0])importBackup(e.target.files[0]);e.target.value="";});
    $("enableReminder").addEventListener("click",async()=>{
      if(!("Notification" in window)){ $("reminderStatus").textContent="Notifications are not supported in this browser.";return; }
      const permission=await Notification.requestPermission();
      if(permission==="granted"){new Notification("మనసులోని మాటలు",{body:"Take a moment for a good thought today. Open your daily inspiration."});$("reminderStatus").textContent="Notifications enabled for this browser. Scheduled background reminders are not available in this serverless build.";}
      else $("reminderStatus").textContent="Permission was not granted. You can enable notifications in browser settings.";
    });
  }
  function registerSW() {
    if (!("serviceWorker" in navigator) || location.protocol==="file:") return;
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  }
  async function init(){await load();bind();renderAll();if(quotes.length)renderSmart();registerSW();}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();