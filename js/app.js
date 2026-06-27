/* ============================================================
   Bhagavad Gita — Application logic
   Depends on js/data.js  (CHAPTERS, SHLOKAS, GITA)
   ============================================================ */
'use strict';

/* ---------- persistent state ---------- */
const STORE_KEY = 'gita.state.v1';
function loadState(){
  try{const r=JSON.parse(localStorage.getItem(STORE_KEY)||'{}');
    return {read:new Set(r.read||[]),bookmarks:new Set(r.bookmarks||[]),notes:r.notes||{},curChap:r.curChap||null};
  }catch(e){return {read:new Set(),bookmarks:new Set(),notes:{},curChap:null};}
}
const S = Object.assign({learnMode:'beginner',guruMode:'teacher',filter:null,ambient:false}, loadState());
function persist(){
  try{localStorage.setItem(STORE_KEY,JSON.stringify({
    read:[...S.read],bookmarks:[...S.bookmarks],notes:S.notes,curChap:S.curChap}));}catch(e){}
}

/* chapter artwork (public-domain, Wikimedia) */
const CHAP_ART={1:'chariot-action.jpg',2:'hero-chariot.jpg',6:'krishna-flute.jpg',
  11:'cosmic-form.jpg',12:'krishna-flute.jpg',15:'vishvarupa.jpg',18:'gita-print.jpg'};
const ART_ROTATE=['hero-chariot.jpg','gita-print.jpg','vishvarupa.jpg','chariot-action.jpg','cosmic-form.jpg'];
function chapArt(n){return 'img/'+(CHAP_ART[n]||ART_ROTATE[n%ART_ROTATE.length]);}

/* ============== STARFIELD ============== */
(function(){
  const c=document.getElementById('stars'),x=c.getContext('2d');let w,h,st;
  function size(){w=c.width=innerWidth;h=c.height=innerHeight;
    st=Array.from({length:Math.min(160,Math.floor(w*h/8500))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.3,s:Math.random()*.35+.08,p:Math.random()*Math.PI*2}));}
  size();addEventListener('resize',size);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function draw(){x.clearRect(0,0,w,h);for(const s of st){s.p+=0.02;const a=.4+Math.sin(s.p)*.4;
    x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fillStyle=`rgba(251,191,36,${a*.5})`;x.fill();
    if(!reduce){s.y+=s.s;if(s.y>h)s.y=0;}}requestAnimationFrame(draw);}
  draw();
})();

/* ============== EMBERS (floating golden motes) ============== */
(function(){
  const c=document.getElementById('embers'),x=c.getContext('2d');let w,h,em;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function size(){w=c.width=innerWidth;h=c.height=innerHeight;
    em=Array.from({length:Math.min(34,Math.floor(w/40))},()=>mk());}
  function mk(){return {x:Math.random()*w,y:h+Math.random()*h,r:Math.random()*1.8+.6,
    s:Math.random()*.5+.18,d:Math.random()*.6-.3,p:Math.random()*Math.PI*2};}
  size();addEventListener('resize',size);
  function draw(){x.clearRect(0,0,w,h);for(const e of em){e.p+=0.015;
    const a=.25+Math.sin(e.p)*.25;
    const g=x.createRadialGradient(e.x,e.y,0,e.x,e.y,e.r*4);
    g.addColorStop(0,`rgba(252,211,77,${a})`);g.addColorStop(1,'rgba(252,211,77,0)');
    x.fillStyle=g;x.beginPath();x.arc(e.x,e.y,e.r*4,0,7);x.fill();
    if(!reduce){e.y-=e.s;e.x+=e.d*.3+Math.sin(e.p)*.2;if(e.y<-10)Object.assign(e,mk(),{y:h+10});}}
    requestAnimationFrame(draw);}
  draw();
})();

/* ============== CURSOR GLOW ============== */
(function(){
  const g=document.getElementById('cursor-glow');let raf;
  if(matchMedia('(pointer:fine)').matches){
    addEventListener('mousemove',e=>{g.style.opacity='1';
      cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;});});
    addEventListener('mouseleave',()=>g.style.opacity='0');
  }
})();

