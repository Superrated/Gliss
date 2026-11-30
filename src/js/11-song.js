/* ---------- song tools ---------- */
/* Energy: one slider that builds the jam up: soft chords → light beat → full beat → bass → arp → both arps */
const EG_ST=[[0,'Hushed','dark, wide and soft; drums thin out'],[22,'Mellow','warmer, a little less space'],[42,'Normal','the jam as you set it'],[62,'Driving','brighter, warmer drive, busier hats, harder kick duck'],[82,'Peak','full drive, rolling hats, open hats on the offbeat']];
let egPrev=-1,egBusy=0,egThin=0,egPump=0;
function egShow(){const r=$('#egr');if(!r)return;const v=+(P.energy??42);r.value=v;const st=EG_ST.filter(x=>v>=x[0]).length-1;
  $('#egl').innerHTML=`<b>${EG_ST[st][1]}</b><small>${EG_ST[st][2]}</small>`;r.style.setProperty('--eg',v+'%')}
/* everything moves smoothly with the slider: brightness, master drive, hat density, kick duck and drum weight */
function egCont(v){egBusy=Math.max(0,(v-60)/40);egThin=Math.max(0,(22-v)/22);egPump=Math.max(0,(v-55)/45)*.35;if(!ctx)return;const t=ctx.currentTime;
  const f=v>=42?18000:500*Math.pow(18000/500,v/42);if(!bld.on&&!bld.rel){hold(A.fc.frequency,t);A.fc.frequency.setTargetAtTime(f,t,.15)}
  if(A.shPre){hold(A.shPre.gain,t);A.shPre.gain.setTargetAtTime(.25*(1+Math.max(0,v-50)/50*1.3),t,.15)}}
function egApply(v){P.energy=v;egShow();egCont(v);const st=EG_ST.filter(x=>v>=x[0]).length-1;
  /* pushing up into a new stage with the beat running: a drum fill into the next bar */
  if(egPrev>=0&&st>egPrev&&st>=3&&playing&&on('beat'))fillGo();egPrev=st;save()}
document.addEventListener('input',e=>{if(e.target.id==='egr'){fTouch.energy=performance.now();egApply(+e.target.value)}});
/* Energy played back by a loop: the same sound changes and fills, without saving on every step */
function egAuto(v,t){egCont(v);const st=EG_ST.filter(x=>v>=x[0]).length-1;if(egPrev>=0&&st>egPrev&&st>=3&&playing&&on('beat'))fillGo();egPrev=st;uiQ.push({t,f:egShow})}
document.addEventListener('change',e=>{if(e.target.id==='egr')snapAll('energy',true)});
/* SONG row: riser, sweep and stop all land on the next bar; Vary changes one thing; End plays an ending on the next 4-bar line */
function toBar(){const sd=60/P.bpm/4,n=(16-step%16)%16||16;return {t:nextT+(n-1)*sd+sd,left:n*sd}}
let endAt=-1,endDone=false;
function songTr(k){if(!ctx||!playing){start();if(k!=='varyb')return}const now=ctx.currentTime,B=toBar(),tb=Math.max(now+.05,B.t);
  if(k==='riser'){revCym(now,tb-now);const o=ctx.createOscillator(),g=ctx.createGain(),hp=ctx.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(220,now);o.frequency.exponentialRampToValueAtTime(1760,tb);hp.type='highpass';hp.frequency.value=500;
    g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.09,tb-.02);g.gain.linearRampToValueAtTime(0,tb+.03);o.connect(hp);hp.connect(g);g.connect(A.synth);o.start(now);o.stop(tb+.1);setTimeout(()=>{if(playing)noiseHit(ctx.currentTime,'highpass',4500,.5,1.6)},(tb-now)*1000);say('Riser into the next bar.')}
  else if(k==='sweep'){const F=A.fc.frequency;hold(F,now);F.setValueAtTime(Math.max(400,F.value),now);F.exponentialRampToValueAtTime(320,tb-.01);F.setTargetAtTime(18000,tb,.02);say('Filter sweep into the next bar.')}
  else if(k==='stopb'){const t0=Math.max(now+.02,tb-60/P.bpm);[A.bkS,A.bkX].forEach(n=>{hold(n.gain,t0);n.gain.setTargetAtTime(0,t0,.006);n.gain.setTargetAtTime(1,tb,.003)});setTimeout(()=>{if(playing){kick(ctx.currentTime+.01,1.2);noiseHit(ctx.currentTime+.01,'highpass',4500,.45,1.5)}},(tb-now)*1000);say('Everything stops for a beat, then lands on the bar.')}
  else if(k==='varyb'){snapAll('the variation');const o=[
      ()=>{const L=CYC.apat[1].filter(x=>x[0]!==P.apat);P.apat=L[(Math.random()*L.length)|0][0];return 'new arp shape: '+CYC.apat[1].find(x=>x[0]===P.apat)[1]},
      ()=>{P.bvar=P.bvar==='0'?'2':P.bvar==='2'?'4':'0';return 'beat part B '+(P.bvar==='0'?'off':'every '+P.bvar+(P.bvar==='2'?'nd':'th')+' bar')},
      ()=>{const L=CYC.srhy[1].filter(x=>x[0]!==P.srhy);P.srhy=L[(Math.random()*L.length)|0][0];return 'new stab style: '+CYC.srhy[1].find(x=>x[0]===P.srhy)[1]},
      ()=>{const L=CYC.a2pat[1].filter(x=>x[0]!==P.a2pat);P.a2pat=L[(Math.random()*L.length)|0][0];return 'new Arp 2 shape'},
      ()=>{const L=ARR.filter(x=>x[0]!==P.arr);const x=L[(Math.random()*L.length)|0];P.arr=x[0];return 'new glide shape: '+x[1]}];
    const msg=o[(Math.random()*o.length)|0]();UIR.forEach(f=>f());paint();save();say('Vary: '+msg+'. ↶ Undo brings it back.')}
  else if(k==='endb'){const sd=60/P.bpm/4;let n=(64-step%64)%64;if(n<8)n+=64;endAt=step+n;endDone=false;say('Ending in '+Math.round(n/16)+' bar'+(n>=32?'s':'')+'.')}
  buzz(12)}
