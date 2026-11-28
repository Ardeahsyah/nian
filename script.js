{
const $=s=>document.querySelector(s), root=$('#root');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const today=iso(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return iso(d)};
const fmt=s=>s?new Date(s+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'—';
const BIS='بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', BIS_T='In the name of Allah, the Most Gracious, the Most Merciful';
const KEY='iman-draft';
const valid=x=>x&&Array.isArray(x.journeys)&&x.journeys.every(j=>j&&typeof j.skill==='string'&&Array.isArray(j.cycles)&&j.cycles.length);
let S={savedAt:0,current:null,journeys:[]}, stored=true;
try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(valid(d))S=d}catch(e){stored=false}
let view=S.journeys.length?'journey':'intro', confirmDel=false, bk=false, dl=null, fmsg='';
const cur=()=>S.journeys.find(j=>j.id===S.current)||S.journeys[0];
const cyc=j=>j.cycles[j.cycles.length-1];
const niyyah=(skill,why)=>`I want to improve my ${skill||'…'} ${why||'…'}`.trim();
const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let editIdx=null, animNext=true, prevK=null, prevKey='', io=null, tt=0, shown='';
function toast(m){let el=$('#toast');if(!el){el=document.createElement('div');el.id='toast';el.className='toast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=m;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('show'),2800)}
function confetti(){if(reduced)return;const cv=document.createElement('canvas');cv.id='fx';document.body.appendChild(cv);const R=window.devicePixelRatio||1,W=cv.width=innerWidth*R,H=cv.height=innerHeight*R,x=cv.getContext('2d'),C=['#ecd58a','#c9a227','#0d5c4a','#3fd1a6','#ffffff'];
 const P=Array.from({length:150},()=>({x:W/2+(Math.random()-.5)*W*.2,y:H*.6,vx:(Math.random()-.5)*W*.018,vy:-(Math.random()*.014+.008)*H,r:(Math.random()*6+5)*R,c:C[Math.random()*C.length|0],a:Math.random()*6,s:(Math.random()-.5)*.3}));
 const t0=performance.now();const f=t=>{const e=t-t0;x.clearRect(0,0,W,H);P.forEach(p=>{p.vy+=H*.0005;p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.a+=p.s;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.globalAlpha=Math.max(0,1-e/2800);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()});if(e<2800)requestAnimationFrame(f);else cv.remove()};requestAnimationFrame(f)}
function countUp(){root.querySelectorAll('.count').forEach(el=>{const to=+el.dataset.to;if(!to)return;const t0=performance.now();el.textContent='0';const f=t=>{const p=Math.min(1,(t-t0)/1000);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
function reveal(a){if(io)io.disconnect();const els=[...root.querySelectorAll('.rv')];const all=()=>els.forEach(e=>e.classList.add('in'));
 if(!a||reduced||!('IntersectionObserver' in window)){all();return}
 io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1,rootMargin:'0px 0px -30px 0px'});els.forEach(e=>io.observe(e));setTimeout(all,6000);countUp()}
const dd=(a,b)=>{const v=Math.round((new Date(b+'T00:00')-new Date(a+'T00:00'))/864e5);return Number.isFinite(v)?v:0};
function orbit(){const cx=150,cy=150,r=110,L=[['N','Niat'],['I','Ikhtiar'],['A','Analyse'],['N','Next']];
 let s=`<defs><filter id="gl" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgb(255 255 255/.25)" stroke-width="2" stroke-dasharray="3 9"/><g class="orbit"><circle cx="${cx}" cy="${cy-r}" r="9" fill="#ecd58a" filter="url(#gl)"/></g>`;
 const LP=[[cx,cy-r+62,'middle'],[cx+r-50,cy+5,'end'],[cx,cy+r-50,'middle'],[cx-r+50,cy+5,'start']];
 L.forEach(([l,w],i)=>{const t=(i*90-90)*Math.PI/180,x=cx+r*Math.cos(t),y=cy+r*Math.sin(t);
  s+=`<circle cx="${x}" cy="${y}" r="32" class="on-node" style="animation-delay:${i*2}s" fill="rgb(255 255 255/.1)" stroke="rgb(255 255 255/.55)" stroke-width="1.5"/><text x="${x}" y="${y+9}" text-anchor="middle" font-size="26" font-weight="800" class="on-txt" style="animation-delay:${i*2}s" fill="#fff">${l}</text><text x="${LP[i][0]}" y="${LP[i][1]}" text-anchor="${LP[i][2]}" font-size="16" font-weight="700" fill="rgb(255 255 255/.85)">${w}</text>`});
 return `<svg viewBox="0 0 300 300" role="img" aria-label="The NIAN loop: Niat, Ikhtiar, Analyse, Next, then repeat">${s}</svg>`}

function draft(){S.savedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S));stored=true}catch(e){stored=false}status()}
function status(){const el=$('#st');if(el)el.textContent=S.journeys.length?(stored?'Saved on this device':'Not saved: this browser blocks storage. Use Backup.'):''}

function stepNow(c){if(!c.intention)return 0;if(!c.make)return 1;if(c.achieved===null)return 2;if(!c.next)return 3;return 4}
function wheel(c,n,from){const L=['N','I','A','N'],k=stepNow(c),cx=150,cy=150,r=104;
 let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)" stroke-width="10"/>`;
 s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--em)" stroke-width="10" stroke-linecap="round" class="arc" style="stroke-dasharray:${2*Math.PI*r*Math.min(from,4)/4} 999" transform="rotate(-90 ${cx} ${cy})"/>`;
 [-45,45,135,225].forEach(a=>{const t=a*Math.PI/180,x=cx+r*Math.cos(t),y=cy+r*Math.sin(t);s+=`<path d="M-7,-6 L5,0 L-7,6Z" fill="var(--mut)" transform="translate(${x} ${y}) rotate(${a+90})"/>`});
 L.forEach((l,i)=>{const t=(i*90-90)*Math.PI/180,x=cx+r*Math.cos(t),y=cy+r*Math.sin(t),st=i<k?'d':i===k?'a':'p';
  s+=`<g class="${st==='a'?'node-act':''}"><circle class="nd" cx="${x}" cy="${y}" r="30" fill="${st==='d'?'var(--em)':st==='a'?'var(--gold)':'var(--card)'}" stroke="${st==='p'?'var(--line)':'none'}" stroke-width="2"/><text x="${x}" y="${y+9}" text-anchor="middle" font-size="26" font-weight="800" fill="${st==='d'?'#fff':st==='a'?'#1b1505':'var(--mut)'}">${l}</text></g>`});
 s+=`<text x="${cx}" y="${cy-4}" text-anchor="middle" font-size="22" font-weight="800" fill="var(--ink)">Cycle ${n}</text><text x="${cx}" y="${cy+22}" text-anchor="middle" font-size="16" fill="var(--mut)">${k>=4?'Ready to complete':'Next becomes Niat'}</text>`;
 return `<svg class="wheel" viewBox="0 0 300 300" role="img" aria-label="NIAN cycle progress">${s}</svg>`}

