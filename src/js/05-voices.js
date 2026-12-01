/* ---------- voices ---------- */
function arpIdx(i,pat,n){
  if(pat==='up')return i%n;
  if(pat==='down')return n-1-i%n;
  if(pat==='updn'){const p=Math.max(1,2*n-2),k=i%p;return k<n?k:p-k}
  if(pat==='spiral')return ((i>>1)+(i%2?2:0))%n;
  if(pat==='leap')return i%2?n-1-((i>>1)%n):(i>>1)%n;
  if(pat==='incl'){const p=2*n,k=i%p;return k<n?k:p-1-k}
  if(pat==='conv'){const k=i%n;return k%2?n-1-(k>>1):k>>1}
  if(pat==='thumb'){if(n<2)return 0;return i%2?1+((i>>1)%(n-1)):0}
  if(pat==='pat'){const PT=[0,2,1,3,0,3,2,4,0,2,4,1,3,1,2,5];return PT[i%16]%n}
  if(pat==='walk'){if(n<2)return 0;let d=Math.random()<.5?-1:1;if(arpW+d<0||arpW+d>n-1)d=-d;arpW=Math.max(0,Math.min(n-1,arpW+d));return arpW}
  if(pat==='rand')return (Math.random()*n)|0;
  return (h(i%32,7)*n)|0;
}
let arpW=0;
const arpNote=(i,pat)=>pool[arpIdx(i,pat,pool.length)];
function arpEvents(b,t,dur,rate){
  const sd=60/P.bpm/4,ev=[];
  if(rate==='8'){if(b%2===0)ev.push([t,sd*2])}
  else if(rate==='8sw'){if(b%4===0)ev.push([t,sd*8/3]);else if(b%4===2)ev.push([t+sd*2/3,sd*4/3])}
  else if(rate==='16')ev.push([t,dur]);
  else if(rate==='32')ev.push([t,dur/2],[t+dur/2,dur/2]);
  else if(b%2===0)for(let k=0;k<3;k++)ev.push([t+k*sd*2/3,sd*2/3]);
  return ev;
}
/* SPARK = AIR: a shimmering high layer over the chord (an octave above the top three lines, plus a fifth above the top one).
   It has no notes of its own: it fades in while on, glides along with the chords and fades out when you switch it off */
let spI=0,spV=[],stabAmt=0,lineArpI=0,lineArpOn=false,air=null;
function airTargets(){const top=IDX.slice().sort((a,b)=>LN[b].midi-LN[a].midi).slice(0,3);return [...top.map(i=>({i,o:12})),{i:top[0],o:19}]}
function sparkStep(s,t,sd){
  const want=on('spark');
  if(want&&!air){if(!A.spOut){A.spOut=ctx.createGain();A.spOut.gain.value=.5*2*P.mxS;A.spOut.connect(A.synth)}
    const out=ctx.createGain(),hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),dl=ctx.createDelay(1),dr=ctx.createDelay(1),pl=ctx.createStereoPanner(),pr=ctx.createStereoPanner(),wl=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain();
    hp.type='highpass';hp.frequency.value=700;lp.type='lowpass';lp.frequency.value=9000;lp.Q.value=.5;out.gain.setValueAtTime(0,t);out.gain.setTargetAtTime(1,t,.6);
    /* a slow chorus: two short wobbling delays, left and right */
    dl.delayTime.value=.013;dr.delayTime.value=.017;lfo.frequency.value=.23;lg.gain.value=.004;lfo.connect(lg);lg.connect(dl.delayTime);lg.connect(dr.delayTime);lfo.start(t);
    pl.pan.value=-.7;pr.pan.value=.7;wl.gain.value=.7;hp.connect(lp);lp.connect(out);lp.connect(dl);lp.connect(dr);dl.connect(pl);dr.connect(pr);pl.connect(wl);pr.connect(wl);wl.connect(out);out.connect(A.spOut);
    const vs=airTargets().map(({i,o},k)=>{const m=LN[i].midi+o,g=ctx.createGain(),tl=ctx.createOscillator(),tg=ctx.createGain(),os=[ctx.createOscillator(),ctx.createOscillator()];
      os[0].type='triangle';os[1].type='sine';os.forEach((x,j)=>{x.frequency.value=mtof(m);x.detune.value=(j?-6:6)+(k%2?3:-3);x.connect(g);x.start(t)});
      /* each voice swells softly at its own slow pace */
      tl.frequency.value=.11+k*.047;tg.gain.value=.035;tl.connect(tg);tg.connect(g.gain);tl.start(t);g.gain.value=k===3?.045:.07;g.connect(hp);return {i,o,os,g,tl,m}});
    air={out,vs,nodes:[out,hp,lp,dl,dr,pl,pr,wl,lfo,lg]};spV=[]}
  if(!want&&air){airOff(t);return}
  if(!air)return;
  /* follow the chord: glide to the lines' new notes, as smoothly as the chords glide */
  const tg=airTargets(),tc=Math.max(.05,glideSec()*.5);
  air.vs.forEach((v,k)=>{const n=tg[k],m=LN[n.i].midi+n.o;if(m!==v.m){v.m=m;v.i=n.i;v.os.forEach(x=>x.frequency.setTargetAtTime(mtof(m),t,tc))}});
}
function airOff(t){if(!air)return;const a=air;air=null;hold(a.out.gain,t);a.out.gain.setTargetAtTime(0,t,.5);
    setTimeout(()=>{a.vs.forEach(v=>{v.os.forEach(x=>{try{x.stop()}catch(e){}});try{v.tl.stop()}catch(e){};v.g.disconnect()});a.nodes.forEach(n=>{try{if(n.stop)n.stop()}catch(e){}try{n.disconnect()}catch(e){}})},3500)}
