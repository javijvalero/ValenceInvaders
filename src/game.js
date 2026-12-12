import {signed,tapState,poolFor,choose,loadProgress,updateStat,roundQueue} from './core.js';
const $=s=>document.querySelector(s),canvas=$('#game'),ctx=canvas.getContext('2d'),overlay=$('#overlay');
const data=await fetch('./data/chemistry.json').then(r=>{if(!r.ok)throw Error('Datos no disponibles');return r.json()});
let storage;try{storage=localStorage;}catch{storage={getItem:()=>null,setItem:()=>{throw 0}};}
const save=loadProgress(storage);let persistence=true,state='menu',level=1,score=0,lives=3,combo=0,hits=0,selected=[],target=null,elapsed=0,feedbackUntil=0,particles=[],beam=0,last=0,muted=true,audio,review=false,survival=false,round=0,queue=[];
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function persist(){try{storage.setItem('vi-progress-v1',JSON.stringify(save));}catch{persistence=false;}}
function sound(ok){if(muted)return;try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.type=ok?'square':'sawtooth';o.frequency.setValueAtTime(ok?700:130,audio.currentTime);o.frequency.exponentialRampToValueAtTime(ok?1300:35,audio.currentTime+.16);g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.2);o.start();o.stop(audio.currentTime+.21);}catch{}}
function panel(html){overlay.innerHTML=html;overlay.classList.remove('hidden');$('.console').hidden=true;$('#answers').innerHTML='';}
function statsHtml(){const entries=Object.entries(save.stats).sort((a,b)=>b[1].wrong-a[1].wrong);return entries.length?entries.map(([id,s])=>{const e=data.elements.find(e=>e.id===id);return `${e?.symbol||id}: ${Math.round(s.right/(s.right+s.wrong)*100)}% · ${s.wrong} fallos · ${(s.totalTime/(s.right+s.wrong)).toFixed(1)} s`;}).join('<br>'):'Tu primera misión empieza aquí.';}
function menu(){state='menu';target=null;panel(`<div class="eyebrow">ARCADE QUÍMICO / 01</div><h1>DOMINA LOS<br><span style="color:#70ffd0">ELEMENTOS.</span></h1><p>Defiende el reactor. Cada toque dispara. Acierta todos los números de oxidación antes de que el elemento llegue abajo.</p><select id="levels" aria-label="Nivel">${data.levels.map(l=>`<option value="${l.id}" ${l.id>save.unlocked?'disabled':''}>${l.id>save.unlocked?'🔒 ':''}${l.id} · ${l.title}</option>`).join('')}<option value="17" ${save.unlocked<17?'disabled':''}>17+ · Supervivencia</option></select><div class="actions"><button class="primary" id="play">JUGAR</button><button id="review">REPASO</button></div><p class="hint">3 vidas · Partidas rápidas · Progreso en este dispositivo</p><details><summary>Mi aprendizaje e instalación</summary><div class="stats">${statsHtml()}</div><p class="hint">iPhone: Safari → Compartir → Añadir a pantalla de inicio. Android: menú del navegador → Instalar aplicación. Abre una vez con conexión para guardar el juego offline.</p><p class="hint">${persistence?'Guardado local activo.':'El navegador no permite guardar el progreso.'} Los datos pueden borrarse con los datos del navegador.</p></details>`);$('#levels').value=Math.min(save.unlocked,17);$('#play').onclick=()=>begin(Number($('#levels').value),false);$('#review').onclick=()=>begin(Math.min(save.unlocked,16),true);hud();}
function begin(n,r){score=0;lives=3;combo=0;review=r;survival=n>=17;level=n;round=0;teach();}
function teach(){state='teach';hits=0;target=null;const l=data.levels[Math.min(level,16)-1],newEls=!review&&!survival&&l.elements.length?data.elements.filter(e=>l.elements.includes(e.id)):poolFor(data,level);panel(`<div class="eyebrow">${review?'REPASO ADAPTATIVO':survival?'SUPERVIVENCIA':level<=11?'ACADEMIA ESO':'ACADEMIA PRO'}</div><h2>${survival?'Reactor infinito':l.title}</h2><p>Toca todos los números de cada ficha en cualquier orden. Cada acierto enciende una marca. Si fallas, pierdes una vida. También salen fichas anteriores.</p><div class="cards">${newEls.map(e=>`<div class="card"><b>${e.symbol}</b><span>${e.name}</span><strong>${e.states.map(signed).join(' ')}</strong></div>`).join('')}</div>${level>=5?'<p class="hint">El 0 de H y O corresponde a H₂ y O₂ en estado elemental. En PRO, el asterisco indica otra lista.</p>':''}<div class="actions"><button id="launch" class="primary">REACTOR LISTO</button><button id="back">INICIO</button></div>`);$('#launch').onclick=startRound;$('#back').onclick=menu;hud();}
function startRound(){
  state='playing';
  overlay.classList.add('hidden');
  queue=survival?[]:roundQueue(data,level,save.stats);
  roundGoal=Math.max(review?12:data.levels[Math.min(level,16)-1].target,queue.length);
  spawn();
}
function spawn(){
  selected=[];beam=0;elapsed=0;
  const pool=poolFor(data,level),e=queue.length?queue.shift():choose(pool,save.stats);
  target={e,x:.16+Math.random()*.68,y:0};renderAnswers();hud();syncControls();
}
function shoot(n){
  if(state!=='playing'||!target)return;
  const result=tapState(target.e.states,selected,n);
  if(result==='repeat')return;
  if(result==='wrong'){resolve(false,true);return;}
  selected.push(n);
  beam=.16;
  if(result==='complete'){resolve(true);return;}
  sound(true);
  syncControls();
}
function syncControls(){
  const active=state==='playing';
  for(const button of $('#answers').children){
    const hit=selected.includes(Number(button.dataset.n));
    button.disabled=!active||hit;
    button.setAttribute('aria-pressed',String(hit));
  }
  $('#counter').textContent=target.e.symbol+' · '+selected.length+' / '+target.e.states.length+' IMPACTOS';
}
function hud(){$('#level').textContent=String(level).padStart(2,'0');$('#score').textContent=String(score).padStart(5,'0');$('#lives').textContent='♥ '.repeat(lives)+'♡ '.repeat(3-lives);$('#lives').setAttribute('aria-label',`${lives} vidas`);$('#combo').textContent=`×${1+Math.min(4,Math.floor(combo/3))}`;$('#progress').textContent=`${hits} / ${survival?'∞':goal()} neutralizados`;$('#record').textContent=`RÉCORD ${save.record}`;}
function goal(){return roundGoal;}
// Each earlier teaching group is guaranteed a place in every level.
let roundGoal=8;
function resolve(ok,misfire=false){if(state!=='playing'||!target)return;state='feedback';syncControls();const e=target.e;updateStat(save.stats,e.id,ok,elapsed);const x=canvas.clientWidth*(misfire?0.5:target.x),y=misfire?canvas.clientHeight-65:52+target.y*(canvas.clientHeight-150);for(let i=0;i<(reducedMotion?8:48);i++)particles.push({x,y,vx:(Math.random()-.5)*250,vy:(Math.random()-.5)*250,t:.8,color:ok?'#67ffd3':'#ff935b'});sound(ok);if(!ok)beam=0;if(!ok)splatter(target.e,misfire);if(ok){combo++;hits++;score+=100*(1+Math.min(4,Math.floor(combo/3)))+Math.max(0,Math.round((1-target.y)*50));}else{lives--;combo=0;$('.arena').classList.remove('shake');void canvas.offsetWidth;$('.arena').classList.add('shake');}$('#feedback').textContent=ok?`${e.symbol} neutralizado ${score-save.record>0?' RÉCORD':''}`:`${e.symbol}: ${e.states.map(signed).join(', ')} · ${lives?'¡Recuérdalo!':'Reactor perdido'}`;save.record=Math.max(save.record,score);persist();feedbackUntil=performance.now()+(ok?450:3800);hud();}
function afterFeedback(){target=null;$('#feedback').textContent='';$('#splash').classList.add('hidden');if(!lives){finish(false);return;}if(!survival&&hits>=roundGoal&&queue.length===0){finish(true);return;}state='playing';spawn();}
function finish(won){state='result';if(won&&!review){save.unlocked=Math.max(save.unlocked,Math.min(17,level+1));persist();}panel(`<div class="eyebrow">${won?'MISIÓN COMPLETADA':'FIN DE PARTIDA'}</div><h1>${won?'REACTOR<br>ESTABLE.':'VOLVERÁS<br>MÁS FUERTE.'}</h1><p>${score} puntos · Récord ${save.record}<br>${won?'Nuevos conocimientos desbloqueados.':'Repasa las fichas y vuelve a intentarlo.'}</p><div class="actions"><button class="primary" id="again">${won&&!review?'SIGUIENTE NIVEL':'REINTENTAR'}</button><button id="home">INICIO</button></div>`);$('#again').onclick=()=>{if(won&&!review){level++;survival=level>=17;}lives=3;combo=0;teach();};$('#home').onclick=menu;}
function splatter(e,misfire){
  const splash=$('#splash');
  splash.innerHTML=Array.from({length:24},(_,i)=>'<i style="--x:'+Math.round(Math.random()*100)+'%;--y:'+Math.round(Math.random()*100)+'%;--s:'+(35+Math.random()*160)+'px;--r:'+Math.round(Math.random()*360)+'deg;--delay:'+(i*12)+'ms"></i>').join('')+
    '<div class="splash-answer"><span class="eyebrow">'+(misfire?'¡DISPARO FALLIDO!':'¡IMPACTO EN EL REACTOR!')+'</span><h2>'+e.symbol+' · '+e.name+'</h2><p>Los números correctos son</p><strong>'+e.states.map(signed).join(' / ')+'</strong><p>Memoriza los números para el próximo intento.</p></div>';
  splash.classList.remove('hidden');
}
window.addEventListener('blur',pause);
$('#sound').onclick=()=>{muted=!muted;$('#sound').textContent=muted?'SONIDO OFF':'SONIDO ON';if(!muted)sound(true);};
function pause(){if(state==='playing'){state='paused';panel('<div class="eyebrow">REACTOR EN ESPERA</div><h1>PAUSA</h1><p>El tiempo está detenido.</p><div class="actions"><button id="resume" class="primary">CONTINUAR</button><button id="home">INICIO</button></div>');$('#resume').onclick=()=>{state='playing';overlay.classList.add('hidden');renderAnswers();syncControls();};$('#home').onclick=menu;}}
const options=[...new Set(data.elements.flatMap(e=>e.states))].sort((a,b)=>a-b);
function renderAnswers(){
  $('.console').hidden=false;
  $('#answers').innerHTML=options.map(n=>'<button data-n="'+n+'">'+signed(n)+'</button>').join('');
  for(const b of $('#answers').children){
    b.onpointerdown=e=>{if(e.button===0)shoot(Number(b.dataset.n));};
    b.onclick=e=>{if(e.detail===0)shoot(Number(b.dataset.n));};
  }
}
$('#pause').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')pause();
  if(state!=='playing'||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  const key='qwer'.indexOf(e.key.toLowerCase());
  if(key>=0)shoot(key-4);
  else if(/^[0-8]$/.test(e.key))shoot(Number(e.key));
});
function draw(dt,t){const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#071322';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#153144';ctx.lineWidth=1;for(let x=0;x<w;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}for(let y=0;y<h;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}for(let i=0;i<24;i++){ctx.fillStyle=i%3?'#3e6c80':'#69dfd0';ctx.fillRect((i*71)%w,(i*53+t*.008)%(h-50),2,2);}ctx.fillStyle='#113e4b';ctx.fillRect(20,h-48,w-40,35);ctx.strokeStyle='#5de8d1';ctx.strokeRect(20,h-48,w-40,35);ctx.fillStyle='#64ffd0';ctx.fillRect(0.5*w-29,h-61,58,18);ctx.fillStyle='#a5fff0';ctx.fillRect(0.5*w-5,h-78,10,26);ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText('R E A C T O R',w/2,h-23);if(target){
  const x=target.x*w,y=52+target.y*(h-150);
  if(beam>0){
    ctx.strokeStyle='#92ffe0';ctx.lineWidth=4;ctx.shadowColor='#65ffd2';ctx.shadowBlur=12;
    ctx.beginPath();ctx.moveTo(w/2,h-75);ctx.lineTo(x,y);ctx.stroke();ctx.lineWidth=1;
  }
  if(state!=='feedback'){
  const count=target.e.states.length;
  for(let i=0;i<count;i++){
    ctx.fillStyle=i<selected.length?'#70ffd0':'#43617a';
    ctx.fillRect(x+(i-count/2)*12+1,y-43,10,5);
  }
  ctx.shadowBlur=18;ctx.shadowColor='#69d9ff';ctx.fillStyle='#12354e';ctx.fillRect(x-37,y-34,74,68);ctx.strokeStyle='#66dcff';ctx.strokeRect(x-37,y-34,74,68);ctx.shadowBlur=0;ctx.fillStyle='#e2faff';ctx.font='bold 30px monospace';ctx.fillText(target.e.symbol,x,y+1);ctx.font='10px monospace';ctx.fillStyle='#8ccbdd';ctx.fillText(target.e.name,x,y+21,70);}}beam=Math.max(0,beam-dt);particles=particles.filter(p=>p.t>0);for(const p of particles){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.max(0,p.t);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,5,5);}ctx.globalAlpha=1;}
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(state==='playing'&&target){elapsed+=dt;const seconds=Math.max(4,data.levels[Math.min(level,16)-1].seconds-(survival?round*.25:0)-Math.min(2,combo*.06));target.y+=dt/seconds;if(target.y>=1)resolve(false);}if(state==='feedback'&&t>=feedbackUntil){round++;afterFeedback();}draw(dt,t);requestAnimationFrame(frame);}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').then(reg=>{reg.update();}).catch(()=>{});menu();requestAnimationFrame(frame);


