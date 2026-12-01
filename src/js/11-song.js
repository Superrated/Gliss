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
/* LFO in time with the music: the speed slider then picks a note length instead of a free speed */
/* the list lives inside the function on purpose: this is called while the page starts, before code down here has run */
function lfoDiv(v){const D=[[16,'4 bars'],[8,'2 bars'],[4,'1 bar'],[2,'1/2 bar'],[1,'1 beat'],[.5,'1/8'],[1/3,'1/8 triplet'],[.25,'1/16']];return D[Math.max(0,Math.min(7,Math.floor((v??.3)*8)))]}
function lfoRate(k){const sy=P[k==='blfs'?'blsy':'llsy']==='on',v=P[k]??(k==='llfs'?.5:.3);return sy?P.bpm/60/lfoDiv(v)[0]:lfoHz(v)}
function lfoLabel(k){return P[k==='blfs'?'blsy':'llsy']==='on'?lfoDiv(P[k]??(k==='llfs'?.5:.3))[1]:lfoHz(P[k]).toFixed(2)+' Hz'}
function lfoApply(){if(!ctx)return;const t=ctx.currentTime;
  if(A.bl){A.bl.frequency.setTargetAtTime(lfoRate('blfs'),t,.05);A.blg.gain.setTargetAtTime((P.blfd||0)*bCut()*1.8,t,.05)}
  const L=A.L;if(L&&L.lfo){L.lfo.frequency.setTargetAtTime(lfoRate('llfs'),t,.05);L.lfg.gain.setTargetAtTime((P.llfd||0)*2600,t,.05)}}

/* lead and bass loops: a set length (1, 2, 4 or 8 bars) so recording stops by itself; Free = tap to stop */
function recLen(H){const v=(H===hookB?P.brl:P.lrl)||'2';return v==='free'?0:+v}
/* a big sign on the strip you are recording: orange while it counts in, red while it records */
function recOv(H,txt,cls){const el=document.getElementById(H===hookB?'bassr':'lead');if(!el)return;let o=el.querySelector('.recov');
  if(!txt){if(o)o.remove();return}if(!o){o=document.createElement('div');el.appendChild(o)}o.className='recov '+cls;
  if(typeof txt==='number'){o.innerHTML='<small>REC IN</small><b>'+txt+'</b>';o.classList.remove('pop');void o.offsetWidth;o.classList.add('pop')}else o.textContent=txt}
function recLabels(){[hook,hookB].forEach(H=>{if(H.st==='rec'){const rl=recLen(H),bar=Math.floor((step-H.start)/16)+1;recOv(H,'● REC'+(rl?' · bar '+Math.min(bar,rl)+' of '+rl:' · bar '+bar),'rec')}else if(H.st!=='arm'&&!H.wait)recOv(H,null)});[['#hook',hook,'lead'],['#hookb',hookB,'bass']].forEach(([q,H,nm])=>{const hb=document.querySelector(q);if(!hb)return;const rl=recLen(H);
  let L;if(H.st==='rec'){const o=Math.max(0,step-H.start),bar=Math.min(Math.floor(o/16)+1,rl||99);L=H.early?['● Rec','closing on the bar…']:rl?['● Rec','bar '+bar+' of '+rl]:['● Rec','tap: stop']}
  else L={off:['Rec',rl?rl+' bar'+(rl>1?'s':''):'free'],arm:['Rec','starts on the bar'],play:['▶ Loop','tap: overdub'],dub:['● Dub','tap: stop']}[H.st]||['Rec',nm];if(H.auto&&H.st==='play')L=['Rec','auto bassline'];
  hb.innerHTML='<b>'+L[0]+'</b><small>'+L[1]+'</small>';hb.classList.toggle('on',H.st==='play'&&!H.auto);hb.classList.toggle('arm',H.st==='arm');hb.classList.toggle('recl',H.st==='rec'||H.st==='dub')});
  [['#hab',hook],['#hbab',hookB]].forEach(([q,H])=>{const b=document.querySelector(q);if(!b)return;const S=hsOf(H),o=1-S.slot;
    b.innerHTML='<b>'+'AB'[S.slot]+'</b><small>'+(S.pend>=0?'→ '+'AB'[S.pend]:S.bank[o]?'tap: '+'AB'[o]:'AB'[o]+' empty')+'</small>';b.classList.toggle('pend',S.pend>=0)});
  document.querySelectorAll('.mab').forEach(el=>{const S=el.dataset.h==='l'?hsL:hsB;el.textContent=S.pend>=0?'AB'[S.slot]+' → '+'AB'[S.pend]:'loop '+'AB'[S.slot];el.classList.toggle('pend',S.pend>=0)})}