/* HOPS: short plucked notes that jump around the chord, in a loose repeating rhythm */
function hopStep(s,t,sd){
  if(!on('hops'))return;const j=s%32;if(h(j,31)>.34)return;
  const n=pool.length;let m=pool[(h(j,32)*n)|0]+(h(j,33)<.4?12:0);if(m>96)m-=12;
  hopHit(t,m,sd*.9,(h(j,34)-.5)*1.2);
}
/* bass you play yourself (bass mode on the strip, or the bass loop): the Reese plays your notes */
/* range zoom: Wide shows every note, Medium and Close show fewer, wider notes around the middle */
const zoomL=(l,z)=>{z=+z||0;if(!z)return l;const n=l.length,k=Math.min(n,Math.max(z===1?6:5,Math.round(n*(z===1?.66:.45)))),a=Math.round((n-k)/2);return l.slice(a,a+k)};
const leadLad=()=>zoomL(strumLad(),P.lzoom),bassLadZ=()=>zoomL(bassLad(),P.bzoom);
function bassLad(){const ch=chordAt(cur),root=(P.key+ch[0])%12,pcs=P.bfol==='key'?keyPcs():[0,...Q[ch[1]][1]].map(x=>(root+x)%12),l=[];for(let m=31;m<=55;m++)if(pcs.includes(m%12))l.push(m);return l}
function bassPlay(m,t,leg){if(!A.b1)return;pvN.push({t,m,k:'b'});if(pvN.length>80)pvN.shift();const f=mtof(m),tc=leg&&P.bglon!=='off'?Math.max(.03,bgl()):.004;bassEnv(t);[A.b1,A.b2].forEach(o=>o.frequency.setTargetAtTime(f,t,tc));A.b3.frequency.setTargetAtTime(f/2,t,tc);hold(A.ba.gain,t);A.ba.gain.setTargetAtTime(1,t,.006);trPush(TR.bass,t,m,tc)}
function bassStop(t){if(!A.ba)return;pvN.push({t,m:null,k:'b'});hold(A.ba.gain,t);A.ba.gain.setTargetAtTime(0,t,.05)}
const bassOwned=()=>bassLive!==null||bassSeg>=0;
/* call and response: a second voice answers the lead loop */
let respSeg=-1;
function respStep(s,b,t){if(!P.resp||P.resp==='off'||P.resp==='counter'||P.resp==='answer'||!(hook.st==='play'||hook.st==='dub')||s<hook.start){respSeg=-1;return}
  const sd=60/P.bpm/4,sh=P.resp==='harm'?0:16,o=((s-hook.start-sh)%hook.len+hook.len)%hook.len,rb=hook.rb[o];
  if(s-hook.start<sh){return}if(rb==null){respSeg=-1;return}const l=leadLad(),sg=Math.min(l.length-1,Math.floor(rb*l.length));if(sg===respSeg)return;respSeg=sg;
  const m=P.resp==='echo'?l[sg]+12:P.resp==='mirror'?l[l.length-1-sg]:l[Math.min(l.length-1,sg+2)];hopHit(t,m+(P.loct||0),sd*1.6,P.resp==='harm'?.4:-.4)}
/* mute and solo: Chords, Lead, Arp, Bass, Drums */
const MUTE={c:0,l:0,a:0,b:0,d:0};let SOLO=null,muteFromLoop=false;
let mT=0;
/* mutes in a loop: while recording or in Overdub, each mute change is stored at that step and plays back */
function muteRec(){if(muteFromLoop||!loop||!playing)return;if(!(loopSt==='rec'||(loopSt==='play'&&odub)))return;const o=((step-loop.start)%loop.len+loop.len)%loop.len;
  if(!loop.mev)loop.mev={0:loop.mu0||{m:{c:0,l:0,a:0,b:0,d:0},s:null}};loop.mev[o]={m:Object.assign({},MUTE),s:SOLO}}
function applyMute(){muteRec();if(!ctx||!A.muC)return;const t=ctx.currentTime,tc=mT?60/P.bpm*1.2:.015;mT=0;[['c',A.muC],['l',A.muL],['a',A.muA],['b',A.muB],['d',A.muD],['l',A.jzM]].forEach(([k,g])=>{if(!g)return;const v=SOLO?(SOLO===k?1:0):(MUTE[k]?0:1);hold(g.gain,t);g.gain.setTargetAtTime(v,t,tc)})}
/* gravity: how strongly each chord pulls after the one playing (shared notes, strong root moves) */
function pullOf(from,to){if(from===to)return 0;const a=chordAt(from),b=chordAt(to),ra=(P.key+a[0])%12,rb=(P.key+b[0])%12,pa=[0,...Q[a[1]][1]].map(x=>(ra+x)%12),pb=[0,...Q[b[1]][1]].map(x=>(rb+x)%12);
  const common=pb.filter(x=>pa.includes(x)).length,iv=(rb-ra+12)%12,move={5:1,7:.55,2:.5,10:.45,9:.4,3:.35,8:.35,4:.3,1:.45,11:.3,6:.15,0:0}[iv]||.2;
  return Math.max(0,Math.min(1,common*.12+move*.6+(a[1]==='alt'||a[1]==='b9'||a[1]==='d13'?(iv===5?.3:0):0)))}