/* ============== SCROLL: progress bar + nav shrink + hero parallax ============== */
(function(){
  const bar=document.getElementById('scroll-progress'),nav=document.getElementById('nav'),heroBg=document.getElementById('heroBg');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function onScroll(){
    const sc=scrollY,dh=document.documentElement.scrollHeight-innerHeight;
    bar.style.width=(dh>0?(sc/dh*100):0)+'%';
    nav.classList.toggle('shrunk',sc>40);
    if(heroBg&&!reduce&&sc<innerHeight)heroBg.style.transform=`scale(1.12) translateY(${sc*0.18}px)`;
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();
})();

/* ============== REVEAL on scroll ============== */
const revealObserver=('IntersectionObserver'in window)
  ? new IntersectionObserver((entries)=>{
      entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');revealObserver.unobserve(e.target);}});
    },{threshold:.12})
  : null;
function observeReveals(){
  if(!revealObserver){document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));return;}
  document.querySelectorAll('.reveal:not(.in)').forEach(el=>revealObserver.observe(el));
}

/* ============== count-up stats ============== */
function countUp(){
  document.querySelectorAll('[data-count]').forEach(el=>{
    const target=+el.dataset.count;let n=0;const step=Math.ceil(target/45);
    const t=setInterval(()=>{n+=step;if(n>=target){n=target;clearInterval(t);}el.textContent=n;},22);
  });
}

/* ============== AMBIENT temple drone (WebAudio) ============== */
let audioCtx=null,ambientNodes=null;
function toggleAmbient(){
  const btn=document.getElementById('ambientBtn');
  if(!S.ambient){startAmbient();S.ambient=true;btn.classList.add('on');}
  else{stopAmbient();S.ambient=false;btn.classList.remove('on');}
}
function startAmbient(){
  if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  const master=audioCtx.createGain();master.gain.value=0;
  master.connect(audioCtx.destination);
  const lp=audioCtx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.Q.value=.6;lp.connect(master);
  // tanpura-ish drone: Sa (C3), Pa (G3), Sa (C4) with gentle detune
  const freqs=[130.81,196.00,261.63,130.81*1.002];
  const oscs=freqs.map((f,i)=>{
    const o=audioCtx.createOscillator();o.type=i===2?'triangle':'sine';o.frequency.value=f;
    const g=audioCtx.createGain();g.gain.value=i===2?.12:.22;
    o.connect(g);g.connect(lp);o.start();return o;});
  // slow breathing LFO on filter
  const lfo=audioCtx.createOscillator();lfo.frequency.value=0.06;
  const lfoGain=audioCtx.createGain();lfoGain.gain.value=240;
  lfo.connect(lfoGain);lfoGain.connect(lp.frequency);lfo.start();
  master.gain.linearRampToValueAtTime(0.07,audioCtx.currentTime+2.5);
  ambientNodes={master,oscs,lfo};
}
function stopAmbient(){
  if(!ambientNodes||!audioCtx)return;
  const{master,oscs,lfo}=ambientNodes;
  master.gain.linearRampToValueAtTime(0,audioCtx.currentTime+1.2);
  setTimeout(()=>{try{oscs.forEach(o=>o.stop());lfo.stop();}catch(e){}},1400);
  ambientNodes=null;
}