const PAT=`<svg class="pat" aria-hidden="true"><defs><pattern id="st8" width="64" height="64" patternUnits="userSpaceOnUse"><g fill="none" stroke="#ecd58a" stroke-width="1.4"><rect x="16" y="16" width="32" height="32"/><rect x="16" y="16" width="32" height="32" transform="rotate(45 32 32)"/><circle cx="32" cy="32" r="6"/><path d="M0 0L16 16M64 0L48 16M0 64L16 48M64 64L48 48"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#st8)"/></svg>`;

function top(){return `<div class="bar"><span class="brand"><svg class="logo" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="11" fill="none" stroke="var(--em)" stroke-width="2.5" opacity=".9"/><g class="lgd"><circle cx="15" cy="4" r="3.6" fill="var(--gold)"/></g></svg><span><b>N.I.A.N</b> Skill Journey</span></span><button class="chip ${view==='intro'?'on':''}" id="nav-intro">Introduction</button><button class="chip ${view==='guide'?'on':''}" id="nav-guide">Guideline</button>${S.journeys.length?`<label class="pick"><span>My skills (${S.journeys.length})</span><select id="pick" aria-label="Choose a skill">${view!=='journey'?'<option value="" selected disabled>Choose a skill</option>':''}${S.journeys.map(j=>`<option value="${esc(j.id)}" ${view==='journey'&&j.id===cur().id?'selected':''}>${esc(j.skill)}</option>`).join('')}</select></label>`:''}<button class="chip add ${view==='new'?'on':''}" id="newb">+ New skill</button><span class="st" id="st"></span></div>`}

