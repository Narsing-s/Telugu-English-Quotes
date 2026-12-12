(() => {
  "use strict";
  const CATEGORIES = ["memories","friendship","friendship-break","love","heartbreak","life","motivation","devotional","attitude","self-respect","family","loneliness","indirect-quotes"];
  const $ = id => document.getElementById(id);
  const say = message => { const el=$("labStatus"); if(el) el.textContent=message; };
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let quotes=[], currentLearning=0, showMeaning=false, recognition=null;
  const lexicon = [
    {keys:["sad","hurt","pain","miss","lonely","వేదన","బాధ","ఒంటరి","గుర్తొస్తు"],cats:["heartbreak","loneliness","friendship-break","memories"]},
    {keys:["love","లవ్","ప్రేమ","ప్రియ","మనసు"],cats:["love","memories"]},
    {keys:["friend","స్నేహ","మిత్ర","బెస్ట్"],cats:["friendship","memories"]},
    {keys:["hope","future","dream","ఆశ","కల","భవిష్య"],cats:["motivation","life"]},
    {keys:["family","mother","father","అమ్మ","నాన్న","కుటుంబ"],cats:["family","memories"]},
    {keys:["angry","attitude","respect","కోపం","గౌరవం","ఆత్మగౌరవ"],cats:["attitude","self-respect"]},
    {keys:["peace","calm","శాంతి","ప్రశాంత"],cats:["devotional","life"]}
  ];
  const lessons = [
    ["ఆనందం","aanandam","Happiness","A feeling of joy."],
    ["ధైర్యం","dhairyam","Courage","Strength to face difficulty."],
    ["నమ్మకం","nammakam","Trust","Confidence in someone or something."],
    ["జ్ఞాపకం","gnaapakam","Memory","Something remembered from the past."],
    ["స్నేహం","sneham","Friendship","A bond of care and trust."],
    ["ప్రయత్నం","prayatnam","Effort","Trying to achieve something."],
    ["విజయం","vijayam","Success","Achieving a desired goal."],
    ["కృతజ్ఞత","krutagnata","Gratitude","Being thankful."]
  ];
  const regional = {
    common:[["బాగున్నావా?","Baagunnavaa?","Are you doing well?"],["ఏం చేస్తున్నావు?","Em chestunnaavu?","What are you doing?"]],
    andhra:[["ఏమయ్యా, బాగున్నావా?","Emayyaa, baagunnavaa?","Friendly informal greeting; usage varies by place."],["చాలా బాగుంది","Chaalaa baagundi","That is very good."]],
    telangana:[["ఎట్లున్నవ్?","Etlunnav?","How are you? Informal regional expression."],["మస్తుంది","Mastundi","It is great / really nice; colloquial usage."]],
    rayalaseema:[["ఏమి సంగతులు?","Emi sangatulu?","What's the news? A conversational expression; usage varies."]]
  };
  async function load() {
    const groups=await Promise.all(CATEGORIES.map(async category=>{
      try { const response=await fetch("./quotes/"+category+".json"); if(!response.ok)return [];
        const data=await response.json(); return Array.isArray(data)?data.filter(q=>q&&q.id&&q.telugu&&q.english):[];
      } catch { return []; }
    }));
    quotes=groups.flat();
    renderDaily();
  }
  function renderDaily(){
    if(!quotes.length)return;
    const now=new Date(), key=now.getFullYear()*372+(now.getMonth()+1)*31+now.getDate();
    const q=quotes[key%quotes.length];
    $("labDailyTe").textContent=q.telugu; $("labDailyEn").textContent=q.english;
    $("labDailyDate").textContent=now.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});
    $("labDailyShare").onclick=()=>share(q);
  }
  function matchEmotion(){
    const raw=$("emotionInput").value.trim().toLocaleLowerCase();
    if(!raw){say("Describe a feeling in Telugu or English first.");return;}
    const matched=lexicon.filter(item=>item.keys.some(word=>raw.includes(word)));
    const allowed=new Set(matched.flatMap(item=>item.cats));
    let pool=quotes.filter(q=>allowed.size?allowed.has(q.category):true);
    const terms=raw.split(/[\s,.;!?]+/).filter(word=>word.length>2);
    const ranked=pool.map(q=>({q,score:terms.reduce((n,term)=>n+([q.telugu,q.english,q.transliteration,...(q.tags||[])].join(" ").toLocaleLowerCase().includes(term)?2:0),0)})).sort((a,b)=>b.score-a.score);
    if(ranked.length&&ranked[0].score>0)pool=ranked.filter(item=>item.score===ranked[0].score).map(item=>item.q);
    if(!pool.length){say("No matching quote found yet. Try another feeling or browse the collection.");return;}
    const q=pool[(new Date().getDate()+raw.length)%pool.length];
    $("emotionResult").innerHTML='<p class="lab-te">'+escapeHtml(q.telugu)+'</p><p class="lab-en">'+escapeHtml(q.english)+'</p><small>'+escapeHtml(q.category.replaceAll("-"," "))+' · Offline emotion match, not generative AI</small>';
    $("emotionResult").dataset.quoteId=q.id; $("emotionSave").disabled=false; $("emotionShare").disabled=false;
    $("emotionSave").onclick=()=>saveFavourite(q.id); $("emotionShare").onclick=()=>share(q);
    say("A quote from your on-device library matched your words.");
  }
  function saveFavourite(id){
    try {const key="memories-favorites-v2",items=JSON.parse(localStorage.getItem(key)||"[]");if(!items.includes(id))items.push(id);localStorage.setItem(key,JSON.stringify(items));say("Saved to favourites on this device.");}
    catch {say("Could not save. Your browser storage may be full or disabled.");}
  }
  async function share(q){
    const text=q.telugu+"\n\n"+q.english+"\n\n— మనసులోని మాటలు";
    if(navigator.share){try{await navigator.share({title:"మనసులోని మాటలు",text});}catch(error){if(error.name!=="AbortError")say("Sharing is unavailable in this browser.");}}
    else if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(text);say("Quote copied to clipboard.");}catch{say("Clipboard access is unavailable.");}}
    else say("Sharing is not supported in this browser.");
  }
  function startVoice(){
    const API=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!API){say("Voice input is not supported in this browser. Try an up-to-date Chrome browser.");return;}
    try{
      recognition=new API(); recognition.lang=$("voiceLanguage").value; recognition.interimResults=false; recognition.maxAlternatives=1;
      $("voiceStart").disabled=true; say("Listening… speak clearly.");
      recognition.onresult=event=>{$("emotionInput").value=event.results[0][0].transcript;matchEmotion();};
      recognition.onerror=event=>say("Voice input issue: "+event.error+". You can type instead.");
      recognition.onend=()=>{$("voiceStart").disabled=false;};
      recognition.start();
    }catch{ $("voiceStart").disabled=false; say("Could not start the microphone. Check browser permission.");}
  }
  function renderLesson(){
    const item=lessons[currentLearning%lessons.length];
    $("lessonTe").textContent=item[0]; $("lessonRoman").textContent=item[1];
    $("lessonMeaning").textContent=showMeaning?item[2]+" — "+item[3]:"Tap “Reveal meaning” to learn this word.";
    $("lessonReveal").textContent=showMeaning?"Hide meaning":"Reveal meaning";
  }
  function speak(text,lang){
    if(!("speechSynthesis" in window)){say("Speech playback is not supported on this device.");return;}
    window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang=lang;window.speechSynthesis.speak(utterance);
  }
  function renderDialect(){
    const entries=regional[$("dialectSelect").value]||regional.common;
    $("dialectList").replaceChildren();
    entries.forEach(([te,roman,en])=>{
      const article=document.createElement("article");article.className="dialect-item";
      const strong=document.createElement("strong");strong.textContent=te;
      const romanText=document.createElement("span");romanText.textContent=roman;
      const meaning=document.createElement("p");meaning.textContent=en;
      const listen=document.createElement("button");listen.type="button";listen.className="outline-btn";listen.textContent="Listen";listen.addEventListener("click",()=>speak(te,"te-IN"));
      article.append(strong,romanText,meaning,listen);$("dialectList").append(article);
    });
  }
  function exportBook(){
    let ids=[];try{ids=JSON.parse(localStorage.getItem("memories-favorites-v2")||"[]");}catch{}
    const saved=quotes.filter(q=>ids.includes(q.id));
    if(!saved.length){say("Save a few favourites first, then create your quote book.");return;}
    const rows=saved.map(q=>'<article><p class="te">'+escapeHtml(q.telugu)+'</p><p>'+escapeHtml(q.english)+'</p><small>'+escapeHtml(q.category)+'</small></article>').join("");
    const popup=window.open("","_blank");
    if(!popup){say("Allow pop-ups to create your printable quote book.");return;}
    popup.document.write('<!doctype html><html lang="en"><meta charset="utf-8"><title>My Telugu Quote Book</title><style>body{font:16px/1.8 Georgia,serif;max-width:760px;margin:40px auto;padding:0 20px;color:#29232b}h1{font-family:Arial,sans-serif}.te{font-family:"Noto Sans Telugu",sans-serif;font-size:22px}article{padding:18px 0;border-bottom:1px solid #ddd;break-inside:avoid}small{color:#777}@media print{button{display:none}}</style><h1>నా మాటల పుస్తకం · My Quote Book</h1><p>మనసులోని మాటలు</p>'+rows+'<script>window.onload=()=>window.print()<\/script></html>');
    popup.document.close();say("Your quote book is ready to print or save as PDF.");
  }
  function bind(){
    $("emotionFind").addEventListener("click",matchEmotion);
    $("emotionInput").addEventListener("keydown",event=>{if(event.key==="Enter")matchEmotion();});
    $("voiceStart").addEventListener("click",startVoice);
    $("lessonReveal").addEventListener("click",()=>{showMeaning=!showMeaning;renderLesson();});
    $("lessonNext").addEventListener("click",()=>{currentLearning=(currentLearning+1)%lessons.length;showMeaning=false;renderLesson();});
    $("lessonSpeak").addEventListener("click",()=>speak(lessons[currentLearning][0],"te-IN"));
    $("dialectSelect").addEventListener("change",renderDialect);
    $("quoteBookExport").addEventListener("click",exportBook);
    $("labDailyListen").addEventListener("click",()=>speak($("labDailyTe").textContent,"te-IN"));
  }
  function init(){bind();renderLesson();renderDialect();load();}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();