/* parts: four snapshots of the whole jam (chord loop, lead and bass loops, locked moves, filter, mutes); a new one starts at the next bar */
const SC=(()=>{try{const a=JSON.parse(localStorage.getItem('gliss-scenes')||'null');if(Array.isArray(a)&&a.length===4)return a}catch(e){}return [null,null,null,null]})();let pendScene=-1,curScene=-1,scSaveMode=false,scCount=0;
const scSave=()=>{try{localStorage.setItem('gliss-scenes',JSON.stringify(SC))}catch(e){}};
const cp=x=>x==null?null:JSON.parse(JSON.stringify(x));
function sceneSave(i){if(SC[i])snapAll('saving over part '+'ABCD'[i]);const lp=h=>(h.st==='play'||h.st==='dub')?{len:h.len,rb:h.rb.slice(),full:!!h.full,auto:!!h.auto}:null;
  const keep=SC[i]?{name:SC[i].name,morph:SC[i].morph}:{};SC[i]={...keep,loop:loop&&loopSt==='play'?cp(loop):null,hook:lp(hook),hookB:lp(hookB),lat:Object.keys(latched).filter(k=>latched[k]),blite:!!P.blite,filt:P.filt,res:P.res,set:P.set,mute:Object.assign({},MUTE),solo:SOLO};scSave();curScene=i;buzz(15);say('Part '+'ABCD'[i]+' saved.');paint()}
function sceneApply(i,s,t){const X=SC[i];if(!X)return;curScene=i;
  if(X.loop){loop=cp(X.loop);loop.start=s;loopSt='play';lbank[lslot]=loop;undoSt=[];odub=false}else if(loopSt!=='off'){clearLoop();lbank[lslot]=null}
  [[hook,X.hook],[hookB,X.hookB]].forEach(([H,v])=>{if(v)Object.assign(H,{st:'play',start:s,len:v.len,rb:v.rb.slice(),closeAt:null,full:!!v.full,auto:!!v.auto});else Object.assign(H,{st:'off',rb:[],closeAt:null})});
  Object.keys(latched).forEach(k=>delete latched[k]);X.lat.forEach(k=>latched[k]=true);P.blite=X.blite;const f0=P.filt,r0=P.res;P.filt=X.filt;P.res=X.res;Object.assign(MUTE,X.mute);SOLO=X.solo;
  if(X.morph||P.smorph==='on'){const bar=60/P.bpm*4,T0=performance.now()+(t-ctx.currentTime)*1000,f1=X.filt,r1=X.res;P.filt=f0;P.res=r0;mT=1;const iv=setInterval(()=>{const k=Math.min(1,Math.max(0,(performance.now()-T0)/(bar*1000)));P.filt=f0+(f1-f0)*k;P.res=r0+(r1-r0)*k;applyMacros();if(k>=1)clearInterval(iv)},40)}
  const setChg=X.set!==P.set;P.set=X.set;
  uiQ.push({t,f:()=>{applyMacros();applyMute();momentsApply();UIR.forEach(f=>f());paint();if(setChg)build&&0;say('Part '+'ABCD'[i]+'.')}})}
/* global undo: a snapshot before each bigger change (a vibe or preset, an option, the beat grid, a loop or part action, loading) */
const UNDO=[];let undoT=0,undoL='';
function snapAll(label,soft){const now=Date.now();if(soft&&label===undoL&&now-undoT<3000)return;undoT=now;undoL=label;
  UNDO.push({label,P:JSON.parse(JSON.stringify(P)),lat:Object.keys(latched).filter(k=>latched[k]),hook:cp(hook),hookB:cp(hookB),hsL:cp(hsL),hsB:cp(hsB),lbank:cp([lbank[0],lbank[1]]),lslot,loop:loop&&loopSt==='play'?cp(loop):null,SC:cp(SC),MUTE:Object.assign({},MUTE),SOLO});
  if(UNDO.length>25)UNDO.shift();setTimeout(paint,0)}
function undoAll(){const u=UNDO.pop();if(!u){say('Nothing to undo.');return}const uni=P.uni;undoL='';
  Object.keys(P).forEach(k=>{if(!(k in u.P))delete P[k]});Object.assign(P,u.P);Object.keys(latched).forEach(k=>delete latched[k]);u.lat.forEach(k=>latched[k]=true);
  Object.assign(hook,u.hook);Object.assign(hookB,u.hookB);if(u.hsL){Object.assign(hsL,u.hsL);Object.assign(hsB,u.hsB)}if(hook.st==='off'&&ctx&&hookSeg>=0){strumEnd(ctx.currentTime);hookSeg=-1}if(hookB.st==='off'&&ctx&&bassSeg>=0){bassStop(ctx.currentTime);bassSeg=-1}
  lbank=u.lbank;lslot=u.lslot;if(u.loop){loop=u.loop;loop.start=step-(step%16);loopSt='play'}else if(loopSt==='play')clearLoop();
  SC.splice(0,4,...u.SC);scSave();Object.assign(MUTE,u.MUTE);SOLO=u.SOLO;
  if(ctx){applySound();applyLead();applyFx();applyArpSnd();applyMacros();momentsApply();applyMute();if(P.uni!==uni)buildLines();setChord(cur)}
  if(window.redrawGrid)redrawGrid();UIR.forEach(f=>f());save();paint();say('Undone: '+u.label+'.')}