function intro(){const S4=[['N','Niat','Set one clear intention for this round. What exactly do you want to improve?'],['I','Ikhtiar','Make a real effort with full attention. List the concrete actions you will take.'],['A','Analyse','Check honestly: did you achieve your intention? Record the dates and reflect.'],['N','Next','If achieved, choose the next level. If not yet, choose what to fix.']];
 const H=[['إِذَا مَاتَ الإِنْسَانُ انْقَطَعَ عَنْهُ عَمَلُهُ إِلَّا مِنْ ثَلَاثَةٍ: إِلَّا مِنْ صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ','“When a person dies, their deeds come to an end except for three: ongoing charity, beneficial knowledge, or a righteous child who prays for them.”','Sahih Muslim 1631'],
  ['مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ','“Whoever guides someone to goodness will have a reward like the one who does it.”','Sahih Muslim 1893'],
  ['أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ','“The most beloved deeds to Allah are those done consistently, even if they are small.”','Sahih al-Bukhari 6464, Sahih Muslim 783']];
 return `<section class="band hero"><div class="orb o1"></div><div class="orb o2"></div>${PAT}<div class="in split"><div><h1>Master any skill with <span class="shine">N.I.A.N</span></h1><p class="lead">To master a skill, you need to repeat it many times. But repetition alone is not enough: without checking your progress, you can repeat the same mistake a hundred times. N.I.A.N gives every repetition a purpose and a lesson.</p><p class="lead" style="font-size:17px;opacity:.8">It works for any skill: worship such as solat and Quran, or everyday skills such as problem solving, public speaking, writing or a sport.</p><div class="done hero-cta"><button class="pri big" data-go="new">Start a new skill</button><button class="ghost big" data-go="guide">How it works</button></div></div><div class="orbitbox">${orbit()}</div></div></section>
<section class="band"><div class="wrap"><h2>Four steps, one loop</h2><div class="steps4">${S4.map((s,i)=>`<div class="s4 rv" style="--d:${i*90}ms"><div class="badge">${s[0]}</div><h3>${s[1]}</h3><p class="hint" style="margin-top:6px">${s[2]}</p></div>`).join('')}</div><p class="loop">Then repeat: your Next becomes your new Niat (N → N). The name begins and ends with N, just like the loop.</p></div></section>
<section class="band sum"><div class="wrap prose"><h2>Why “NIAN”?</h2><p><b>Niat</b> (intention) and <b>Ikhtiar</b> (sincere effort) are two words with deep meaning: set a sincere intention, make every effort you can, then put your trust in Allah for the result (tawakkal). The Prophet ﷺ said:</p><p class="hadith" lang="ar" dir="rtl">إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ</p><p><b>“Actions are judged by intentions.”</b> <span class="hint">(Sahih al-Bukhari 1, Sahih Muslim 1907)</span></p><p>That is why your journey starts by asking <b>why</b> you want to master a skill. Your answer becomes your intention, shown at the top of your journey.</p></div></section>
<section class="band"><div class="wrap"><div class="prose"><h2>A note from the author</h2><p class="note">I built N.I.A.N to help anyone who wants to improve a skill, in worship or in daily life. It is free for everyone. If it brings you benefit (manfaat), I hope it becomes a continuing good deed (amal jariah) for me, and a reason for reward in Jannah, by the will of Allah. I would be grateful if you remember me in your doa.</p><p>These hadith are the reason behind this work:</p></div>
<div class="hcards">${H.map((h,i)=>`<div class="hcard rv" style="--d:${i*100}ms"><p class="ar" lang="ar" dir="rtl">${h[0]}</p><p>${h[1]}</p><p class="src">${h[2]}</p></div>`).join('')}</div>
<div class="done"><button class="pri" data-go="new">Start a new skill</button><button data-go="guide">Read the guideline</button></div>${S.journeys.length?'':fileBox()}</div></section>`}