/* ============== NAV ============== */
function go(v){
  document.querySelectorAll('.view').forEach(e=>e.classList.remove('active'));
  document.getElementById('view-'+v).classList.add('active');
  document.querySelectorAll('.nav-links button[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===v));
  document.querySelector('.nav-links').classList.remove('open');
  window.scrollTo({top:0,behavior:'smooth'});
  if(v==='progress')renderProgress();
  if(v==='chapters')renderChapters();
  observeReveals();
}

/* ============== CHAPTERS ============== */
function chapReadPct(n){
  const c=CHAPTERS[n-1];let r=0;for(let v=1;v<=c.verses;v++)if(S.read.has(n+'.'+v))r++;
  return Math.round(r/c.verses*100);
}
function renderChapters(){
  document.getElementById('chaptersGrid').innerHTML = CHAPTERS.map(c=>{
    const pct=chapReadPct(c.n);
    return `<div class="chap-card glass" onclick="openChapter(${c.n})">
      <div class="num">${c.n}</div>
      <div class="sk dev">${c.sanskrit}</div>
      <h3>${c.english}</h3>
      <div class="en">${c.summary.slice(0,92)}…</div>
      <div>${c.themes.slice(0,3).map(t=>`<span class="tag">${t}</span>`).join('')}</div>
      <div class="meta"><span><b>${c.verses}</b> verses</span><span>Chapter ${c.n} of 18</span>${pct?`<span style="margin-left:auto"><b>${pct}%</b> read</span>`:''}</div>
      <div class="readbar"><i style="width:${pct}%"></i></div>
    </div>`;}).join('');
}

function openChapter(n){
  const c=CHAPTERS.find(x=>x.n===n);S.curChap=n;persist();
  document.getElementById('chapterDetail').innerHTML=`
    <div class="chap-hero">
      <div class="art" style="background-image:url('${chapArt(n)}')"></div>
      <div class="ch-inner">
        <div class="num">Chapter ${c.n} · ${c.verses} verses</div>
        <div class="sk dev">${c.sanskrit}</div>
        <h2>${c.english}</h2>
        <p>${c.summary}</p>
      </div>
    </div>
    <div class="grid g2">
      <div class="panel glass"><h3>✦ Life Relevance</h3><p class="muted">${c.relevance}</p></div>
      <div class="panel glass"><h3>✦ Main Themes</h3><div>${c.themes.map(t=>`<span class="tag">${t}</span>`).join('')}</div></div>
    </div>
    <div class="panel glass"><h3>✦ Key Lessons</h3><ul>${c.lessons.map(l=>`<li>${l}</li>`).join('')}</ul></div>
    <div class="panel glass"><h3>✦ Explore every verse (1–${c.verses})</h3>
      <p class="muted" style="font-size:.9rem">Each number opens authentic Sanskrit, word-by-word meaning and a translation. Gold-bordered verses carry extra hand-written study notes; a blue dot marks verses you've read.</p>
      <div class="verse-nav">${Array.from({length:c.verses},(_,i)=>{const v=i+1;const key=`${n}.${v}`;
        const deep=SHLOKAS[key]?' deep':'';const read=S.read.has(key)?' read':'';
        return `<button class="${deep}${read}" onclick="openShloka(${n},${v})">${v}</button>`;}).join('')}</div>
    </div>`;
  go('chapter');
}

/* ============== VERSE GENERATOR (real data + chapter-derived reflections) ============== */
function parseWords(str){
  if(!str) return [];
  return str.split(';').map(p=>p.trim()).filter(Boolean).map(p=>{
    const i=p.search(/[—–]/);
    if(i<0){const j=p.indexOf('-');return j<0?[p,'']:[p.slice(0,j).trim(),p.slice(j+1).trim()];}
    return [p.slice(0,i).trim(), p.slice(i+1).trim()];
  });
}
const _cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const _lc=s=>s?s.charAt(0).toLowerCase()+s.slice(1):s;
const _pos=(v,t)=>{const a=Math.ceil(t*0.34),b=Math.ceil(t*0.67);return v<=a?'opening':v<=b?'central':'closing';};
function buildShloka(n,v){
  const key=n+'.'+v,g=GITA[key]||{},c=CHAPTERS[n-1]||{themes:['wisdom'],lessons:['act with a calm, clear mind'],english:'the Gita',relevance:'live with a calm, clear mind.',summary:'',verses:1};
  const th=c.themes,ls=c.lessons;
  const t1=th[v%th.length],t2=th[(v+2)%th.length];
  const l1=ls[v%ls.length],l2=ls[(v+1)%ls.length];
  const where=_pos(v,c.verses||1);
  return {
    sanskrit:g.s||('श्लोक '+n+'.'+v),translit:g.t||'',words:parseWords(g.w),translation:g.e||c.relevance,
    explanation:`This line sits in the ${where} part of <b>${c.english}</b> (Chapter ${n}), whose heart is <em>${_lc(t1)}</em>. Read the plain meaning above slowly, a few times. ${_cap(l1)}. Held next to the chapter's larger message — ${_lc(c.relevance)} — the single verse opens up.`,
    context:`Chapter ${n}, "${c.english}", unfolds like this: ${c.summary} This verse, ${where} in the chapter, carries that thread one step further and turns the chapter's big idea into one clear line.`,
    personal:`Inwardly, this points to ${_lc(t1)}. ${_cap(l1)} In your own day that looks like pausing before you react, noticing what is actually in your hands, and acting from a steady centre instead of from fear or craving.`,
    family:`At home the same idea — ${_lc(t2)} — shows up in how you treat the people closest to you. ${_cap(l2)} A household grows calmer when one person quietly lives this instead of waiting for everyone else to change first.`,
    social:`Among others, ${_lc(c.relevance)} Carry this verse into your community and you start judging less by "my side" and more by what is fair, honest and kind.`,
    professional:`At work, treat it as plain advice: ${_lc(l2)}. Give your part full care, keep your composure when results swing up and down, and let the quality of the work — not the applause — be the point.`,
    modern:`Picture an ordinary moment: someone under pressure, facing a hard choice or a setback that feels bigger than them. The teaching here — ${_lc(t1)}, grounded in the spirit of ${_lc(c.english)} — says steady the mind first, do the right thing, and release the rest. That is Chapter ${n} alive in everyday life.`,
    generated:true
  };
}

/* ============== SHLOKA RENDER ============== */
const LIFE=[["personal","Personal Life","🧘"],["family","Family Life","🏠"],["social","Social Life","🤝"],["professional","Professional Life","💼"]];
function sec(n,label,emoji,body){return `<div class="sec glass"><div class="label"><span class="n">${n}</span>${emoji} ${label}</div>${body}</div>`;}

function openShloka(n,v){
  const key=`${n}.${v}`,c=CHAPTERS.find(x=>x.n===n);
  const sh=SHLOKAS[key]||buildShloka(n,v);
  S.read.add(key);persist();
  document.getElementById('shlokaBack').onclick=()=>openChapter(n);
  const bm=S.bookmarks.has(key);
  const credit=sh.generated
    ?'Sanskrit, transliteration & word-by-word from a classical edition · English translation: Swami Sivananda · Life reflections derived from this chapter’s core teaching.'
    :'Hand-written beginner study notes for this verse.';
  const el=document.getElementById('shlokaDetail');
  el.innerHTML=`
    <div class="sh-head">
      <div class="id">${n}.${v} <small>${c.english}</small></div>
      <div class="sh-tools">
        <button class="${bm?'on':''}" id="bmBtn" onclick="toggleBm('${key}')">${bm?'★ Saved':'☆ Save'}</button>
        <button onclick="askGuruAbout('${key}')">🪔 Ask Guru</button>
      </div>
    </div>
    <div class="sanskrit-block"><div class="dev">${sh.sanskrit}</div>
      <div class="audio">
        <button class="btn btn-ghost" onclick="chant(this,\`${(sh.translit||'').replace(/`/g,'')}\`)">▶ Chant</button>
        <button class="btn btn-ghost" onclick="chant(this,\`${(sh.translit||'').replace(/`/g,'')}\`,true)">🐢 Slow</button>
      </div>
    </div>
    ${sh.translit?`<div class="translit glass">${sh.translit}</div>`:''}

    ${sh.words.length?sec(1,'Word by Word','📖',`<div class="words-grid">${sh.words.map(w=>`<div class="word"><b>${w[0]}</b><span>${w[1]}</span></div>`).join('')}</div>`):''}
    ${sec(2,'Translation','🌿',`<p style="font-size:1.12rem;font-family:var(--quote);font-style:italic">${sh.translation}</p>`)}
    ${sec(3,'Deep Explanation','🔮',`<p>${sh.explanation}</p>`)}
    ${sec(4,'Context','📜',`<p>${sh.context}</p>`)}

    <div class="sec glass">
      <div class="label"><span class="n">5</span>🌱 Life Applications</div>
      <div class="life-grid">
        ${LIFE.map(([k,t,e])=>`<div class="life"><div class="lt">${e} ${t}</div><p>${sh[k]}</p></div>`).join('')}
      </div>
    </div>

    <div class="modern-box">
      <div class="lt">🌍 A Modern Example</div>
      <p>${sh.modern}</p>
    </div>

    <div class="sec glass">
      <div class="label"><span class="n">✎</span>Your Notes</div>
      <textarea class="note-area" placeholder="Write your reflection on this verse…" oninput="saveNote('${key}',this.value)">${(S.notes[key]||'').replace(/</g,'&lt;')}</textarea>
    </div>

    <p class="src">${credit}</p>

    <div class="sh-foot">
      <button ${v<=1?'disabled':''} onclick="openShloka(${n},${v-1})">← Verse ${v-1}</button>
      <button ${v>=c.verses?'disabled':''} onclick="openShloka(${n},${v+1})">Verse ${v+1} →</button>
    </div>`;
  go('shloka');
  S._cur={n,v};
}