document.addEventListener('click',e=>{const b=e.target.closest('.tb');if(b)songTr(b.dataset.tr)});



/* accessibility: every slider and picture gets a name a screen reader can read out */
function a11y(){document.querySelectorAll('input[type=range]:not([aria-label])').forEach(r=>{const f=r.closest('.fd,label,div'),l=f&&f.querySelector('label,span,b');const n=(l&&l.textContent||r.id.replace('f-','')).trim();r.setAttribute('aria-label',n)});
  const C={cv:'Picture of every note you hear. Touch while playing: left-right vibrato, up-down tremolo.',tl:'Loop timeline. Tap to edit the loop.'};
  document.querySelectorAll('canvas:not([aria-label])').forEach(c=>c.setAttribute('aria-label',C[c.id]||'Glide picture. Tap to hear the glide.'));
  [['#play','Play or stop'],['#tune','Help'],['#gundo','Undo the last change']].forEach(([q,n])=>{const e=document.querySelector(q);if(e&&!e.getAttribute('aria-label'))e.setAttribute('aria-label',n)})}
setTimeout(a11y,1200);document.addEventListener('click',()=>setTimeout(a11y,60));
/* screen: normal, or true black for OLED phones */
function oledSet(){document.body.classList.toggle('oled',P.oled==='on')}
oledSet();
document.addEventListener('click',e=>{const b=e.target.closest('#oledseg button');if(!b)return;P.oled=b.dataset.v;save();oledSet();document.querySelectorAll('#oledseg button').forEach(x=>x.classList.toggle('on',x.dataset.v===P.oled))});

/* LFOs on the bass and lead filters: speed from slow sweeps (0.05 Hz) to fast wobbles (8 Hz), depth from none to deep */
function lfoHz(v){return .05*Math.pow(160,v??.3)}
function lfoApply(){if(!ctx)return;const t=ctx.currentTime;
  if(A.bl){A.bl.frequency.setTargetAtTime(lfoHz(P.blfs),t,.05);A.blg.gain.setTargetAtTime((P.blfd||0)*bCut()*1.8,t,.05)}
  const L=A.L;if(L&&L.lfo){L.lfo.frequency.setTargetAtTime(lfoHz(P.llfs??.5),t,.05);L.lfg.gain.setTargetAtTime((P.llfd||0)*2600,t,.05)}}