function guide(){const G=[['Choose one skill','Press “+ New skill”. Focus on one skill at a time; you can add more later and switch between them from “My skills”.'],['Reflect on why','Answer honestly. Your answer becomes your intention, e.g. “I want to improve my Solat to bring me closer to Allah” or “I want to improve my Problem solving to make better decisions at work.”'],['Set one Niat','Make it small and specific, something you can achieve in about 30 days. “Know the meaning of Doa Iftitah” works better than “Improve my solat”.'],['Ikhtiar','List your actions, one per line: what you will do and how you will practise it every day.'],['Analyse','On your target date, ask: did I achieve my intention? Choose “Yes, achieved” or “Not yet”, and add a short reflection.'],['Next','If achieved, choose the next level. If not yet, choose what to fix. Then press “Complete cycle”: your Next becomes your new Niat.'],['Review your summary','The table at the bottom of each skill shows every cycle with its dates and status. Use “Copy summary” to share it.']];
 const T=[['Keep it small','One focus per cycle. Small wins build momentum.'],['“Not yet” is not failure','It tells you what to fix in the next cycle.'],['Be consistent','A little every day beats a lot once a week.'],['Keep a safe copy','Progress is saved in this browser only. Use “Save to file” and keep the file in Google Drive, then “Open saved file” on any device.']];
 const EX=[{skill:'Solat',why:'to bring me closer to Allah',first:['Know the meaning of Doa Iftitah','1) Download the translation of Doa Iftitah\n2) Memorise it\n3) During solat, my heart understands the meaning while my mouth recites','Started 28 Nov 2026, target 28 Dec 2026. Achieved?','Know the meaning of Surah Al-Fatihah'],rows:['Know the meaning of Doa Iftitah','Know the meaning of Surah Al-Fatihah','Know the meaning of Tashahhud']},
  {skill:'Problem solving',why:'to solve problems at work in a structured way',first:['Write a clear Project Charter','1) Learn the parts of a charter: problem statement, goal, scope, team, timeline\n2) Write a charter for one real problem at work\n3) Review it with my supervisor','Started 28 Nov 2026, target 28 Dec 2026. Is my charter clear and approved?','Learn Root Cause Analysis'],rows:['Project Charter: define the problem, goal and scope','Root Cause Analysis: find the real cause (5 Whys, fishbone)','Poka-yoke: mistake-proof the process so the problem cannot repeat']},
  {skill:'English vocabulary',why:'to communicate confidently in meetings and emails at work',first:['Learn 10 corporate words (set 1)','1) Pick 10 words, e.g. stakeholder, deliverable, alignment, leverage, bandwidth\n2) Write the meaning and one example sentence for each\n3) Use at least 2 of them in emails or meetings every week','Started 28 Nov 2026, target 28 Dec 2026. Can I use all 10 correctly without looking?','Learn 10 more corporate words (set 2)'],rows:['10 corporate words (set 1)','10 corporate words (set 2)','10 corporate words (set 3)']}];
 const D=[['28 Nov 2026','28 Dec 2026'],['28 Dec 2026','28 Jan 2027'],['28 Jan 2027','28 Feb 2027']];
 return `<section class="band"><div class="wrap prose"><h1>Guideline</h1><p class="hint" style="font-size:17px;margin-top:10px">How to use N.I.A.N, step by step.</p><ol class="gl">${G.map((g,i)=>`<li class="rv" style="--d:${i*60}ms"><div><h3>${g[0]}</h3><p class="hint" style="margin:4px 0 0;font-size:16px">${g[1]}</p></div></li>`).join('')}</ol></div></section>
<section class="band sum"><div class="wrap"><h2>Tips</h2><div class="tips">${T.map((t,i)=>`<div class="tip rv" style="--d:${i*80}ms"><h3>${t[0]}</h3><p class="hint" style="margin:6px 0 0">${t[1]}</p></div>`).join('')}</div></div></section>
<section class="band"><div class="wrap"><h2>Examples</h2><p class="hint" style="font-size:16px">One for worship and two for everyday skills. Each Next becomes the following Niat.</p><div class="exs">${EX.map((e,i)=>`<div class="ex rv" style="--d:${i*100}ms"><h3>${e.skill}</h3><dl class="meta"><dt>Reason</dt><dd>${e.why}</dd></dl><p class="cyc">Start · Cycle 1</p><dl class="imn"><dt>N</dt><dd>${e.first[0]}</dd><dt>I</dt><dd>${e.first[1]}</dd><dt>A</dt><dd>${e.first[2]}</dd><dt>N</dt><dd>${e.first[3]}</dd></dl><table class="stack"><thead><tr><th>Step</th><th>Niat</th><th>Start</th><th>Target end</th></tr></thead><tbody>${e.rows.map((r,i)=>`<tr><td>Skill ${i+1}</td><td>${r}</td><td class="d">${D[i][0]}</td><td class="d">${D[i][1]}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div><div class="done"><button class="pri" data-go="new">Start a new skill</button></div></div></section>`}

function setup(){return `<section class="band setup"><div class="wrap"><h1>Which skill do you want to master?</h1><p class="hint">Mastery comes from repetition with purpose. Start with your intention.</p>
<label for="f-skill">What skill do you want to improve?</label><input id="f-skill" placeholder="e.g. Solat, Problem solving, Public speaking">
<label for="f-why">Why?</label><p class="hint">Reflect on the real intention behind it.</p><textarea id="f-why" placeholder="e.g. to bring me closer to Allah"></textarea>
<div class="prev"><div class="bis" lang="ar" dir="rtl">${BIS}</div><div id="pv">${esc(niyyah())}</div></div>
<div class="done"><button class="pri" id="begin" disabled>Begin my journey</button>${S.journeys.length?'<button id="cancel">Cancel</button>':''}</div></div></section>`}

function journey(j){const c=cyc(j),n=j.cycles.length,lbl=n===1?'Start':'Repeat '+(n-1);
 const won=j.cycles.filter(p=>p.status==='done').length,tot=Math.max(1,dd(c.start||today,c.target||today)),day=Math.min(tot,Math.max(0,dd(c.start||today,today)+1)),pct=Math.round(day/tot*100);
 const nx=c.achieved===true?['What is next?','You achieved it. Choose the next level.']:c.achieved===false?['What will you fix?','Not yet. Decide what to change for the next round.']:['What is next?','If achieved: the next level. If not: what to fix.'];
 const past=j.cycles.slice(0,-1).map((p,i)=>({p,i})).reverse().map(({p,i})=>{const t=`${i===0?'Start':'Repeat '+i} · ${esc(p.intention)} · ${p.status==='done'?'Completed':'Repeated'}`;
  if(editIdx===i)return `<details open class="editing"><summary>Editing: ${t}</summary><div class="pe">
<label>Niat<input id="pe-intention" value="${esc(p.intention)}"></label>
<label>Ikhtiar<textarea id="pe-make">${esc(p.make)}</textarea></label>
<div class="row"><label>Start date<input type="date" id="pe-start" value="${esc(p.start)}"></label><label>Target date<input type="date" id="pe-target" value="${esc(p.target)}"></label><label>End date<input type="date" id="pe-end" value="${esc(p.end)}"></label></div>
<span class="lab">Did you achieve it?</span><div class="yn"><button data-pach="yes" class="${p.achieved?'on':''}">Yes, achieved</button><button data-pach="no" class="${p.achieved?'':'on'}">Not yet</button></div>
<label>Reflection<textarea id="pe-analysis">${esc(p.analysis)}</textarea></label>
<label>Next<input id="pe-next" value="${esc(p.next)}"></label>
<div class="done" style="margin-top:6px"><button class="pri" id="pe-save">Save changes</button><button id="pe-cancel">Cancel</button></div></div></details>`;
  return `<details><summary>${t}</summary><dl><dt>Niat</dt><dd>${esc(p.intention)}</dd><dt>Ikhtiar</dt><dd>${esc(p.make)}</dd><dt>Analyse</dt><dd>${fmt(p.start)} → ${fmt(p.end)} · ${p.achieved?'Achieved':'Not yet achieved'}${p.analysis?'\n'+esc(p.analysis):''}</dd><dt>Next</dt><dd>${esc(p.next)}</dd></dl><div class="done" style="margin-top:12px"><button data-edit="${i}">Edit this cycle</button></div></details>`}).join('');
 const rows=j.cycles.map((p,i)=>{const s=p.status==='done'?'<span class="pill p-done">Completed</span>':p.status==='retry'?'<span class="pill p-re">Repeated</span>':'<span class="pill p-act">In progress</span>';
  return `<tr><td>Skill ${i+1}</td><td>${esc(p.intention||'(not set yet)')}</td><td class="d">${fmt(p.start)}</td><td class="d">${p.status==='active'?'Target '+fmt(p.target):fmt(p.end)}</td><td>${s}</td></tr>`}).join('');
 return `<section class="band hero">${PAT}<div class="in"><div class="bis" lang="ar" dir="rtl">${BIS}</div><p class="tr">${BIS_T}</p><p class="niy">“${esc(niyyah(j.skill,j.why))}.”</p><p class="when">Your master skill journey started on ${fmt(j.created)}</p><div class="stats"><div class="stat"><b class="count" data-to="${n}">${n}</b><span>Current cycle</span></div><div class="stat"><b class="count" data-to="${won}">${won}</b><span>Cycles achieved</span></div><div class="stat"><b class="count" data-to="${day}">${day}</b><span>Day of ${tot}</span></div></div><div class="prog" role="progressbar" aria-label="Days into this cycle" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="--w:${pct}%"></i></div><p class="prog-l">${day>=tot?'Target date reached. Time to Analyse.':`${tot-day} days left to reach your target`}</p></div></section>
<section class="band"><div class="wrap grid"><div>
<p class="cyc">${lbl} · Cycle ${n}</p><h2>Niat · Ikhtiar · Analyse · Next</h2>
<div class="step"><div class="badge">N</div><div><h3>Niat</h3><p class="hint">Your intention: one clear focus for this round.</p><input data-k="intention" value="${esc(c.intention)}" placeholder="e.g. Know the meaning of Doa Iftitah"></div></div>
<div class="step"><div class="badge">I</div><div><h3>Ikhtiar</h3><p class="hint">Your effort: the actions you will take, one per line.</p><textarea data-k="make" placeholder="1) …&#10;2) …&#10;3) …">${esc(c.make)}</textarea></div></div>
<div class="step"><div class="badge">A</div><div><h3>Analyse</h3><p class="hint">Did you achieve your intention?</p>
<div class="row"><label>Start date<input type="date" data-k="start" value="${esc(c.start)}"></label><label>Target date<input type="date" data-k="target" value="${esc(c.target)}"></label>${c.achieved!==null?`<label>${c.achieved?'Achieved on':'Reviewed on'}<input type="date" data-k="end" value="${esc(c.end||today)}"></label>`:''}</div>
<div class="yn"><button data-ach="yes" class="${c.achieved===true?'on':''}">Yes, achieved</button><button data-ach="no" class="${c.achieved===false?'on':''}">Not yet</button></div>
<span class="lab">Reflection (optional)</span><textarea data-k="analysis" placeholder="What went well? What was hard?">${esc(c.analysis)}</textarea></div></div>
<div class="step"><div class="badge">N</div><div><h3>${nx[0]}</h3><p class="hint">${nx[1]}</p><input data-k="next" value="${esc(c.next)}" placeholder="Your next focus"></div></div>
<div class="done"><button class="pri" id="complete">Complete cycle: Next becomes my new Niat</button></div>
${past?`<h3 style="margin-top:32px">Previous cycles</h3>${past}`:''}
</div><aside class="side" id="side"></aside></div></section>
<section class="band sum"><div class="wrap"><h2>Journey summary</h2><dl class="meta"><dt>Skill</dt><dd>${esc(j.skill)}</dd><dt>Reason</dt><dd>${esc(j.why)}</dd></dl>
<table class="stack"><thead><tr><th>Step</th><th>Focus</th><th>Start</th><th>End</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
<div class="done"><button id="copy">Copy summary</button><span class="st" id="cpst"></span><span style="flex:1"></span>${confirmDel?'<span>Delete this skill and all its cycles?</span><button class="danger" id="delyes">Yes, delete</button><button id="delno">Keep it</button>':'<button class="danger" id="del">Delete this skill</button>'}</div>
${fileBox()}</div></section>`}

function fileBox(){const days=S.lastFile?Math.round((new Date(today)-new Date(S.lastFile))/864e5):null;
 const warn=S.journeys.length&&(days===null||days>=30);
 return `<div class="fbox ${warn?'warn':''}"><div><h3>${S.journeys.length?'Keep a safe copy':'Have a saved file?'}</h3><p class="hint" style="margin:4px 0 0">${S.journeys.length?(days===null?'Your progress is saved in this browser only. Save it to a file and keep it in Google Drive, email or WhatsApp, so you can open it on any device. The Excel file can be opened here too.':`Last saved to file: ${fmt(S.lastFile)}${days>=30?'. It has been a while, save a fresh copy.':'.'}`):'Open your NIAN progress file to continue where you left off.'}</p></div>
<div class="done" style="margin-top:0">${dl&&S.journeys.length?'<button class="pri" id="svf">Save to file</button><button id="xlf">Download Excel</button>':''}<button id="opf">Open saved file</button><input type="file" id="fin" accept=".json,.xlsx,application/json" hidden></div>
${S.journeys.length?'<p class="hint" style="margin:0">Opening a file replaces the progress on this device with the progress in the file.</p>':''}<p class="st" id="fst" role="status">${esc(fmsg)}</p>
${S.journeys.length&&!dl?`<details><summary>Can't download here? Use a backup code</summary><textarea id="bkout" readonly style="margin-top:10px">${esc(JSON.stringify(S))}</textarea><textarea id="bkin" placeholder="Paste a backup code here to restore" style="margin-top:10px"></textarea><div class="done" style="margin-top:10px"><button id="bkrestore">Restore from code</button></div></details>`:''}</div>`}
const XURL='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';let xp=null;
const loadX=()=>xp||(xp=new Promise((res,rej)=>{if(window.XLSX)return res(window.XLSX);const s=document.createElement('script');s.src=XURL;s.onload=()=>window.XLSX?res(window.XLSX):rej();s.onerror=()=>{xp=null;rej()};document.head.appendChild(s)}));
const stx=p=>p.status==='done'?'Completed':p.status==='retry'?'Repeated':'In progress';
function buildXlsx(X){const wb=X.utils.book_new();
 const ov=[['Skill','Reason','Started','Cycles','Completed','Current Niat','Current status']].concat(S.journeys.map(j=>{const c=cyc(j);return[j.skill,j.why,fmt(j.created),j.cycles.length,j.cycles.filter(p=>p.status==='done').length,c.intention,stx(c)]}));
 const all=[['Skill','Reason','Cycle','Niat','Ikhtiar','Achieved?','Reflection','Next','Start','Target','End','Status']];
 S.journeys.forEach(j=>j.cycles.forEach((p,i)=>all.push([j.skill,j.why,i+1,p.intention,p.make,p.achieved===null?'':p.achieved?'Yes':'Not yet',p.analysis,p.next,fmt(p.start),fmt(p.target),p.end?fmt(p.end):'',stx(p)])));
 const w1=X.utils.aoa_to_sheet(ov);w1['!cols']=[18,32,14,8,11,40,14].map(w=>({wch:w}));
 const w2=X.utils.aoa_to_sheet(all);w2['!cols']=[18,30,7,38,50,11,34,38,13,13,13,12].map(w=>({wch:w}));
 const js=JSON.stringify(S),ch=[['NIAN data, used to restore progress. Please do not edit.']];for(let i=0;i<js.length;i+=30000)ch.push([js.slice(i,i+30000)]);
 X.utils.book_append_sheet(wb,w1,'Overview');X.utils.book_append_sheet(wb,w2,'All cycles');X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(ch),'_nian_data');
 wb.Workbook={Sheets:[{Hidden:0},{Hidden:0},{Hidden:1}]};
 return X.write(wb,{bookType:'xlsx',type:'array'})}
function loadData(x){if(!valid(x))return false;S=x;S.current=(S.journeys.find(j=>j.id===S.current)||S.journeys[0]).id;draft();return true}
function bindFile(){
 const sv=$('#svf');if(sv)sv.onclick=async()=>{try{S.lastFile=today;await dl.save({filename:`NIAN-progress-${today}.json`,data:JSON.stringify(S,null,1)});fmsg='Saved. Keep this file somewhere safe, like Google Drive.';draft()}catch(e){fmsg='The file was not saved. Please try again.'}render()};
 const xl=$('#xlf');if(xl)xl.onclick=async()=>{fmsg='Preparing Excel file…';$('#fst').textContent=fmsg;try{const X=await loadX();const buf=buildXlsx(X);S.lastFile=today;await dl.save({filename:`NIAN-progress-${today}.xlsx`,data:buf});fmsg='Excel file saved. You can also open it here later to restore your progress.';draft()}catch(e){fmsg=e&&e.code==='declined'?'Download cancelled.':'The Excel file could not be created. Please try again.'}render()};
 const op=$('#opf'),fi=$('#fin');if(op&&fi){op.onclick=()=>fi.click();fi.onchange=async()=>{const f=fi.files&&fi.files[0];if(!f)return;try{let x;if(/\.xlsx$/i.test(f.name)){const X=await loadX();const wb=X.read(await f.arrayBuffer(),{type:'array'});const ws=wb.Sheets['_nian_data'];if(!ws)throw 0;x=JSON.parse(X.utils.sheet_to_json(ws,{header:1}).slice(1).map(r=>r[0]||'').join(''))}else x=JSON.parse(await f.text());const ok=loadData(x);fmsg=ok?'Progress restored from '+f.name:'That file is not a NIAN progress file.';if(ok){go('journey');return}}catch(e){fmsg='That file could not be read.'}render()}}
 const br=$('#bkrestore');if(br)br.onclick=()=>{try{if(!loadData(JSON.parse($('#bkin').value)))throw 0;fmsg='Progress restored.';go('journey')}catch(e){fmsg='That code is not a valid backup.';render()}};
}
function side(){const j=cur(),c=cyc(j),k=stepNow(c),key=j.id+':'+j.cycles.length,from=prevKey===key&&prevK!==null?prevK:0;const el=$('#side');
 if(el){el.innerHTML=wheel(c,j.cycles.length,from)+'<ul class="legend"><li><b>N</b>Niat: your intention</li><li><b>I</b>Ikhtiar: your effort, with full attention</li><li><b>A</b>Analyse: did you achieve it?</li><li><b>N</b>Next: becomes your next Niat</li></ul>';
  const arc=el.querySelector('.arc');if(arc&&from!==k)requestAnimationFrame(()=>requestAnimationFrame(()=>{arc.style.strokeDasharray=`${2*Math.PI*104*Math.min(k,4)/4} 999`}))}
 prevK=k;prevKey=key;root.querySelectorAll('.step').forEach((s,i)=>{s.classList.toggle('ok',i<k);s.classList.toggle('now',i===k)});
 const b=$('#complete');if(b)b.disabled=k<4}

function render(){root.classList.toggle('anim',animNext&&!reduced);root.innerHTML=top()+(view==='intro'?intro():view==='guide'?guide():view==='new'?setup():journey(cur()));if(view==='journey')side();status();bind();reveal(animNext);animNext=false;if(fmsg&&fmsg!==shown){shown=fmsg;if(!/^Preparing/.test(fmsg))toast(fmsg)}}
const go=v=>{view=v;editIdx=null;animNext=true;render();window.scrollTo({top:0,behavior:'instant'});fmsg='';shown=''};

function bind(){
 const pk=$('#pick');if(pk)pk.onchange=()=>{S.current=pk.value;confirmDel=false;bk=false;draft();go('journey')};
 $('#newb').onclick=()=>go('new');
 $('#nav-intro').onclick=()=>go('intro');
 $('#nav-guide').onclick=()=>go('guide');
 bindFile();
 root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 if(view==='intro'||view==='guide')return;
 if(view==='new'){const sk=$('#f-skill'),wy=$('#f-why'),bg=$('#begin');
  const up=()=>{$('#pv').textContent=niyyah(sk.value.trim(),wy.value.trim());bg.disabled=!sk.value.trim()||!wy.value.trim()};
  sk.oninput=up;wy.oninput=up;const cn=$('#cancel');if(cn)cn.onclick=()=>go('journey');
  bg.onclick=()=>{toast('Bismillah. Your journey begins.');const id='j'+Date.now().toString(36);S.journeys.push({id,skill:sk.value.trim(),why:wy.value.trim(),created:today,cycles:[{intention:'',make:'',start:today,target:addDays(today,30),end:'',achieved:null,analysis:'',next:'',status:'active'}]});S.current=id;draft();go('journey')};
  sk.focus();return}
 const j=cur(),c=cyc(j);
 root.querySelectorAll('[data-k]').forEach(el=>el.oninput=()=>{c[el.dataset.k]=el.value;draft();side()});
 root.querySelectorAll('[data-ach]').forEach(b=>b.onclick=()=>{c.achieved=b.dataset.ach==='yes';if(!c.end)c.end=today;draft();render()});
 root.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{editIdx=+b.dataset.edit;render();const f=$('#pe-intention');if(f)f.focus()});
 let pach=null;root.querySelectorAll('[data-pach]').forEach(b=>b.onclick=()=>{pach=b.dataset.pach==='yes';root.querySelectorAll('[data-pach]').forEach(x=>x.classList.toggle('on',x===b))});
 const pc=$('#pe-cancel');if(pc)pc.onclick=()=>{editIdx=null;render()};
 const ps=$('#pe-save');if(ps)ps.onclick=()=>{const p=j.cycles[editIdx];if(!p)return;['intention','make','start','target','end','analysis','next'].forEach(k=>{p[k]=$('#pe-'+k).value});if(pach!==null)p.achieved=pach;p.achieved=!!p.achieved;p.status=p.achieved?'done':'retry';editIdx=null;draft();render();toast('Cycle updated')};
 $('#complete').onclick=()=>{if(stepNow(c)<4)return;c.end=c.end||today;c.status=c.achieved?'done':'retry';
  j.cycles.push({intention:c.next,make:c.achieved?'':c.make,start:today,target:addDays(today,30),end:'',achieved:null,analysis:'',next:'',status:'active'});draft();const won=c.achieved;go('journey');if(won){confetti();toast('Alhamdulillah! Cycle achieved. Your Next is now your new Niat.')}else toast('Keep going. A new cycle has started.')};
 $('#copy').onclick=async()=>{const t=`Skill: ${j.skill}\nReason: ${j.why}\n`+j.cycles.map((p,i)=>`Skill ${i+1}: ${p.intention} - Start: ${fmt(p.start)}, ${p.status==='active'?'Target End '+fmt(p.target):'End '+fmt(p.end)} - Status: ${p.status==='done'?'Completed':p.status==='retry'?'Repeated':'In Progress'}`).join('\n');
  try{await navigator.clipboard.writeText(t);toast('Summary copied')}catch(e){toast('Copy is not allowed here')}};
 const d=$('#del');if(d)d.onclick=()=>{confirmDel=true;render()};
 const dn=$('#delno');if(dn)dn.onclick=()=>{confirmDel=false;render()};
 const dy=$('#delyes');if(dy)dy.onclick=()=>{S.journeys=S.journeys.filter(x=>x.id!==j.id);S.current=S.journeys[0]?.id||null;confirmDel=false;draft();go(S.journeys.length?'journey':'intro');toast('Skill deleted')};
}
// Outside Claude (your own hosting), use a normal browser download instead.
if(!(window.claude&&claude.use)){dl={save:({filename,data})=>{const u=URL.createObjectURL(new Blob([data]));const a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return Promise.resolve({status:'saved'})}};}
render();
if(window.claude&&claude.use)claude.use('downloads').then(a=>{if(a){dl=a;render();loadX().catch(()=>{})}}).catch(()=>{});
}