/* the small extra voice: counter lines use its own saw sound; the note run before a chord borrows the arp sound you chose */
function hopHit(t,m,len,pv,as,vel=1){
  const f=mtof(m),w1=as?as.w1:'sawtooth',w2=as?as.w2:'triangle',cp=leadCap();if(A.h1.type!==w1)A.h1.type=w1;if(A.h2.type!==w2)A.h2.type=w2;
  A.h1.frequency.setValueAtTime(f,t);A.h2.frequency.setValueAtTime(as?f*Math.pow(2,as.d2/1200):f*2,t);A.h2g.gain.setTargetAtTime(as?as.g2:.6,t,.003);A.hf.Q.setTargetAtTime(as?(as.q||1.8):2.5,t,.003);
  if(as){const cut=(500+P.filt*1500)*as.br;A.hf.frequency.setTargetAtTime(Math.min(9000,cut*4,cp),t,.003);A.hf.frequency.setTargetAtTime(Math.min(cut,cp),t+.015,.11);
    A.ha.gain.setTargetAtTime(.95*(as.v||1)*vel,t,.002);A.ha.gain.setTargetAtTime(0,as.dec?t+.01:t+len,as.dec?Math.min(as.dec,len*1.5):Math.min(.09,len*.5))}
  else{A.hf.frequency.setTargetAtTime(Math.min(7000,cp),t,.002);A.hf.frequency.setTargetAtTime(Math.min(900,cp),t+.01,.09);
  A.ha.gain.setTargetAtTime(.95,t,.002);A.ha.gain.setTargetAtTime(0,t+len,Math.min(.09,len*.5))}
  A.hp.pan.setTargetAtTime(pv,t,.01);arpV.push({t,m});
}
/* something that announces the chord change, in the last quarter beat before it */
function leadIn(t,pi,arrive,n,force){
  let k=force||P.lin;if(k==='mix')k=['swell','run','dip'][chordN%3];
  if(k==='swell'){A.lin.gain.setTargetAtTime(.4,t,.03);A.lin.gain.setTargetAtTime(1.35,t+.07,arrive/3)}
  else if(k==='dip'){const sd=60/P.bpm/4;A.lin.gain.setTargetAtTime(0,t+Math.max(0,arrive-sd*1.2),.012)}
  else if(k==='casc'){const ch=chordAt(pi),root=(P.key+ch[0])%12,tn=[0,...Q[ch[1]][1]].map(x=>(root+x)%12),lad=[];for(let m=60;m<=96;m++)if(tn.includes(m%12))lad.push(m);
    const cnt=Math.min(lad.length,Math.max(5,n*2+2));for(let i=0;i<cnt;i++)pluck(lad[lad.length-1-i]+(P.loct||0),t+i*arrive/cnt,.75-i*.03)}
  else if(k==='run'){const ch=chordAt(pi),root=(P.key+ch[0])%12,tn=[0,...Q[ch[1]][1]].map(x=>(root+x)%12),lad=[];
    for(let m=55;m<=91;m++)if(tn.includes(m%12))lad.push(m);
    /* no two runs alike: the direction follows where the chord is going, and the shape, the rhythm and the length change from chord to chord */
    const iv=((ch[0]-chordAt(cur)[0])%12+12)%12,up=iv===0?chordN%2===0:iv<=6,shape=(chordN*7+pi*3)%5,rh=(chordN+pi)%3;
    let cnt=Math.max(2,n*2),t0=0;if(shape===3&&cnt>=4){cnt=Math.ceil(cnt/2);t0=arrive/2}
    const pos=[];for(let i=0;i<cnt;i++)pos.push(shape===1?Math.floor(i/2)+(i%2?2:0):shape===2?i*2:i);
    if(shape===4&&cnt>=3){pos[cnt-2]=pos[cnt-1]+1}
    const last=pos[cnt-1],ti=Math.max(0,lad.findIndex(m=>m>=72)),as=ASND[P.asnd]||ASND.saw,span=arrive-t0;
    for(let i=0;i<cnt;i++){const rel=pos[i]-last,ix=Math.max(0,Math.min(lad.length-1,up?ti+rel:ti-rel)),u=i/cnt,
      tt=t+t0+span*(rh===1?Math.pow(u,.72):rh===2&&i%2?u+.28/cnt:u),vel=.6+.4*(i+1)/cnt;
      hopHit(tt,lad[ix],span/cnt*.8,(up?1:-1)*(u-.5)*.9,as,vel)}}
}
/* arp sounds: wave pair, second voice tuning and level, brightness, and how the note dies away (0 = held for the step) */
const ASND={saw:{w1:'sawtooth',w2:'sawtooth',d2:12,g2:.5,br:1,dec:0,v:1},pluck:{w1:'sawtooth',w2:'square',d2:-1200,g2:.35,br:1.6,dec:.07,v:1.4},
  bell:{w1:'sine',w2:'sine',d2:1902,g2:.45,br:4,dec:.32,v:1.25},glass:{w1:'triangle',w2:'triangle',d2:7,g2:.8,br:2.5,dec:.16,v:1.2},
  soft:{w1:'triangle',w2:'sine',d2:1200,g2:.3,br:.7,dec:.24,v:1.3},acid:{w1:'sawtooth',w2:'square',d2:0,g2:.35,br:2.2,dec:.12,v:1.05,q:9},
  marimba:{w1:'sine',w2:'sine',d2:2356,g2:.22,br:.6,dec:.09,v:1.45},chip:{w1:'square',w2:'square',d2:1200,g2:.25,br:6,dec:0,v:.8},
  harp:{w1:'triangle',w2:'sawtooth',d2:1200,g2:.18,br:1.3,dec:.45,v:1.4},wobble:{w1:'sawtooth',w2:'sawtooth',d2:10,g2:.6,br:1,dec:0,v:1,q:7,wob:1},
  /* supersaw pluck (bright and short), kalimba (soft, woody), glass pluck (clean FM-like), vocal blip (a small 'ah' from a ringing filter) */
  ssaw:{w1:'sawtooth',w2:'sawtooth',d2:24,g2:.95,br:2.6,dec:.1,v:1.05},kalimba:{w1:'sine',w2:'sine',d2:3102,g2:.14,br:.9,dec:.2,v:1.45},
  gpluck:{w1:'sine',w2:'triangle',d2:2400,g2:.5,br:6,dec:.12,v:1.2},vblip:{w1:'sawtooth',w2:'square',d2:5,g2:.4,br:1.1,dec:.1,v:.95,q:11}};