/* parts: labels with names and a countdown, the Save button, and the menu you get by holding a part */
function scnLabels(){document.querySelectorAll('#scn button').forEach((x,i)=>{const X=SC[i],L='ABCD'[i];
  const nm=X&&X.name?X.name:X?'':'empty',cd=pendScene===i&&scCount>0?`<i class="scd">${scCount}</i>`:'';
  x.innerHTML=`<b>${L}</b>${nm?`<small>${nm}</small>`:''}${cd}`;x.classList.toggle('savep',scSaveMode)});
  const sv=document.getElementById('scsave');if(sv){sv.textContent=scSaveMode?'TAP A SLOT':'＋ PART';sv.classList.toggle('on',scSaveMode)}}
document.addEventListener('click',e=>{if(e.target.id!=='scsave')return;scSaveMode=!scSaveMode;scnLabels();if(scSaveMode)say('Tap A, B, C or D to store the jam there. Tap ＋ Part again to cancel.')});
function sceneMenu(i){const X=SC[i],L='ABCD'[i],NM=['Intro','Verse','Chorus','Break','Drop','Outro'];
  $('#pbox').innerHTML=`<h2>Part ${L}${X&&X.name?' · '+X.name:''}<button class="chip" id="pclose">Done</button></h2>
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
  $('#smCopy').onclick=e=>{const b=e.target.closest('button');if(!b)return;const j=+b.dataset.j;snapAll('copying part '+L);SC[j]=JSON.parse(JSON.stringify(X));scSave();scnLabels();say('Part '+L+' copied to '+'ABCD'[j]+'.');close()};
  $('#smClear').onclick=()=>{snapAll('clearing part '+L);SC[i]=null;if(curScene===i)curScene=-1;if(pendScene===i)pendScene=-1;scSave();paint();say('Part '+L+' cleared.');close()}}

/* ---------- the Sample sheet: record or load, trim, tune ---------- */
let smpBusy=false;
async function smpRecord(){if(smpBusy)return;if(!navigator.mediaDevices||!window.MediaRecorder){say('This browser cannot record from the microphone. Use Load file.');return}
  if(!ctx)init();let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){say('No microphone access. Allow the microphone for this page, or use Load file.');return}
  smpBusy=true;const mr=new MediaRecorder(st),ch=[];mr.ondataavailable=e=>ch.push(e.data);
  mr.onstop=async()=>{st.getTracks().forEach(x=>x.stop());smpBusy=false;try{const au=await ctx.decodeAudioData(await new Blob(ch).arrayBuffer());say(smpFrom(au)?'Sample recorded. Tap steps on the SMP row to play it.':'That was silent: nothing kept.')}catch(e){say('Could not read that recording.')}save();smpMenu()};
  mr.start();say('Recording… make your sound now.');smpMenu();setTimeout(()=>{try{mr.stop()}catch(e){}},SMP_MAX*1000+250)}
function smpLoad(){const inp=document.createElement('input');inp.type='file';inp.accept='audio/*';inp.onchange=async()=>{const f=inp.files[0];if(!f)return;if(!ctx)init();
  try{const au=await ctx.decodeAudioData(await f.arrayBuffer());say(smpFrom(au)?'Sample loaded (the first 1.5 seconds).':'That file is silent.')}catch(e){say('Could not read that file.')}save();smpMenu()};inp.click()}
function smpDraw(){const cv=document.getElementById('smpcv');if(!cv)return;const w=cv.width=cv.clientWidth*2,h=cv.height=cv.clientHeight*2,c=cv.getContext('2d');c.clearRect(0,0,w,h);
  const cs=getComputedStyle(document.documentElement),hot=cs.getPropertyValue('--hot')||'#ffb347',mu=cs.getPropertyValue('--rail')||'#333';
  if(!SMP.raw){c.fillStyle=mu;c.fillRect(0,h/2-1,w,2);return}const n=SMP.raw.length;
  for(let x=0;x<w;x+=2){const i0=Math.floor(x/w*n),i1=Math.max(i0+1,Math.floor((x+2)/w*n));let mx=0;for(let i=i0;i<i1&&i<n;i++)mx=Math.max(mx,Math.abs(SMP.raw[i]));const f=x/w,inn=f>=P.smpA&&f<=P.smpB;c.fillStyle=inn?hot:mu;const y=Math.max(2,mx/127*h*.92);c.fillRect(x,(h-y)/2,2,y)}}
function smpMenu(){const has=!!SMP.raw,sec=has?(SMP.raw.length/SMP_SR*(P.smpB-P.smpA)).toFixed(2)+' s':'empty',tn=P.smpTune||0;
  $('#pbox').innerHTML='<h2>Sample<button class="chip" id="pclose">Close</button></h2>'+
    '<div class="opt"><p style="margin:0;font-size:12.5px;line-height:1.4">One short sound of your own for the SMP row: mono, low quality, at most 1.5 seconds. Record with the music stopped, or it records Gliss too.</p>'+
    '<canvas id="smpcv" style="width:100%;height:64px;display:block;border-radius:10px;background:var(--ink)"></canvas></div>'+
    '<div class="seg" id="smpact"><button data-a="rec" class="'+(smpBusy?'on':'')+'">'+(smpBusy?'● Recording…':'● Record')+'</button><button data-a="load">Load file</button><button data-a="play"'+(has?'':' disabled')+'>▶ Play</button><button data-a="clear"'+(has?'':' disabled')+'>Clear</button></div>'+
    '<div class="opt"><label><span>START</span><output id="smpao">'+Math.round(P.smpA*100)+'%</output></label><input type="range" id="smpa" style="--p:'+P.smpA*100+'%" min="0" max="1" step="0.01" value="'+P.smpA+'"'+(has?'':' disabled')+'></div>'+
    '<div class="opt"><label><span>END</span><output id="smpbo">'+Math.round(P.smpB*100)+'% · '+sec+'</output></label><input type="range" id="smpe" style="--p:'+P.smpB*100+'%" min="0" max="1" step="0.01" value="'+P.smpB+'"'+(has?'':' disabled')+'></div>'+
    '<div class="opt"><label><span>TUNE</span><output id="smpto">'+(tn>0?'+':'')+tn+' semitones</output></label><input type="range" id="smpt" style="--p:'+(tn+12)/24*100+'%" min="-12" max="12" step="1" value="'+tn+'"'+(has?'':' disabled')+'></div>';
  $('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));smpDraw();
  const play=()=>{if(!ctx)init();if(ctx.state!=='running')ctx.resume();smpHit(ctx.currentTime+.02,1)};
  $('#smpact').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;
    if(a==='rec')smpRecord();else if(a==='load')smpLoad();else if(a==='play')play();else if(a==='clear'){SMP.raw=null;SMP.buf=null;smpStore();say('Sample cleared.');smpMenu()}});
  const upd=()=>{$('#smpao').textContent=Math.round(P.smpA*100)+'%';$('#smpbo').textContent=Math.round(P.smpB*100)+'% · '+(SMP.raw?(SMP.raw.length/SMP_SR*(P.smpB-P.smpA)).toFixed(2)+' s':'');const t=P.smpTune||0;$('#smpto').textContent=(t>0?'+':'')+t+' semitones';$('#smpa').style.setProperty('--p',P.smpA*100+'%');$('#smpe').style.setProperty('--p',P.smpB*100+'%');$('#smpt').style.setProperty('--p',(t+12)/24*100+'%');smpDraw()};
  $('#smpa').addEventListener('input',e=>{P.smpA=Math.min(+e.target.value,P.smpB-.03);e.target.value=P.smpA;upd()});
  $('#smpe').addEventListener('input',e=>{P.smpB=Math.max(+e.target.value,P.smpA+.03);e.target.value=P.smpB;upd()});
  $('#smpt').addEventListener('input',e=>{P.smpTune=+e.target.value;upd()});
  ['smpa','smpe','smpt'].forEach(id=>$('#'+id).addEventListener('change',()=>{save();play()}))}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#smpb'))smpMenu()});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#vibeb'))quickStart()});

/* the performance meter refreshes while Help is open */
setInterval(()=>{const el=document.getElementById('perf');if(el&&el.offsetParent)el.innerHTML=perfText()},1000);
document.addEventListener('click',e=>{if(e.target.id==='perfr'){perfReset();PERF.peak=-1;const el=document.getElementById('perf');if(el)el.innerHTML=perfText()}});

/* after a Timing change the page reloads (the sound engine can only be set up once): bring the whole jam back on the first tap */
try{const c=sessionStorage.getItem('gliss-carry');if(c){sessionStorage.removeItem('gliss-carry');const m=JSON.parse(c);
  const go=()=>{document.removeEventListener('pointerdown',go,true);try{window.songLoad(m.d,'Timing is now '+(P.lat==='steady'?'Steady':'Fast')+'. Your jam is back.');if(!m.play)stop()}catch(e){}};
  document.addEventListener('pointerdown',go,true);
  setTimeout(()=>{const p=document.getElementById('pick');if(p)p.classList.remove('open');say('Timing changed. Tap anywhere to pick up your jam.')},300)}}catch(e){}

/* ---------- a whole song as a file: everything the Song sheet saves, plus your sample ---------- */
function songFileOut(){if(!dl){say('Saving files is not available here.');return}
  const m=window.songData();try{m.smp=localStorage.getItem('gliss-smp')||null}catch(e){}m.gliss=1;
  const nm=(P.songName||'gliss-song').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')||'gliss-song',bytes=new TextEncoder().encode(JSON.stringify(m));
  if(dl.plain){dl.save({filename:nm+'.gliss',data:new Blob([bytes],{type:'application/json'})});say('Saved '+nm+'.gliss.');return}
  dl.save({filename:nm+'.zip',data:zipStore(nm+'.gliss',bytes)}).then(()=>say('Saved '+nm+'.zip. The song file is inside it.')).catch(()=>say('Could not save the file.'))}
function songFileIn(done){const inp=document.createElement('input');inp.type='file';inp.accept='.gliss,.json,.zip,application/json,application/zip';
  inp.onchange=async()=>{const f=inp.files[0];if(!f)return;try{let b=new Uint8Array(await f.arrayBuffer());
      /* a zip made by Gliss holds one stored (not compressed) file: read it straight out */
      if(b[0]===80&&b[1]===75){const v=new DataView(b.buffer),n=v.getUint16(26,true),x=v.getUint16(28,true),sz=v.getUint32(18,true);b=b.slice(30+n+x,30+n+x+sz)}
      const m=JSON.parse(new TextDecoder().decode(b));if(!m||!m.P||!m.gliss){say('That is not a Gliss song file.');return}
      if(m.smp){try{localStorage.setItem('gliss-smp',m.smp);smpRestore()}catch(e){}}
      window.songLoad(m,'Song loaded'+(m.P.songName?': '+m.P.songName:'')+'.');if(done)done()}catch(e){say('Could not read that file.')}};inp.click()}

/* KEYS under each strip: fewer keys are wider and easier to hit, more keys reach higher and lower (same setting as Range in Sound ▾, and as pinching the strip) */
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('#lkeysb,#bkeysb');if(!x)return;const k=x.id==='lkeysb'?'lzoom':'bzoom';
  P[k]=String(((+P[k]||0)+1)%3);document.querySelectorAll('[data-k='+k+'] button').forEach(b=>b.classList.toggle('on',b.dataset.v===P[k]));save();paint();
  say((k==='lzoom'?'Lead':'Bass')+' strip: '+['many keys (the full range).','a medium number of keys.','few, wide keys (easiest to hit).'][+P[k]])});

/* ---------- follow MIDI clock and transport ----------
   Another device sends 24 clock ticks per beat, plus Start, Continue and Stop. Gliss takes its tempo from the ticks,
   starts and stops with the transport, and keeps nudging its own beat until it sits on the incoming one. */
function midiSync(quiet){MS.on=P.msync==='follow';if(!MS.on){if(MS.lock)say('MIDI clock: off. Gliss keeps its own tempo.');MS.lock=false;MS.has0=false;return}
  if(!navigator.requestMIDIAccess){if(!quiet)say('This browser has no MIDI (iPhone and iPad do not). Use Chrome on Android or a computer.');P.msync='off';MS.on=false;save();UIR.forEach(f=>f());return}
  const hook1=acc=>{MS.acc=acc;const att=()=>{let n=0;acc.inputs.forEach(inp=>{inp.onmidimessage=midiIn;n++;MS.name=inp.name||'MIDI device'});return n};const n=att();acc.onstatechange=()=>att();
    if(!quiet)say(n?'Following MIDI clock from '+MS.name+'. Start the other device.':'MIDI clock is on, but no MIDI device is connected yet.')};
  if(MS.acc){hook1(MS.acc);return}
  navigator.requestMIDIAccess().then(hook1,()=>{if(!quiet)say('MIDI was not allowed here. On the app page (not inside Claude) it can be.');P.msync='off';MS.on=false;save();UIR.forEach(f=>f())})}
function midiIn(e){if(!MS.on)return;const st=e.data[0];
  if(st===0xF8){const w=e.timeStamp||performance.now();MS.last=w;MS.ts.push(w);if(MS.ts.length>49)MS.ts.shift();
    /* tempo from the last two beats of ticks */
    if(MS.ts.length>=25&&MS.ticks%12===0){const n=MS.ts.length-1,bpm=60000/((MS.ts[n]-MS.ts[0])/n*24);
      if(bpm>=40&&bpm<=260&&Math.abs(bpm-P.bpm)>.25){P.bpm=Math.round(bpm*10)/10;if(ctx)applyLeadFx();if(MS.ticks%96===0)UIR.forEach(f=>f())}
      if(!MS.lock){MS.lock=true;say('Locked to MIDI clock: '+Math.round(bpm)+' bpm.')}}
    /* every sixth tick is a 16th note: pull our own beat towards it, gently */
    if(MS.ticks%6===0){if(playing&&ctx){const sd=60/P.bpm/4,tc=ctx.currentTime+(w-performance.now())/1000+(+P.msoff||0)/1000;let err;
        if(MS.has0){err=(nextT-(step-MS.step)*sd)-tc}else{err=((nextT-tc)%sd+sd)%sd;if(err>sd/2)err-=sd}
        if(MS.step%2===0&&Math.abs(err)<sd*6)nextT-=Math.max(-sd*.12,Math.min(sd*.12,err*.25))}
      MS.step++}
    MS.ticks++;return}
  if(st===0xFA||st===0xFB){MS.ticks=0;MS.step=0;MS.has0=true;
    if(!ctx||ctx.state!=='running'){if(!ctx)init();try{ctx.resume()}catch(x){}}
    if(playing)stop();start();say(st===0xFA?'Started by MIDI.':'Continued by MIDI (from the top).');return}
  if(st===0xFC){MS.has0=false;if(playing){stop();say('Stopped by MIDI.')}}}
setTimeout(()=>{try{if(P.msync==='follow')midiSync(true)}catch(e){}},900);

/* ---------- master meter (Mix ▾ › Master): output level, and how hard the glue compressor and the limiter are working ---------- */
function masterMeter(){const el=document.getElementById('mmeter');if(!el||!el.offsetParent||!ctx||!A.safeOut)return;
  if(!A.mAn){A.mAn=ctx.createAnalyser();A.mAn.fftSize=2048;A.safeOut.connect(A.mAn);A.mBuf=new Float32Array(2048);A.mPk=0}
  A.mAn.getFloatTimeDomainData(A.mBuf);let pk=0,sq=0;for(let i=0;i<2048;i++){const v=Math.abs(A.mBuf[i]);if(v>pk)pk=v;sq+=v*v}A.mPk=Math.max(pk,A.mPk*.8);
  const db=x=>x>1e-5?20*Math.log10(x):-99,bar=(v,max,col)=>'<span style="display:inline-block;vertical-align:middle;width:90px;height:7px;border-radius:4px;background:var(--rail);overflow:hidden;margin:0 6px"><span style="display:block;height:100%;width:'+Math.max(0,Math.min(100,v/max*100))+'%;background:'+col+'"></span></span>',
    lv=db(A.mPk),rms=db(Math.sqrt(sq/2048)),cr=-(A.comp.reduction||0),lr=A.tpl?-20*Math.log10(Math.max(1e-4,1-(A.tplGR||0))):-(A.lim.reduction||0);
  el.innerHTML='Output'+bar(lv+36,36,lv>-1?'#ff5b6e':'var(--hot)')+'<b>'+(lv<-60?'silent':lv.toFixed(1)+' dB')+'</b> peak · '+(rms<-60?'':rms.toFixed(0)+' dB average')+
    '<br>Glue'+bar(cr,12,'var(--l3)')+'<b>'+cr.toFixed(1)+' dB</b> held back<br>Limiter'+bar(lr,8,'#ff9f2e')+'<b>'+lr.toFixed(1)+' dB</b> held back'}
setInterval(masterMeter,120);
