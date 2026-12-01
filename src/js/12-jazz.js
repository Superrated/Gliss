
/* ---------- JAZZ HANDS: hold it and a soft piano plays jazz licks ----------
   Nothing is recorded or copied: every lick is built on the spot from a few shapes jazz players use
   (chord-tone runs, notes that circle a target from above and below, chromatic steps, quick scale runs, triplet turns).
   Each lick is built backwards from its last note, a strong note (3rd or 7th) of the NEXT chord, and lands on the chord change.
   Style (Smooth, Bebop, Blues), sound and range: Play › Lead › Sound ▾ › Jazz. */
var JZ={ph:null,until:-1,last:-1,from:-1,nx:-1,prev:''};

/* the notes that fit a chord: a scale picked from the chord type */
function jzScale(q,blues){
  if(blues)return [0,3,5,6,7,10].concat(isMinQ(q)||q==='hdim'?[]:[4]);
  return ({m9:[0,2,3,5,7,9,10],m11:[0,2,3,5,7,9,10],min:[0,2,3,5,7,9,10],m7:[0,2,3,5,7,9,10],m6:[0,2,3,5,7,9,10],mM:[0,2,3,5,7,9,11],
    hdim:[0,1,3,5,6,8,10],d13:[0,2,4,5,7,9,10],sus:[0,2,4,5,7,9,10],alt:[0,1,3,4,6,8,10],b9:[0,1,3,4,6,7,9,10],
    lyd:[0,2,4,6,7,9,11],aug:[0,2,4,6,8,9,11],quart:[0,2,3,5,7,9,10]})[q]||[0,2,4,5,7,9,11]}
function jzChord(i){const c=chordAt(i),r=(P.key+c[0])%12,iv=Q[c[1]][1].map(x=>x%12);
  const tones=[...new Set([0,...iv])].map(x=>(r+x)%12),guide=iv.filter(x=>[3,4,10,11].includes(x)).map(x=>(r+x)%12);
  return {r,q:c[1],tones,guide:guide.length?guide:tones,scale:jzScale(c[1],P.jzs==='blues').map(x=>(r+x)%12)}}
/* the nearest note at or above (dir 1) / below (dir -1) m whose pitch class is in the list */
function jzNear(m,pcs,dir){for(let d=1;d<13;d++){const n=m+d*dir;if(pcs.includes(((n%12)+12)%12))return n}return m+dir*2}
const jzPick=w=>{let s=0;for(const k in w)s+=w[k];let r=Math.random()*s;for(const k in w){r-=w[k];if(r<=0)return k}return Object.keys(w)[0]};

/* build the notes before x, walking backwards: each shape returns the notes that lead into x (in time order) */
function jzCell(x,C,N,dir,st){const up=dir>0;
  const k=jzPick(st==='bebop'?{encl:3,chrU:1.2,chrD:1.3,scale:2,arp:1.5,turn:1}:st==='blues'?{rep:2.2,scale:3,chrD:1.8,arp:1,encl:.8}:{scale:3.2,arp:3,encl:1.2,chrD:.5,rep:.6});
  if(k==='encl'){const a=jzNear(x,C.scale,1);return [a,x-1]}
  if(k==='chrU')return [x+2,x+1];
  if(k==='chrD')return [x-2,x-1];
  if(k==='rep')return [x,jzNear(x,C.scale,up?1:-1)];
  if(k==='turn'){const a=jzNear(x,C.scale,1),b=jzNear(x,C.scale,-1);return [x,a,x,b]}
  if(k==='arp'){const o=[];let m=x;for(let i=0;i<3;i++){m=jzNear(m,C.tones,up?1:-1);o.unshift(m)}return o}
  const o=[];let m=x;const n=3+(Math.random()*2|0);for(let i=0;i<n;i++){m=jzNear(m,C.scale,up?1:-1);o.unshift(m)}return o}