function applyArpSnd(){if(!ctx)return;const a=ASND[P.asnd]||ASND.saw;A.a1.type=a.w1;A.a2.type=a.w2;A.a2.detune.setValueAtTime(a.d2,ctx.currentTime);A.a2g.gain.setTargetAtTime(a.g2,ctx.currentTime,.02);A.af.Q.setTargetAtTime(a.q||1.8,ctx.currentTime,.02)}
function arpHit(t,m,len,slide,vel){
  const as=ASND[P.asnd]||ASND.saw,f=mtof(m),cut=(500+P.filt*1500)*as.br;
  if(slide){A.a1.frequency.setTargetAtTime(f,t,.035);A.a2.frequency.setTargetAtTime(f,t,.035)}
  else{A.a1.frequency.setValueAtTime(f,t);A.a2.frequency.setValueAtTime(f,t)}
  const cp=leadCap();A.af.frequency.setTargetAtTime(Math.min(9000,cut*4,cp),t,.003);A.af.frequency.setTargetAtTime(Math.min(cut,cp),t+.015,.11);if(as.wob){A.af.frequency.setTargetAtTime(Math.min(cut*3.5,cp),t+len*.35,.025);A.af.frequency.setTargetAtTime(Math.min(cut,cp),t+len*.6,.05)}
  if(as.dec){A.aa.gain.setTargetAtTime(vel*.9*as.v,t,.002);A.aa.gain.setTargetAtTime(0,t+.01,Math.min(as.dec,len*1.5))}
  else{A.aa.gain.setTargetAtTime(vel*.9,t,.003);A.aa.gain.setTargetAtTime(0,t+len,.06)}
  arpPan=-arpPan;A.ap.pan.setTargetAtTime(arpPan*.3,t,.01);arpV.push({t,m});
}
const A2S={soft:{w:'triangle',f:1800,q:.7,d:.28,v:.32},pluck:{w:'sawtooth',f:2600,q:2,d:.14,v:.24},bell:{w:'sine',f:9000,q:.5,d:.5,v:.34,fm:3.5},chip:{w:'square',f:5000,q:.5,d:.09,v:.16},marimba:{w:'sine',f:4000,q:.5,d:.12,v:.4,fm:4},
  ssaw:{w:'sawtooth',f:5200,q:1,d:.1,v:.2},kalimba:{w:'sine',f:4000,q:.5,d:.2,v:.4,fm:6.2},gpluck:{w:'triangle',f:8000,q:.5,d:.12,v:.3,fm:2},vblip:{w:'sawtooth',f:1300,q:10,d:.1,v:.2}};
