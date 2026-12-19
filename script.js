(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let sound=true,ctx,cur=null;

/* Sound effects made in the browser, no audio files needed */
const tone=(f,d,t,v,at)=>{if(!sound)return;try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain(),s=ctx.currentTime+(at||0);o.type=t||'sine';o.frequency.value=f;g.gain.setValueAtTime(v||.05,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(ctx.destination);o.start(s);o.stop(s+d)}catch(e){}};
const tick=()=>{tone(1700,.04,'square',.025);tone(1100,.04,'square',.02,.06)};
const thud=()=>{tone(80,.3,'sine',.25);tone(55,.35,'sine',.2,.02)};
const chime=()=>{tone(523,.35,'sine',.06);tone(784,.5,'sine',.06,.12)};

$('#snd').onclick=e=>{sound=!sound;e.target.textContent=sound?'Sound on':'Sound off';e.target.setAttribute('aria-pressed',sound);if(!sound)stopNar()};

/* Narration: plays audio/narration-N.mp3 if you add the file, otherwise the browser reads the transcript aloud */
function stopNar(){if(cur){cur.stop();cur=null}if('speechSynthesis'in window)speechSynthesis.cancel();$$('.listen').forEach(b=>b.textContent='Listen to the narration')}
$$('.listen').forEach(btn=>btn.onclick=()=>{
  if(cur){stopNar();return}
  const txt=$(btn.dataset.t).innerText;let fell=false;
  const done=()=>{cur=null;btn.textContent='Listen to the narration'};
  const tts=()=>{if(fell)return;fell=true;if(!('speechSynthesis'in window))return done();const u=new SpeechSynthesisUtterance(txt);u.lang='en-US';u.rate=.95;u.onend=done;u.onerror=done;speechSynthesis.cancel();speechSynthesis.speak(u);cur={stop:()=>speechSynthesis.cancel()}};
  btn.textContent='Stop the narration';cur={stop:()=>{}};
  const a=new Audio(btn.dataset.src);a.onended=done;a.onerror=tts;
  a.play().then(()=>{cur={stop:()=>a.pause()}}).catch(tts);
});

/* Screening simulation (scores are invented for illustration) */
const P={maria:{n:'Maria Santos',m:34,ok:0},marco:{n:'Marco Reyes',m:88,ok:1}};
let sel=null;
$$('input[name=ap]').forEach(i=>i.onchange=()=>{sel=i.value;$('#run').disabled=false;$('#hint').textContent='Ready. Send '+P[sel].n+' through the tool.';tick()});
const card=k=>{const p=P[k];return `<article class="res"><h3>${p.n}</h3><div class="row"><span>Skills match</span><div class="track"><i style="--w:86%"></i></div><b>86</b></div><div class="row"><span>Looks like past hires</span><div class="track"><i style="--w:${p.m}%"></i></div><b>${p.m}</b></div><p class="stamp ${p.ok?'yes':'no'}">${p.ok?'Shortlisted':'Not selected'}</p></article>`};
function show(k){
  $('#out').insertAdjacentHTML('beforeend',card(k));const a=$('#out').lastElementChild;
  setTimeout(()=>{a.classList.add('in');tick()},60);
  setTimeout(()=>{a.classList.add('done');P[k].ok?chime():thud()},1500);
}
$('#run').onclick=()=>{
  $('#out').innerHTML='';show(sel);
  const w=$('#why');w.hidden=false;
  w.textContent=sel==='maria'
    ?'Maria is as qualified as Marco, and the skills score shows it. She still scored lower on "looks like past hires," because one line on her résumé did not look like the people hired before her. No human read her application.'
    :'Marco is as qualified as Maria. He scored higher on "looks like past hires," because his résumé resembles those of the people hired before him. The tool took that as a good sign.';
  $('#cmp').hidden=false;$('#cmp').textContent='Now send '+P[sel==='maria'?'marco':'maria'].n;
};
$('#cmp').onclick=()=>{
  show(sel==='maria'?'marco':'maria');$('#cmp').hidden=true;
  $('#why').textContent='Both applicants scored 86 on skills. Only one line differed, and the score followed it. The tool never saw a word like "gender." It saw a pattern from the past and treated it as merit.';
};

/* Feedback loop (numbers are invented) */
const R=[30,22,15,9],T=[
 'Round 0. Women are 3 in 10 of the people hired. The tool learns from them.',
 'Round 1. With fewer women in the data, the tool scores women lower and hires fewer of them.',
 'Round 2. The new data has even fewer women. The pattern now looks like proof.',
 'Round 3. The gap keeps widening, and the tool still looks neutral.'];
let r=0;
const draw=()=>{$('#pct').textContent=R[r]+'%';$('#bar').style.setProperty('--w',R[r]+'%');$('#rnd').textContent=T[r];$('#loopbtn').textContent=r<3?'Run another hiring round':'Start over'};
$('#loopbtn').onclick=()=>{r=(r+1)%4;draw();r?thud():chime()};
draw();
})();