/* plan one lick: from now (step s) to the next chord change */
function jzPlan(s){
  const st=P.jzs||'smooth',ctr={low:62,mid:69,high:76}[P.jzr]||69;let T=-1,nx=cur;
  if(queued>=0){nx=queued;if(qAt>=0)T=qAt;else{const q={bar:16,'2bar':32,beat:4,now:1}[P.quant]||16;T=s+(((q-(s%q))%q)||q)}}
  else if(loop&&loopSt==='play'&&loop.ev.length){const rel=((s-loop.start)%loop.len+loop.len)%loop.len;
    for(let d=1;d<=32&&T<0;d++){const e=loop.ev.find(x=>x.o===(rel+d)%loop.len);if(e){T=s+d;nx=e.pad}}}
  if(T<0||T-s>20){T=s+(16-s%16);nx=cur}
  if(T-s<5){JZ.until=T;return}
  /* how long the lick is: Smooth and Blues leave room, Bebop runs */
  const room=T-s,len=st==='bebop'?Math.min(room,12+(Math.random()*5|0)):Math.min(room,st==='blues'?6+(Math.random()*5|0):5+(Math.random()*6|0));
  let start=T-len;if(start%2)start++;const n=(T-start)/2;if(n<2){JZ.until=T;return}
  const C=jzChord(cur>=0&&cur<=6?cur:0),Nc=jzChord(nx>=0&&nx<=6?nx:cur);
  /* the landing note: a 3rd or 7th of the next chord, near where the last lick ended */
  const aim=JZ.last>0?JZ.last+(Math.random()*8-4):ctr+(Math.random()*6-3);let x=-1,bd=99;
  for(let m=ctr-10;m<=ctr+12;m++)if(Nc.guide.includes(m%12)&&Math.abs(m-aim)<bd){bd=Math.abs(m-aim);x=m}
  /* walk backwards from the landing note, shape by shape, turning back toward the middle of the range */
  let notes=[],y=x;
  while(notes.length<n){const dir=y>ctr+5?-1:y<ctr-5?1:(Math.random()<.5?1:-1),c=jzCell(y,C,Nc,dir,st);notes=c.concat(notes);y=c[0];
    if(y>ctr+14||y<ctr-12){notes=notes.map(m=>m+(y>ctr?-12:12));y+=y>ctr?-12:12}}
  notes=notes.slice(notes.length-n);
  /* rhythm: swung 8ths; Smooth and Blues leave gaps and hold some notes, Bebop adds triplets */
  const sw=st==='smooth'?.45:.67,ev=[];
  for(let k=0;k<n;k++){const pos=start+2*k,off=(pos%4)===2;let p=pos+(off?sw:0),v=.62+Math.random()*.22+(off&&st==='bebop'?.1:0);
    if(k<n-2&&st!=='bebop'&&Math.random()<(st==='smooth'?.3:.22))continue;
    if(k===0&&st==='bebop'&&!off&&Math.random()<.5)continue;
    if(Math.random()<.13)v*=.55;
    ev.push({p,m:notes[k],v,grace:st==='blues'&&Math.random()<.3})}
  if(st==='bebop')for(let k=ev.length-3;k>=0;k--){const a=ev[k],b=ev[k+1];if(b&&b.p-a.p<2.9&&Math.floor(a.p)%4===0&&Math.random()<.22){const mid=(a.m+b.m)/2|0;
    a.p0=a.p;ev.splice(k+1,0,{p:a.p+4/3,m:mid===a.m?a.m+1:mid,v:a.v*.85});b.p=a.p+8/3;k--}}
  ev.push({p:T+(Math.random()<.3?-.25:0),m:x,v:.86,land:true});
  for(let i=0;i<ev.length;i++){const nxp=i+1<ev.length?ev[i+1].p:ev[i].p+(st==='bebop'?4:6);ev[i].len=Math.max(.6,Math.min(ev[i].land?8:3,(nxp-ev[i].p)*(st==='smooth'?.98:.85)))}
  JZ.ph=ev;JZ.from=cur;JZ.nx=nx;JZ.last=x;
  JZ.until=T+(st==='bebop'?2+(Math.random()*3|0):st==='blues'?4+(Math.random()*5|0):6+(Math.random()*5|0))}