function arp2Step(b,t,dur){
  if(!on('arp2')||!pool.length)return;const sd=60/P.bpm/4,r=P.a2rate||'8',ev=[];
  if(r==='4'){if(b%4===0)ev.push([t,sd*4])}else if(r==='8'){if(b%2===0)ev.push([t,sd*2])}else if(r==='16')ev.push([t,dur]);else if(b%2===0)for(let k=0;k<3;k++)ev.push([t+k*sd*2/3,sd*2/3]);
  const base=pool.filter(m=>m<pool[0]+12),sh=P.a2oct==='low'?-12:P.a2oct==='high'?12:0,lad=[...base,...base.map(m=>m+12)].map(m=>m+sh);
  for(const [tt,d] of ev){let m=lad[arpIdx(arp2I++,P.a2pat||'updn',lad.length)];if(m>100)m-=12;if(m<38)m+=12;
    const S=A2S[P.a2snd]||A2S.soft,f=mtof(m),o=ctx.createOscillator(),fl=ctx.createBiquadFilter(),g=ctx.createGain(),pn=ctx.createStereoPanner();o.type=S.w;o.frequency.value=f;
    let md=null;if(S.fm){md=ctx.createOscillator();const mg=ctx.createGain();md.frequency.value=f*S.fm;mg.gain.setValueAtTime(f*1.2,tt);mg.gain.exponentialRampToValueAtTime(f*.03,tt+.4);md.connect(mg);mg.connect(o.frequency);md.start(tt);md.stop(tt+1.2)}
    fl.type='lowpass';fl.Q.value=S.q;fl.frequency.setValueAtTime(Math.min(S.f,leadCap()),tt);fl.frequency.setTargetAtTime(Math.min(S.f*.4,leadCap()),tt+.01,S.d);
    g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(S.v,tt+.004);g.gain.setTargetAtTime(0,tt+Math.min(d*.6,.06),S.d);pn.pan.value=(arp2I%2?.45:-.45);
    o.connect(fl);fl.connect(g);g.connect(pn);pn.connect(A.mxA);o.start(tt);o.stop(tt+S.d*6+.1);arpV.push({t:tt,m})}
}
function arpStep(b,t,dur){
  if(!on('arp'))return;
  const ev=arpEvents(b,t,dur,P.arate);
  for(const [tt,d] of ev){
    const [ap,al]=String(P.apat).split(':'),i0=arpI++,i=+al?i0%+al:i0;let m=arpNote(i,ap);if(leadBusy()&&m>76)m-=12;
    if(m>98)m-=24;
    const ac=P.aacc||'off',b16=Math.round((tt-t)/dur)+b,ACC=[1,0,0,1,0,0,1,0,1,0,0,1,0,1,0,0],RAT=[0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,1];
    const vel=(ac==='acc'||ac==='both')?(ACC[b16%16]?1.3:.72):1;
    const ch=+(P.achance||100);if(ch<100&&b16%4!==0&&Math.random()*100>ch)continue;
    const gt=P.agate||'normal',gl={short:.3,normal:.7,long:1,legato:1.08}[gt]||.7,sl=gt==='legato';
    if((ac==='rat'||ac==='both')&&RAT[b16%16]){arpHit(tt,m,d*.33,false,vel);arpHit(tt+d/2,m,d*.33,false,vel*.85)}else arpHit(tt,m,d*gl,sl,vel);
  }
}
function kick(t,kv=1){drumV.push({t,k:0});const hv=(.93+Math.random()*.1)*kv;const K0=KIT(),tu=Math.pow(2,(P.dkt||0)*5/12),K=Object.assign({},K0,{k0:K0.k0*tu,k1:K0.k1*tu,kl:K0.kl*Math.pow(2,((P.dkl??.5)-.5)*2)}),o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(K.k0*2.4,t);o.frequency.exponentialRampToValueAtTime(K.k0,t+.007);o.frequency.exponentialRampToValueAtTime(K.k1,t+K.kd);
  g.gain.setValueAtTime(K.kv*hv,t);g.gain.exponentialRampToValueAtTime(.001,t+K.kl);o.connect(g);g.connect(A.drum);o.start(t);o.stop(t+K.kl+.03);
  /* sub layer for weight and a short click for punch */
  const sb=ctx.createOscillator(),sg=ctx.createGain();sb.type='sine';sb.frequency.setValueAtTime(K.k1*1.15,t);sb.frequency.exponentialRampToValueAtTime(K.k1*.9,t+K.kl*1.3);
  sg.gain.setValueAtTime(0,t);sg.gain.linearRampToValueAtTime(.45*K.kv*hv,t+.006);sg.gain.exponentialRampToValueAtTime(.001,t+K.kl*1.4);sb.connect(sg);sg.connect(A.drum);sb.start(t);sb.stop(t+K.kl*1.4+.03);
  noiseHit(t,'highpass',3000,(K.kc||.12)*hv,.012);if(K.kp)noiseHit(t,'bandpass',K.kp,.3*hv,.018)}
function noiseHit(t,type,f,v,dec,dst){const s=ctx.createBufferSource();s.buffer=A.noise;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=f;
  const g=ctx.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dec);s.connect(fl);fl.connect(g);g.connect(dst||A.drum);
  s.start(t,Math.random()*.5);s.stop(t+dec+.02)}
/* closed hat: metallic (six square waves through a band-pass, like the classic machines) or noise for the softer kits */
const HATR=[2,3,4.16,5.43,6.79,8.21];
function hatBank(){if(A.hb)return A.hb;const bp=ctx.createBiquadFilter(),hp=ctx.createBiquadFilter(),gc=ctx.createGain(),go=ctx.createGain();bp.type='bandpass';bp.frequency.value=10200;bp.Q.value=.9;hp.type='highpass';hp.frequency.value=7200;
  gc.gain.value=0;go.gain.value=0;const os=HATR.map(r=>{const o=ctx.createOscillator();o.type='square';o.frequency.value=40*r;o.connect(bp);o.start();return o});bp.connect(hp);gc.connect(A.drum);go.connect(A.drum);return A.hb={os,hp,gc,go,on:false,last:0}}
/* the bank is unplugged after a few silent seconds, so it costs nothing while no hats play */
function hatIdle(t){const B=A.hb;if(B&&B.on&&t-B.last>3){try{B.hp.disconnect()}catch(e){}B.on=false}}
function hat(t,v,dec,open){const K=KIT(),lf=.86+Math.random()*.3;if(!K.mh||ecoOn()){noiseHit(t,'highpass',K.hf*lf,v,dec);return}
  const B=hatBank(),g=open?B.go:B.gc,m=K.k0>200?1.08:1;B.last=t;if(!B.on){B.hp.connect(B.gc);B.hp.connect(B.go);B.on=true}
  B.os.forEach((o,k)=>o.frequency.setValueAtTime(40*HATR[k]*m,t));if(!open)B.hp.frequency.setValueAtTime(7200*lf,t);g.gain.setTargetAtTime(v*2.7,t,.0012);g.gain.setTargetAtTime(0,t+.004,Math.max(.006,dec*.2));return g}