function toggleBm(key){
  if(S.bookmarks.has(key))S.bookmarks.delete(key);else S.bookmarks.add(key);
  persist();
  const b=document.getElementById('bmBtn');const on=S.bookmarks.has(key);
  if(b){b.textContent=on?'★ Saved':'☆ Save';b.classList.toggle('on',on);}
}
function saveNote(key,val){S.notes[key]=val;persist();}

/* keyboard nav in reader */
addEventListener('keydown',e=>{
  if(!document.getElementById('view-shloka').classList.contains('active')||!S._cur)return;
  if(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT')return;
  const{n,v}=S._cur,c=CHAPTERS[n-1];
  if(e.key==='ArrowLeft'&&v>1)openShloka(n,v-1);
  if(e.key==='ArrowRight'&&v<c.verses)openShloka(n,v+1);
});

/* ============== AUDIO (Web Speech) ============== */
let utter=null;
function chant(btn,text,slow){
  if(!('speechSynthesis'in window)){btn.textContent='Audio not supported';return;}
  speechSynthesis.cancel();
  utter=new SpeechSynthesisUtterance((text||'').replace(/\n/g,', '));
  utter.rate=slow?0.55:0.85;utter.pitch=0.9;
  const old=btn.textContent;btn.textContent='⏸ Playing…';
  utter.onend=()=>btn.textContent=old;
  speechSynthesis.speak(utter);
}

/* ============== SEARCH (full dataset) ============== */
const FILTERS=["Anxiety","Success","Discipline","Karma","Meditation","Leadership","Relationships","Family","Business","Happiness","Detachment","Devotion"];
const SYN={anxiety:["anxiety","worry","worri","stress","scared","fear","panic","nervous","grief","sorrow"],
  success:["success","win","achiev","result","goal","grow","fruit","prosper","victory"],
  discipline:["disciplin","control","habit","practice","steady","focus","restrain","yoga"],
  karma:["karma","action","work","duty","effort","deed"],
  meditation:["meditat","calm","mind","focus","quiet","still","yoga","sit"],
  leadership:["leader","boss","manager","example","team","king","rule","guide"],
  relationships:["relation","family","friend","love","trust","kin"],
  family:["family","parent","child","home","kins","father","mother","son"],
  business:["business","work","job","career","professional","money","wealth"],
  happiness:["happy","happiness","peace","content","joy","calm","bliss"],
  detachment:["detach","let go","letting go","attach","release","renounce","renunci","desire"],
  devotion:["devotion","love","faith","god","kind","worship","surrender","bhakti"]};
function renderFilters(){
  document.getElementById('filterBar').innerHTML=FILTERS.map(f=>
    `<button onclick="setFilter('${f}')" id="f-${f}">${f}</button>`).join('');
}
function setFilter(f){
  S.filter=(S.filter===f)?null:f;
  document.querySelectorAll('#filterBar button').forEach(b=>b.classList.toggle('on',b.id===`f-${S.filter}`));
  runSearch();
}
function runSearch(){
  const q=(document.getElementById('searchInput').value||'').toLowerCase().trim();
  const terms=f=>SYN[f.toLowerCase()]||[f.toLowerCase()];
  const hit=(hay,f)=>!f||terms(f).some(t=>hay.includes(t));
  const r=document.getElementById('searchResults');
  if(!q&&!S.filter){r.innerHTML=`<p class="muted">Type a word, a verse number (e.g. <b>2.47</b>), or pick a life situation above to find relevant teachings across all 700 verses.</p>`;return;}
  const out=[];
  // direct verse number
  const vm=q.match(/^(\d{1,2})[.\s:](\d{1,3})$/);
  if(vm){const n=+vm[1],v=+vm[2];if(CHAPTERS[n-1]&&v>=1&&v<=CHAPTERS[n-1].verses){
    const sh=SHLOKAS[`${n}.${v}`]||buildShloka(n,v);out.push({type:'shloka',n,v,sh,k:`${n}.${v}`});}}
  // chapters
  CHAPTERS.forEach(c=>{
    const hay=(c.sanskrit+' '+c.english+' '+c.summary+' '+c.relevance+' '+c.themes.join(' ')+' '+c.lessons.join(' ')).toLowerCase();
    if(hit(hay,S.filter)&&(!q||hay.includes(q)))out.push({type:'chapter',c});
  });
  // all verses (authored first for richer snippet, then dataset)
  if(q.length>=2||S.filter){
    let count=0;
    for(let n=1;n<=18&&count<60;n++){
      const c=CHAPTERS[n-1];
      for(let v=1;v<=c.verses&&count<60;v++){
        const key=n+'.'+v;if(vm&&+vm[1]===n&&+vm[2]===v)continue;
        const g=GITA[key];const auth=SHLOKAS[key];
        const hay=((auth?(auth.translation+' '+auth.explanation+' '+auth.personal+' '+auth.professional+' '+auth.modern):'')+' '+
          (g?(g.e+' '+g.w):'')).toLowerCase();
        if(!hay.trim())continue;
        if(hit(hay,S.filter)&&(!q||hay.includes(q))){
          const sh=auth||buildShloka(n,v);out.push({type:'shloka',n,v,sh,k:key,deep:!!auth});count++;
        }
      }
    }
  }
  if(!out.length){r.innerHTML=`<div class="empty-note">No matches found. Try a broader word like "mind", "duty", "fear" or "peace".</div>`;return;}
  r.innerHTML=out.slice(0,80).map(o=>o.type==='chapter'
    ? `<div class="result glass" onclick="openChapter(${o.c.n})"><div class="rid">Chapter ${o.c.n} · ${o.c.sanskrit}</div><p>${o.c.english} — ${o.c.relevance}</p></div>`
    : `<div class="result glass" onclick="openShloka(${o.n},${o.v})">
        <div class="rid">Verse ${o.k}${o.deep?'<span class="badge-mini">deep notes</span>':''}</div>
        <div class="dev">${(o.sh.sanskrit||'').split('\n')[0].slice(0,46)}</div>
        <p>${(o.sh.translation||'').slice(0,130)}…</p></div>`
  ).join('');
}

/* ============== DAILY + QUOTE ============== */
function renderDaily(){
  const day=Math.floor(Date.now()/8.64e7);
  // rotate over the whole Gita deterministically by day
  const total=CHAPTERS.reduce((s,c)=>s+c.verses,0);
  let idx=day%total,n=1,v=1;
  for(let i=1;i<=18;i++){if(idx<CHAPTERS[i-1].verses){n=i;v=idx+1;break;}idx-=CHAPTERS[i-1].verses;}
  const sh=SHLOKAS[`${n}.${v}`]||buildShloka(n,v);
  document.getElementById('dailyCard').innerHTML=`
    <div class="tag-rid">Chapter ${n} · Verse ${v}</div>
    <div class="dev">${sh.sanskrit}</div>
    <p class="d-tr">“${sh.translation}”</p>
    <button class="btn btn-gold" style="margin-top:22px" onclick="openShloka(${n},${v})">Study today's verse →</button>`;
}
const QUOTES=[
  ["Set your heart on the work, not its reward.","Chapter 2.47"],
  ["The soul is neither born, nor does it ever die.","Chapter 2.20"],
  ["Lift yourself by your own self; be your own friend.","Chapter 6.5"],
  ["A gift offered without expectation purifies the giver.","Chapter 17.20"],
  ["The steady mind, untroubled in sorrow or joy, is free.","Chapter 2.56"],
  ["Better your own duty done imperfectly than another's done well.","Chapter 18.47"],
  ["Wherever there is excellence, know it as a spark of the divine.","Chapter 10.41"],
  ["He who sees inaction in action, and action in inaction, is wise.","Chapter 4.18"],
  ["The mind is restless — but by practice and detachment it is stilled.","Chapter 6.35"],
];
function genQuote(){const q=QUOTES[Math.floor(Math.random()*QUOTES.length)];
  document.getElementById('quoteBox').innerHTML=`<p>“${q[0]}”</p><p class="gold" style="margin-top:12px;font-family:var(--display);font-size:.8rem;letter-spacing:.1em">${q[1]}</p>`;}

function renderHomeFeatured(){
  const sh=SHLOKAS['2.47'];
  document.getElementById('homeFeatured').innerHTML=`<div class="featured">
    <div class="tag-rid">Featured Teaching · Chapter 2 · Verse 47</div>
    <div class="dev">कर्मण्येवाधिकारस्ते मा फलेषु कदाचन</div>
    <p class="ftr-tr">“You have a right to your actions alone, never to the fruits of your actions.”</p>
    <button class="btn btn-ghost" style="margin-top:24px" onclick="openShloka(2,47)">Study this verse →</button>
  </div>`;
}

/* ============== KNOWLEDGE GRAPH ============== */
function renderGraph(){
  const nodes=[["Karma",250,60,"#FBBF24"],["Duty",100,150,"#7C3AED"],["Discipline",400,150,"#5b7cfa"],
    ["Detachment",80,290,"#FBBF24"],["Success",420,290,"#7C3AED"],["Peace",250,345,"#5b7cfa"],["Meditation",250,205,"#FBBF24"]];
  const links={Karma:[2,47],Duty:[3,8],Discipline:[6,26],Detachment:[2,48],Success:[18,47],Peace:[2,71],Meditation:[6,19]};
  const edges=[[0,1],[0,2],[1,6],[2,6],[2,4],[1,3],[3,5],[4,5],[6,5],[6,3]];
  const W=500,H=390;
  let svg=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">`;
  edges.forEach(([a,b])=>svg+=`<line x1="${nodes[a][1]}" y1="${nodes[a][2]}" x2="${nodes[b][1]}" y2="${nodes[b][2]}" stroke="rgba(251,191,36,.16)" stroke-width="1.5"/>`);
  nodes.forEach((nd)=>{const lk=links[nd[0]];
    svg+=`<g class="nd" onclick="openShloka(${lk[0]},${lk[1]})">
      <circle cx="${nd[1]}" cy="${nd[2]}" r="36" fill="${nd[3]}22" stroke="${nd[3]}" stroke-width="1.6"/>
      <text class="node" x="${nd[1]}" y="${nd[2]+4}" text-anchor="middle">${nd[0]}</text></g>`;});
  svg+=`</svg>`;
  document.getElementById('kg').innerHTML=svg;
}

/* ============== PROGRESS + BADGES ============== */
const BADGES=[
  ["🧭","Chapter Explorer","Open your first chapter",()=>S.curChap!=null],
  ["⚔️","Karma Yogi","Read 3 verses",()=>S.read.size>=3],
  ["🔍","Wisdom Seeker","Bookmark a verse",()=>S.bookmarks.size>=1],
  ["📚","Gita Scholar","Read 10 verses",()=>S.read.size>=10],
  ["✨","Reflective Soul","Write a note",()=>Object.values(S.notes).some(v=>v&&v.trim())],
  ["🪔","Devoted Student","Read 30 verses",()=>S.read.size>=30],
];
function renderProgress(){
  const total=CHAPTERS.reduce((s,c)=>s+c.verses,0);
  const pct=Math.round(S.read.size/total*100);
  document.getElementById('progressRing').innerHTML=`
    <div style="text-align:center"><div class="pnum">${S.read.size}</div><small class="muted">/ ${total} verses</small></div>
    <div class="bar"><i style="width:${Math.max(pct,1)}%"></i></div>
    <div style="text-align:center"><div class="pnum" style="font-size:1.8rem">${S.bookmarks.size}</div><small class="muted">saved</small></div>`;
  document.getElementById('badgeGrid').innerHTML=BADGES.map(([e,t,d,fn])=>{
    const got=fn();return `<div class="badge glass ${got?'unlocked':'locked'}"><span class="em">${e}</span><h4>${t}</h4><small>${got?'Unlocked':d}</small></div>`;}).join('');
  const bm=[...S.bookmarks];
  document.getElementById('bookmarkList').innerHTML = bm.length
    ? bm.map(k=>{const[n,v]=k.split('.');const sh=SHLOKAS[k]||buildShloka(+n,+v);
        return `<div class="result glass" onclick="openShloka(${n},${v})"><div class="rid">Verse ${k}</div><p>${(sh.translation||'').slice(0,110)}…</p></div>`;}).join('')
    : `<p class="muted">No bookmarks yet. Tap ☆ Save on any verse.</p>`;
}
function resetJourney(){
  if(!confirm('Reset all progress, bookmarks and notes? This cannot be undone.'))return;
  S.read=new Set();S.bookmarks=new Set();S.notes={};S.curChap=null;persist();
  renderProgress();renderChapters();
}

/* ============== AI GURU ============== */
function toggleGuru(){const m=document.getElementById('guruModal');m.classList.toggle('open');
  if(m.classList.contains('open')&&!document.getElementById('guruChat').children.length){
    guruSay('a',"Namaste 🙏 I'm your Gita Guru. Ask me about any verse (try <b>2.47</b>), any chapter, or just tell me what you're going through — and I'll explain it in simple, easy words. Pick a voice above and try a question below.");
    renderChips();}}
function setGuruMode(btn,m){S.guruMode=m;document.querySelectorAll('#guruModes button').forEach(b=>b.classList.toggle('on',b===btn));}
function renderChips(){document.getElementById('guruChips').innerHTML=
  ["What is karma yoga?","Explain verse 2.47","How do I deal with anxiety?","What are the gunas?","Summarise Chapter 1"]
  .map(c=>`<button onclick="document.getElementById('guruInput').value='${c}';sendGuru()">${c}</button>`).join('');}
function guruSay(who,text){
  const chat=document.getElementById('guruChat');
  const d=document.createElement('div');d.className='msg '+who;
  d.innerHTML=who==='a'?`<div class="who">Gita Guru</div>${text}`:text;
  chat.appendChild(d);chat.scrollTop=chat.scrollHeight;
}
function askGuruAbout(key){document.getElementById('guruModal').classList.add('open');
  if(!document.getElementById('guruChat').children.length)renderChips();
  document.getElementById('guruInput').value='Explain verse '+key;sendGuru();}
function sendGuru(){
  const inp=document.getElementById('guruInput');const q=inp.value.trim();if(!q)return;
  guruSay('u',q);inp.value='';
  setTimeout(()=>guruSay('a',guruAnswer(q)),320);
}
function guruAnswer(q){
  const ql=q.toLowerCase();
  const tone={teacher:s=>s,
    child:s=>"Think of it like a little story: "+s+" 🌟 Did that make sense?",
    student:s=>s+" 📝 Try this: link it to one real thing in your life this week.",
    professional:s=>s+" At work, the simple takeaway is: focus on doing the work well, and don't stress so much about the result."}[S.guruMode];
  const vm=ql.match(/(\d{1,2})[.\s:]+(\d{1,3})/);
  if(vm){const ch=+vm[1],vn=+vm[2],key=ch+'.'+vn;
    const sh=SHLOKAS[key]||(GITA[key]?buildShloka(ch,vn):null);
    if(sh)return tone(`<b>Verse ${key}:</b> ${sh.translation}<br><br>${sh.explanation}`);
    return tone(`I couldn't find verse ${key}. The Gita runs chapters 1–18 — try a verse number that exists in that chapter.`);}
  if(ql.includes('karma yoga')||ql.includes('karma'))return tone("Karma yoga means: do your work with your whole heart, but don't get stuck worrying about what you'll get from it. Chapter 3 is all about this. The key line is 2.47.");
  if(ql.includes('guna'))return tone("There are three forces inside all of us (Chapter 14): calm goodness (sattva), restless desire (rajas), and dull inertia (tamas). Wisdom is noticing which one is running you right now — and rising above all three.");
  if(ql.includes('anx')||ql.includes('stress')||ql.includes('worry')||ql.includes('fear'))return tone("For worry and stress, the Gita's answer is verse 2.47: put your energy into the part you control (your effort) and let go of the part you don't (the result). Verse 2.20 also helps — the real you can't be broken by any setback.");
  if(ql.includes('summarise chapter 1')||ql.includes('summarize chapter 1')||ql.includes('chapter 1'))return tone(CHAPTERS[0].summary);
  const cm=ql.match(/chapter (\d{1,2})/);
  if(cm&&CHAPTERS[+cm[1]-1])return tone(CHAPTERS[+cm[1]-1].summary);
  if(ql.includes('meditat'))return tone("Chapter 6 is about meditation: sit steady, don't eat or sleep too much or too little, and gently bring your wandering mind back when it drifts. Verse 6.5 reminds us we can be our own best friend or worst enemy.");
  if(ql.includes('detach'))return tone("Letting go in the Gita doesn't mean you stop caring. You care fully and try hard — but you don't let your peace depend on the result. Give your best, then release it.");
  if(ql.includes('hello')||ql.includes('namaste')||ql.startsWith('hi'))return tone("Namaste 🙏 Ask me about a verse (like 2.47), any chapter, or just a feeling you're dealing with.");
  return tone(`Good question. In simple words, the Gita says: do the right thing with a calm heart, and don't stress over the result. Try asking me about a verse (like "2.47"), a chapter, or a feeling like worry, anger, or motivation.`);
}

/* ============== INIT ============== */
renderChapters();renderFilters();renderDaily();genQuote();renderGraph();renderProgress();runSearch();renderHomeFeatured();
observeReveals();countUp();