/* each step: play what is due, plan the next lick when the last one is done */
function jzStep(s,t,sd){
  if(!on('jazz')){JZ.ph=null;JZ.until=-1;return}
  if(JZ.ph&&cur!==JZ.from&&cur!==JZ.nx)JZ.ph=null;
  if(!JZ.ph&&s>=JZ.until)jzPlan(s);
  if(!JZ.ph)return;
  JZ.ph.forEach(e=>{if(e.p>=s&&e.p<s+1){const tt=t+(e.p-s)*sd+(Math.random()-.5)*.008;
    if(e.grace)jzNote(Math.max(t,tt-.045),e.m-1,.05,e.v*.6);jzNote(tt,e.m,e.len*sd,e.v)}});
  if(!JZ.ph.some(e=>e.p>=s+1))JZ.ph=null}

/* the three sounds: a soft electric piano, a vibraphone-like bell, a breathy reed */
function jzBus(){if(A.jzO)return A.jzO;A.jzO=ctx.createGain();A.jzO.gain.value=1;A.jzM=ctx.createGain();A.jzM.gain.value=1;A.jzO.connect(A.jzM);A.jzM.connect(A.synth);
  if(A.rIn){A.jzR=ctx.createGain();A.jzR.gain.value=.3;A.jzM.connect(A.jzR);A.jzR.connect(A.rIn)}applyMute();return A.jzO}
function jzNote(t,m,dur,v){if(!ctx)return;const out=jzBus(),f=mtof(m),snd=P.jzv||'piano',lv=v*(P.mxJ??.5)*2,g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.connect(g);g.connect(out);
  jzV.push({t,m,d:dur});const end=t+dur;let stopAt;
  if(snd==='reed'){const o=ctx.createOscillator(),o2=ctx.createOscillator(),og=ctx.createGain(),vb=ctx.createOscillator(),vg=ctx.createGain();o.type='sawtooth';o2.type='square';o.frequency.value=f;o2.frequency.value=f*1.002;og.gain.value=.5;
    vb.frequency.value=5.2;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.006,t+Math.min(.5,dur*.8));vb.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);
    o.connect(lp);o2.connect(og);og.connect(lp);lp.Q.value=1.2;lp.frequency.setValueAtTime(500,t);lp.frequency.linearRampToValueAtTime(900+v*1800,t+.05);lp.frequency.setTargetAtTime(800+v*900,t+.06,.2);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2*lv,t+.03);g.gain.setTargetAtTime(.15*lv,t+.05,.15);g.gain.setTargetAtTime(0,end,.05);stopAt=end+.3;
    noiseHit(t,'bandpass',1800,.03*lv,.06,g);[o,o2,vb].forEach(x=>{x.start(t);x.stop(stopAt)})}
  else{const vib=snd==='vibes',o=ctx.createOscillator(),o2=ctx.createOscillator(),g2=ctx.createGain(),md=ctx.createOscillator(),mg=ctx.createGain();o.type='sine';o2.type='sine';
    o.frequency.value=f;o2.frequency.value=f*(vib?4:2);md.frequency.value=f*(vib?3.5:1);
    /* a short FM ping at the start gives the piano its soft bark, the bars their strike */
    mg.gain.setValueAtTime(f*(vib?.9:1.6)*(.5+v*.6),t);mg.gain.setTargetAtTime(0,t,vib?.02:.06);md.connect(mg);mg.connect(o.frequency);
    g2.gain.setValueAtTime(vib?.22:.18,t);g2.gain.setTargetAtTime(0,t,vib?.12:.35);o.connect(lp);o2.connect(g2);g2.connect(lp);
    lp.frequency.value=vib?6000:1800+v*2600;const dec=vib?1.4:.75,pk=(vib?.2:.24)*lv;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+.004);g.gain.setTargetAtTime(pk*.25,t+.01,dec);g.gain.setTargetAtTime(0,end,vib?.35:.12);stopAt=end+(vib?1.6:.7);
    if(vib){const tr=ctx.createOscillator(),tg=ctx.createGain(),tg2=ctx.createGain();tr.frequency.value=5.5;tg.gain.value=.25;tg2.gain.value=.75;tr.connect(tg);g.disconnect();g.connect(tg2);tg.connect(tg2.gain);tg2.connect(out);tr.start(t);tr.stop(stopAt)}
    [o,o2,md].forEach(x=>{x.start(t);x.stop(stopAt)})}
  setTimeout(()=>{try{g.disconnect()}catch(e){}},(stopAt-ctx.currentTime)*1000+200)}