/* open hat (a closed hat cuts it short, like a real one) and a short tuned perc click */
let ohG=null,breathT=null,dissolve=false;
function openHat(t,v=1){drumV.push({t,k:2});const K=KIT();if(K.mh&&!ecoOn()){const g=hat(t,.2*K.hv*v*.8,.3,true);ohG={g,t};return}const s=ctx.createBufferSource();s.buffer=A.noise;const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=K.hf*.8;const g=ctx.createGain();
  g.gain.setValueAtTime(.2*K.hv*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.36);s.connect(f);f.connect(g);g.connect(A.drum);s.start(t,Math.random()*.5);s.stop(t+.4);ohG={g,t}}
function chokeOH(t){if(ohG&&t>ohG.t+.01){try{ohG.g.gain.cancelScheduledValues(t);ohG.g.gain.setTargetAtTime(0,t,.01)}catch(e){}ohG=null}}
function perc(t,v=1){drumV.push({t,k:3});const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(940,t);o.frequency.exponentialRampToValueAtTime(640,t+.05);
  g.gain.setValueAtTime(.3*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g);g.connect(A.drum);o.start(t);o.stop(t+.11);noiseHit(t,'bandpass',2700,.1*v,.014)}
/* a fill you ask for: hold Beat and the drums roll into the next bar */
let fillReq=null;
function fillGo(){if(!playing)return;const s0=step;let to=Math.ceil((s0+1)/16)*16;if(to-s0<6)to+=16;fillReq={from:s0,to};buzz(12)}
const curGrid=()=>(P.bvar!=='0'&&P.gridB&&barN%(+P.bvar)===0)?P.gridB:P.grid;
/* snare layer: a clap or a rim click on top of the main hits (not on ghost notes) */
function snLayer(t,v,K,D){const ly=!P.dsl||P.dsl==='kit'?K.ly:P.dsl;if(!ly||ly==='off'||v<.45*K.sv||ecoOn())return;
  if(ly==='clap'){noiseHit(t,'bandpass',1250,.26*v,.016,D);noiseHit(t+.011,'bandpass',1250,.26*v,.016,D);noiseHit(t+.022,'bandpass',1250,.34*v,.11,D)}
  else{const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(1750,t);o.frequency.exponentialRampToValueAtTime(820,t+.02);g.gain.setValueAtTime(.3*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.045);o.connect(g);g.connect(D);o.start(t);o.stop(t+.06);noiseHit(t,'bandpass',3200,.16*v,.012,D)}}
function snare(t,v=1){drumV.push({t,k:1});const K=KIT(),D=A.snB||A.drum;v*=K.sv*(.9+Math.random()*.14);snLayer(t,v,K,D);if(K.st){const o2=ctx.createOscillator(),g2=ctx.createGain();o2.type='sine';o2.frequency.setValueAtTime(K.st*2.1,t);o2.frequency.exponentialRampToValueAtTime(K.st*1.6,t+.03);g2.gain.setValueAtTime(.22*v,t);g2.gain.exponentialRampToValueAtTime(.001,t+.07);o2.connect(g2);g2.connect(D);o2.start(t);o2.stop(t+.08)}noiseHit(t,'bandpass',K.sf,.7*v,K.sl,D);noiseHit(t,'highpass',6500,.28*v,K.sl*.6,D);if(K.rm)noiseHit(t+.012,'bandpass',1500,.2*v,K.rm,D);
  if(K.sb&&!ecoOn()){const o3=ctx.createOscillator(),g3=ctx.createGain();o3.type='sine';o3.frequency.setValueAtTime(K.st*1.25,t);o3.frequency.exponentialRampToValueAtTime(K.st,t+.04);g3.gain.setValueAtTime(.32*v,t);g3.gain.exponentialRampToValueAtTime(.001,t+.16);o3.connect(g3);g3.connect(D);o3.start(t);o3.stop(t+.18)}if(!K.st)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=K.st;
  g.gain.setValueAtTime(.5*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g);g.connect(D);o.start(t);o.stop(t+.1)}


/* ---------- the sample slot: one short sound of your own, on the SMP row of the beat grid ----------
   Kept small on purpose: mono, 11 kHz, 8-bit, at most 1.5 seconds (about 16 kB, stored on this device). */
const SMP={raw:null,buf:null},SMP_SR=11025,SMP_MAX=1.5;
function smpStore(){try{if(!SMP.raw){localStorage.removeItem('gliss-smp');return}let b='';for(let i=0;i<SMP.raw.length;i++)b+=String.fromCharCode(SMP.raw[i]+128);localStorage.setItem('gliss-smp',btoa(b))}catch(e){}}
function smpRestore(){try{const s=localStorage.getItem('gliss-smp');if(!s)return;const b=atob(s),a=new Int8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i)-128;SMP.raw=a;SMP.buf=null}catch(e){}}
smpRestore();
/* any recording or file becomes the small format: mono, silence at the start cut off, as loud as it goes */
function smpFrom(au){const n=au.length,m=new Float32Array(n);for(let c=0;c<au.numberOfChannels;c++){const d=au.getChannelData(c);for(let i=0;i<n;i++)m[i]+=d[i]/au.numberOfChannels}
  let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(m[i]));if(pk<.003)return false;
  let st=0;while(st<n&&Math.abs(m[st])<pk*.06)st++;st=Math.max(0,st-Math.round(au.sampleRate*.004));
  const step=au.sampleRate/SMP_SR,len=Math.min(Math.floor((n-st)/step),Math.round(SMP_MAX*SMP_SR)),o=new Int8Array(len);
  for(let i=0;i<len;i++){const p=st+i*step,i0=Math.floor(p),v=(m[i0]+(m[Math.min(n-1,i0+1)]-m[i0])*(p-i0))/pk*.92;o[i]=Math.max(-127,Math.min(127,Math.round(v*127)))}
  SMP.raw=o;SMP.buf=null;P.smpA=0;P.smpB=1;smpStore();return true}