/* lead and bass loops: a set length (1, 2, 4 or 8 bars) so recording stops by itself; Free = tap to stop */
function recLen(H){const v=(H===hookB?P.brl:P.lrl)||'2';return v==='free'?0:+v}
function recLabels(){[['#hook',hook,'lead'],['#hookb',hookB,'bass']].forEach(([q,H,nm])=>{const hb=document.querySelector(q);if(!hb)return;const rl=recLen(H);
  let L;if(H.st==='rec'){const o=Math.max(0,step-H.start),bar=Math.min(Math.floor(o/16)+1,rl||99);L=H.early?['● Rec','closing on the bar…']:rl?['● Rec','bar '+bar+' of '+rl]:['● Rec','tap: stop']}
  else L={off:['Rec',rl?rl+' bar'+(rl>1?'s':''):'free'],arm:['Rec','starts on the bar'],play:['▶ Loop','tap: overdub'],dub:['● Dub','tap: stop']}[H.st]||['Rec',nm];
  hb.innerHTML='<b>'+L[0]+'</b><small>'+L[1]+'</small>';hb.classList.toggle('on',H.st==='play');hb.classList.toggle('arm',H.st==='arm');hb.classList.toggle('recl',H.st==='rec'||H.st==='dub')});
  [['#hab',hook],['#hbab',hookB]].forEach(([q,H])=>{const b=document.querySelector(q);if(!b)return;const S=hsOf(H),o=1-S.slot;
    b.innerHTML='<b>'+'AB'[S.slot]+'</b><small>'+(S.pend>=0?'→ '+'AB'[S.pend]:S.bank[o]?'tap: '+'AB'[o]:'AB'[o]+' empty')+'</small>';b.classList.toggle('pend',S.pend>=0)})}

/* scenes: labels with names and a countdown, the Save button, and the menu you get by holding a scene */
function scnLabels(){document.querySelectorAll('#scn button').forEach((x,i)=>{const X=SC[i],L='ABCD'[i];
  const nm=X&&X.name?X.name:X?'':'empty',cd=pendScene===i&&scCount>0?`<i class="scd">${scCount}</i>`:'';
  x.innerHTML=`<b>${L}</b>${nm?`<small>${nm}</small>`:''}${cd}`;x.classList.toggle('savep',scSaveMode)});
  const sv=document.getElementById('scsave');if(sv){sv.textContent=scSaveMode?'TAP A SLOT':'＋ SAVE';sv.classList.toggle('on',scSaveMode)}}
document.addEventListener('click',e=>{if(e.target.id!=='scsave')return;scSaveMode=!scSaveMode;scnLabels();if(scSaveMode)say('Tap A, B, C or D to store the jam there. Tap ＋ Save again to cancel.')});
function sceneMenu(i){const X=SC[i],L='ABCD'[i],NM=['Intro','Verse','Chorus','Break','Drop','Outro'];
  $('#pbox').innerHTML=`<h2>Scene ${L}${X&&X.name?' · '+X.name:''}<button class="chip" id="pclose">Done</button></h2>
   <div class="opt"><div>Save</div><div class="seg"><button id="smSave">${X?'Save the jam over '+L:'Save the jam in '+L}</button></div></div>
   ${X?`<div class="opt"><div>Name</div><div class="seg" id="smName">${NM.map(n=>`<button data-n="${n}" class="${X.name===n?'on':''}">${n}</button>`).join('')}<button data-n="">No name</button></div></div>
   <div class="opt"><div>Change into ${L}</div><div class="seg" id="smMorph"><button data-v="0" class="${X.morph?'':'on'}">Jump on the bar</button><button data-v="1" class="${X.morph?'on':''}">Morph over a bar</button></div></div>
   <div class="opt"><div>Copy ${L} to</div><div class="seg" id="smCopy">${[0,1,2,3].filter(j=>j!==i).map(j=>`<button data-j="${j}">${'ABCD'[j]}${SC[j]?' (replace)':''}</button>`).join('')}</div></div>
   <div class="opt"><div class="seg"><button id="smClear" class="danger">Clear ${L}</button></div></div>`:'<div class="opt"><div style="color:var(--mute)">This slot is empty.</div></div>'}`;
  $('#pick').classList.add('open');const close=()=>$('#pick').classList.remove('open');$('#pclose').onclick=close;
  $('#smSave').onclick=()=>{sceneSave(i);close()};
  if(!X)return;
  $('#smName').onclick=e=>{const b=e.target.closest('button');if(!b)return;X.name=b.dataset.n||undefined;scSave();scnLabels();sceneMenu(i)};
  $('#smMorph').onclick=e=>{const b=e.target.closest('button');if(!b)return;X.morph=b.dataset.v==='1';scSave();sceneMenu(i)};
  $('#smCopy').onclick=e=>{const b=e.target.closest('button');if(!b)return;const j=+b.dataset.j;snapAll('copying scene '+L);SC[j]=JSON.parse(JSON.stringify(X));scSave();scnLabels();say('Scene '+L+' copied to '+'ABCD'[j]+'.');close()};
  $('#smClear').onclick=()=>{snapAll('clearing scene '+L);SC[i]=null;if(curScene===i)curScene=-1;if(pendScene===i)pendScene=-1;scSave();paint();say('Scene '+L+' cleared.');close()}}
