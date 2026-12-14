// Demonstration logic. localStorage is NOT a secure student record; replace load/save with a backend.
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let mem={};
const load=()=>{try{return JSON.parse(localStorage.getItem('azs'))||mem}catch(e){return mem}};
const save=d=>{mem=d;try{localStorage.setItem('azs',JSON.stringify(d))}catch(e){}};
const rec=(d,n)=>(d.m??={})[n]??={seen:[],attempts:0,best:null,sessions:0,last:0};
const stars=p=>p==null?0:(CONFIG.badges.find(([min])=>p>=min)||[0,0])[1];
const star=p=>`<span class="stars" aria-label="${stars(p)} of 3 stars">${'★'.repeat(stars(p))}${'☆'.repeat(3-stars(p))}</span>`;
const wa=t=>window.open('https://wa.me/'+CONFIG.whatsapp+'?text='+encodeURIComponent(t),'_blank','noopener');
const read=(r,m)=>r.seen.length>=Math.ceil(m.s*CONFIG.readingShareRequired);
const done=(r,m)=>read(r,m)&&r.best!=null&&r.best>=CONFIG.passMark;
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
$('#menu').onclick=e=>e.target.setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
if($('#reg'))$('#reg').onsubmit=e=>{e.preventDefault();wa('Registration enquiry: Academic Writing and Research Training\n'+[...new FormData(e.target)].map(([k,v])=>k+': '+v).join('\n'))};
const id=+document.body.dataset.module;
if(id){
 const m=MODULES[id-1], d=load(), r=rec(d,id), now=Date.now();
 if(now-r.last>CONFIG.sessionGapMinutes*6e4)r.sessions++; r.last=now; save(d);
 const status=()=>$('#status').innerHTML=`Reading sections opened: ${r.seen.length} of ${m.s}. Quiz best: ${r.best??'not yet scored'}${r.best!=null?'% '+star(r.best):''}`;
 const mark=el=>{const k=+el.dataset.sec;if(el.open&&!r.seen.includes(k)){r.seen.push(k);save(d);status()}};
 $$('.sec summary').forEach(s=>s.addEventListener('click',()=>setTimeout(()=>mark(s.parentElement))));
 const first=$('.sec summary'); if(first)first.addEventListener('focus',()=>mark(first.parentElement));
 status();
 let i=0;const sl=$$('.slide'),go=x=>{i=Math.max(0,Math.min(sl.length-1,x));sl.forEach((s,k)=>s.hidden=k!==i);$('#count').textContent=`Slide ${i+1} of ${sl.length}`};
 $('#prev').onclick=()=>go(i-1);$('#next').onclick=()=>go(i+1);go(0);
 $('#qf').innerHTML=m.q.map((q,a)=>`<fieldset><legend>${a+1}. ${esc(q.q)}</legend>${q.o.map((o,b)=>`<label><input type="${q.m?'checkbox':'radio'}" name="q${a}" value="${b}"> ${esc(o)}</label>`).join('')}</fieldset>`).join('')+'<button class="btn">Submit answers</button> <button type="reset">Retake</button>';
 $('#qf').onreset=()=>$('#result').textContent='';
 $('#qf').onsubmit=e=>{e.preventDefault();const ans=m.q.map((q,a)=>$$(`[name=q${a}]:checked`).map(x=>+x.value));
  if(ans.some(a=>!a.length))return $('#result').textContent='Answer every question before submitting.';
  if(CONFIG.maxAttempts&&r.attempts>=CONFIG.maxAttempts)return $('#result').textContent='No attempts remaining.';
  if(!window.KEYS){$('#result').innerHTML='<p>Automatic scoring is off in this public copy. Send your answers to your instructor.</p><button class="btn" type="button" id="send">Send answers on WhatsApp</button>';return $('#send').onclick=()=>wa(`Module ${id} quiz answers: `+ans.map((a,k)=>(k+1)+' '+a.map(x=>'ABCDEF'[x]).join(',')).join('; ')+'\nName: \nRegistration number: ')}
  const right=ans.map((a,k)=>a.join()===KEYS[id][k].join()),p=Math.round(100*right.filter(Boolean).length/m.q.length);
  r.attempts++;r.best=Math.max(r.best??0,p);save(d);status();
  $('#result').innerHTML=`<p class="note"><b>${p}%: ${p>=CONFIG.passMark?'Pass':'Not yet passed'}</b> (demonstration, provisional pass mark ${CONFIG.passMark}%). ${right.some(x=>!x)?'Review questions '+right.map((x,k)=>x?0:k+1).filter(Boolean).join(', ')+', then retake.':'All correct.'}</p>`};
 $('#submit').onclick=()=>wa(`Full name: \nRegistration number: \nProgramme: Academic Writing and Research Training\nModule ${id}: ${m.t}\nI am attaching my assignment.`);
}
const app=$('#app');
if(app){
 const pg=document.body.dataset.page,d=load(),R=MODULES.map(m=>rec(d,m.n));
 const table=(head,rows)=>`<div class="scroll"><table><tr>${head.map(h=>`<td><b>${h}</b></td>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
 const link=(m,h,t)=>`<a href="module-${m.n}.html${h}">${t||m.n+'. '+m.t}</a>`;
 const total=R.filter((r,i)=>done(r,MODULES[i])).length;
 const status=()=>`<p>${total} of 8 modules complete</p><progress max="8" value="${total}"></progress>`+table(['Module','Reading','Quiz','Badge'],MODULES.map((m,i)=>[link(m,''),`${R[i].seen.length}/${m.s} sections, ${R[i].sessions} sessions`,R[i].best==null?'Not scored':R[i].best+'%',star(R[i].best)]));
 const views={
  dashboard:status,
  progress:()=>status()+'<button id="clear">Clear my demonstration progress</button>',
  assessments:()=>table(['Quiz','Questions','Best score'],MODULES.map((m,i)=>[link(m,'#quiz'),m.q.length,R[i].best??'–'])),
  assignments:()=>table(['Assignment','Status'],MODULES.map(m=>[link(m,'#task'),'Submit by WhatsApp'])),
  achievements:()=>table(['Module badge','Stars'],MODULES.map((m,i)=>[m.t,star(R[i].best)]))+'<h2>Student highlights</h2><p>No students are featured yet. A student appears here only after giving explicit consent.</p>',
  certificate:()=>`<h2>Eligibility (demonstration)</h2><ul>${MODULES.map((m,i)=>`<li>Module ${m.n}: ${done(R[i],m)?'complete':[read(R[i],m)?'':'reading incomplete',R[i].best>=CONFIG.passMark?'':'quiz not passed'].filter(Boolean).join(', ')}</li>`).join('')}</ul><p>Assignment requirement: not yet confirmed.</p><div class="cert"><img src="assets/img/logo.png" alt="" width="120"><h2>SAMPLE CERTIFICATE: NOT VALID</h2><p>This would certify that</p><h3>${esc(d.name||'[Registered full name]')}</h3><p>has successfully completed Academic Writing and Research Training.</p><p>Date of issue: [date]<br>Certificate number: [unique number]<br>Authorised signatory: [to be supplied]<br>Verification: available once a backend exists</p></div>`,
  schedule:()=>table(['Day','Module','Date','Time','Class link','Deadline'],MODULES.map(m=>[m.n,m.t,'To be announced','To be announced','To be announced','To be announced'])),
  profile:()=>`<label>Display name<input type="text" id="name" value="${esc(d.name||'')}"></label><label><input type="checkbox" id="consent" ${d.consent?'checked':''}> I consent to my name and badges being featured publicly (demonstration only)</label><h2>My badges</h2>${R.map((r,i)=>`<p>Module ${i+1} ${star(r.best)}</p>`).join('')}`,
  admin:()=>[['Students',['Registration no.','Name','Contact','Monthly payment','Class schedule','Thursday Islamic Studies (where applicable)'],['AZS-DEMO-001','Sample Student','Not stored','Sample: pending','To be announced','Not applicable']],['Learning',['Registration no.','Module progress','Quiz results','Assignments','Badges','Certificate'],['AZS-DEMO-001','0 of 8','None','Not submitted','None','Not eligible']]].map(([t,h,r])=>`<h2>${t}</h2>`+table(h,[r])).join('')
 };
 app.innerHTML=views[pg]();
 if($('#clear'))$('#clear').onclick=()=>{mem={};try{localStorage.removeItem('azs')}catch(e){}location.reload()};
 if($('#name'))app.oninput=()=>{d.name=$('#name').value;d.consent=$('#consent').checked;save(d)};
}