/* played back with each stored value held (no smoothing): that is the gritty old-sampler sound */
function smpBuf(){if(!SMP.raw||!ctx)return null;if(!SMP.buf){const r=ctx.sampleRate/SMP_SR,n=Math.floor(SMP.raw.length*r),b=ctx.createBuffer(1,Math.max(1,n),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=SMP.raw[Math.min(SMP.raw.length-1,Math.floor(i/r))]/127;SMP.buf=b}return SMP.buf}
function smpHit(t,v=1){const b=smpBuf();if(!b)return;drumV.push({t,k:3});const a=Math.min(P.smpA,P.smpB-.02),off=Math.max(0,a)*b.duration,dur=Math.max(.02,(P.smpB-Math.max(0,a))*b.duration),rate=Math.pow(2,(P.smpTune||0)/12),out=dur/rate;
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6*v,t+.002);g.gain.setValueAtTime(.6*v,t+Math.max(.004,out-.012));g.gain.linearRampToValueAtTime(0,t+out);
  s.connect(g);g.connect(A.drum);s.start(t,off,dur);s.stop(t+out+.02)}

/* the count-in click: a clear, pitched tick that goes straight to your ears (never into a WAV recording), higher on the "one" */
function recClick(t,hi,v){if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(hi?1760:1175,t);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.0008,t+(hi?.11:.07));o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.14)}

/* ---------- one bassline: the bass loop ----------
   The bassline is always the bass loop on the Play page. A vibe (or the bass row on the Beat tab, or a ready-made pattern)
   fills it automatically, as if someone had played it in; record on the bass strip and your take replaces it;
   delete your loop and the automatic one comes back. Automatic notes are stored as "root / fifth / octave + length",
   so they follow every chord exactly. */
function bassGen(){const N=P.bvar&&P.bvar!=='0'?Math.min(8,+P.bvar):1,len=16*N,rb=new Array(len).fill(null),pat=P.bpat||'grid';
  for(let k=0;k<N;k++){const pB=N>1&&k===N-1,o=k*16,put=(b,iv,l)=>{rb[o+b]={iv,len:l}};
    if(pat==='grid'){const G=pB&&P.gridB?P.gridB:P.grid,row=(G&&G.b)||[];if(!row.some(x=>x))put(0,0,16);
      else for(let b=0;b<16;b++){const v=row[b];if(!v)continue;let n=1;while(n<4&&!row[(b+n)%16])n++;put(b,[0,0,7,12][v],n*.9)}}
    else if(pat==='gate'){for(let b=0;b<16;b++)if(b%4!==0)put(b,pB&&b>=13?12:pB&&b>=9?7:b===14?12:0,.55)}
    else if(pat==='gal'){for(let b=0;b<16;b++)if(b%4!==1)put(b,pB&&b>=14?12:pB&&b>=10?7:b===15?12:0,b%4===0?.8:.5)}
    else if(pat==='pulse'){for(let b=0;b<16;b+=2)put(b,pB&&b===14?12:pB&&b===12?7:0,1.1);if(pB)put(15,12,.6)}
    else if(pat==='off'){for(let b=2;b<16;b+=4)put(b,pB&&b===14?12:pB&&b===10?7:0,1.4);if(pB)put(12,7,.9)}
    else{put(0,0,pB?8:16);if(pB){put(8,7,4);put(12,12,4)}}}
  return {len,rb}}
function bassHit(t,e){const sd=60/P.bpm/4,m=bassM+e.iv,ff=mtof(m),bt=bgl();[A.b1,A.b2].forEach(o=>o.frequency.setTargetAtTime(ff,t,bt));A.b3.frequency.setTargetAtTime(ff/2,t,bt);bassEnv(t);trPush(TR.bass,t,m,.006);
  pvN.push({t,m,k:'b'});if(pvN.length>80)pvN.shift();hold(A.ba.gain,t);A.ba.gain.setTargetAtTime(1,t,.004);A.ba.gain.setTargetAtTime(0,t+e.len*sd,.012)}
/* keep the automatic loop in step with the settings; only touches the loop while it is automatic or empty */
var bassSig='';
function bassAutoSync(){if(hookB.st==='arm'||hookB.st==='rec'||hookB.wait||hookB.first)return;if(hookB.st!=='off'&&!hookB.auto)return;
  const sig=[P.bpat,P.bvar,P.grid&&P.grid.b&&P.grid.b.join(''),P.gridB&&P.gridB.b&&P.gridB.b.join('')].join('|');
  if(hookB.st==='off'||sig!==bassSig){bassSig=sig;const g=bassGen(),keep=hookB.st==='play'&&hookB.auto;Object.assign(hookB,{st:'play',auto:true,start:keep?hookB.start:0,len:g.len,rb:g.rb,full:false,closeAt:null})}}
