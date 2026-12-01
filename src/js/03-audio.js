/* ---------- audio graph ---------- */
function init(){
  ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:P.lat==='steady'?'playback':ecoOn()?'balanced':'interactive'});perfInit();
  const g=(v=1)=>{const n=ctx.createGain();n.gain.value=v;return n};
  const osc=(type,f)=>{const o=ctx.createOscillator();o.type=type;o.frequency.value=f;o.start();return o};
  const lp=(f,q)=>{const b=ctx.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.Q.value=q;return b};
  const pan=v=>{const p=ctx.createStereoPanner();p.pan.value=v;return p};
  A.master=g(.5);A.shape=ctx.createWaveShaper();A.shape.oversample='4x';const cv=new Float32Array(4096);
  /* the curve covers four times the old range: the same gentle warmth at normal levels, soft saturation instead of clipping on big peaks */
  for(let i=0;i<4096;i++){const x=(i/2047.5-1)*4;cv[i]=Math.tanh(1.5*x)/Math.tanh(1.5)}A.shape.curve=cv;A.shPre=g(.25);
  A.comp=ctx.createDynamicsCompressor();A.comp.threshold.value=-16;A.comp.ratio.value=2.5;A.comp.attack.value=.015;A.comp.release.value=.2;A.comp.knee.value=6;
  A.lim=ctx.createDynamicsCompressor();A.lim.threshold.value=-1.5;A.lim.ratio.value=20;A.lim.attack.value=.001;A.lim.release.value=.08;A.lim.knee.value=0;
  const bq=(type,f,gn,q)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;if(gn!==undefined)b.gain.value=gn;if(q!==undefined)b.Q.value=q;return b};
  A.mLC=bq('highpass',25,undefined,.7);A.mLo=bq('lowshelf',90,2);A.mHi=bq('highshelf',9500,2.5);A.mkup=g(1.3);
  A.vol=g(P.vol);A.tD=ctx.createDelay(.1);A.tD.delayTime.value=0;A.tLP=lp(20000,.5);A.master.connect(A.tD);A.tD.connect(A.tLP);A.tLP.connect(A.mLC);A.mLC.connect(A.mLo);A.mPr=bq('peaking',2800,2,.8);A.mLo.connect(A.mPr);A.mPr.connect(A.mHi);
  /* exciter: the mids, driven into soft distortion, give new harmonics; only those above 2.5 kHz are added back (edge, not loudness) */
  {const h1=bq('highpass',900,undefined,.7),sh=ctx.createWaveShaper(),c=new Float32Array(2048);for(let i=0;i<2048;i++){const x=(i/1023.5-1)*3;c[i]=Math.tanh(x)-x/3*.0}sh.curve=c;sh.oversample='2x';const pre=g(3),h2=bq('highpass',2500,undefined,.7),h3=bq('highpass',2500,undefined,.7);A.exc=g(0);A.mLo.connect(h1);h1.connect(pre);pre.connect(sh);sh.connect(h2);h2.connect(h3);h3.connect(A.exc);A.exc.connect(A.mHi)}{const l1=bq('lowpass',120,undefined,-3.01),l2=bq('lowpass',120,undefined,-3.01),h1=bq('highpass',120,undefined,-3.01),h2=bq('highpass',120,undefined,-3.01);A.xSum=g(1);A.loMono=g(1);A.loMono.channelCount=1;A.loMono.channelCountMode='explicit';A.loSt=g(0);A.mHi.connect(l1);l1.connect(l2);l2.connect(A.loMono);l2.connect(A.loSt);A.loMono.connect(A.xSum);A.loSt.connect(A.xSum);A.mHi.connect(h1);h1.connect(h2);h2.connect(A.xSum);A.xSum.connect(A.shPre);A.shPre.connect(A.shape)}A.shape.connect(A.comp);
  {const w=osc('sine',.55),f=osc('sine',6.3);A.tW=g(0);A.tF=g(0);w.connect(A.tW);f.connect(A.tF);A.tW.connect(A.tD.delayTime);A.tF.connect(A.tD.delayTime);
   const nb=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   const ns=ctx.createBufferSource();ns.buffer=nb;ns.loop=true;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=3500;A.tH=g(0);ns.connect(hp);hp.connect(A.tH);A.tH.connect(A.comp);ns.start()}A.comp.connect(A.mkup);A.mkup.connect(A.lim);A.lim.connect(A.vol);
  /* last safety: anything above -0.4 dB is rounded off softly, so nothing ever clips at the output */
  A.safe=ctx.createWaveShaper();{const n=4096,c=new Float32Array(n),k=.955;for(let i=0;i<n;i++){const x=(i/2047.5-1)*2,a=Math.abs(x);c[i]=Math.sign(x)*(a<k?a:k+(1-k)*Math.tanh((a-k)/(1-k)))*.995}A.safe.curve=c;A.safe.oversample='none'}A.safeIn=g(.5);A.safeOut=g(1);A.vol.connect(A.safeIn);A.safeIn.connect(A.safe);A.safe.connect(A.safeOut);A.safeOut.connect(ctx.destination);
  A.bkX=g(1);A.bkX.connect(A.master);A.bend=ctx.createConstantSource();A.bend.offset.value=0;A.bend.start();A.grv=ctx.createConstantSource();A.grv.offset.value=0;A.grv.start();A.scC=ctx.createConstantSource();A.scC.offset.value=0;A.scC.start();
  /* synth bus: lines + arp + counter line go through the big low-pass, then delay and reverb */
  A.synth=g(1);A.f1=lp(18000,.7);A.f2=lp(18000,1.2);A.sOut=g(.55);
  A.fr=lp(16000,2);A.fc=lp(18000,1.5);A.ldF=lp(18000,.7);A.ldHP=ctx.createBiquadFilter();A.ldHP.type='highpass';A.ldHP.frequency.value=170;A.ldHP.Q.value=.6;A.ldF.connect(A.ldHP);A.ldHP.connect(A.synth);A.strum=g(.7);A.muL=g(1);A.strum.connect(A.muL);A.ltone=lp(16000,.7);A.eqLh=ctx.createBiquadFilter();A.eqLh.type='highpass';A.eqLh.frequency.value=20;A.eqLs=ctx.createBiquadFilter();A.eqLs.type='highshelf';A.eqLs.frequency.value=3000;A.eqLs.gain.value=0;A.muL.connect(A.eqLh);A.eqLh.connect(A.ltone);A.ltone.connect(A.eqLs);A.eqLs.connect(A.ldF);A.ldS=g(0);A.ldD=ctx.createDelay(2);A.ldFb=g(.35);A.ldDk=lp(3200,.6);A.ltone.connect(A.ldS);A.ldS.connect(A.ldD);A.ldD.connect(A.ldDk);A.ldDk.connect(A.ldFb);A.ldFb.connect(A.ldD);A.ldDk.connect(A.ldHP);A.stB=ctx.createConstantSource();A.stB.offset.value=0;A.stB.start();A.scL=ctx.createConstantSource();A.scL.offset.value=0;A.scL.start();{const L=A.L={o1:osc('sawtooth',440),o2:osc('sawtooth',440),g2:g(1),f:lp(2000,2),a:g(0),pb:ctx.createConstantSource(),vib:osc('sine',5.6),vg:g(0),on:false};
    L.pb.offset.value=0;L.pb.start();L.o1.connect(L.f);L.o2.connect(L.g2);L.g2.connect(L.f);L.o3=osc('sawtooth',880);L.g3=g(0);L.o3.connect(L.g3);L.g3.connect(L.f);const lo=g(.34);L.a._to=lo;L.lfo=ctx.createOscillator();L.lfo.type='sine';L.lfo.frequency.value=1;L.lfg=ctx.createGain();L.lfg.gain.value=0;L.lfo.connect(L.lfg);L.lfg.connect(L.f.frequency);L.lfo.start();L.fm1=ctx.createBiquadFilter();L.fm1.type='peaking';L.fm1.frequency.value=700;L.fm1.Q.value=4;L.fm1.gain.value=0;L.fm2=ctx.createBiquadFilter();L.fm2.type='peaking';L.fm2.frequency.value=1150;L.fm2.Q.value=5;L.fm2.gain.value=0;
    {const nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;const ns=ctx.createBufferSource();ns.buffer=nb;ns.loop=true;L.nf=ctx.createBiquadFilter();L.nf.type='bandpass';L.nf.Q.value=1.3;L.nf.frequency.value=1200;L.ng=g(0);ns.connect(L.nf);L.nf.connect(L.ng);L.ng.connect(L.f);ns.start()}
    L.f.connect(L.fm1);L.fm1.connect(L.fm2);L.fm2.connect(L.a);L.a.connect(lo);lo.connect(A.strum);
    L.vib.connect(L.vg);[L.o1,L.o2,L.o3].forEach(o=>{L.vg.connect(o.detune);L.pb.connect(o.detune);A.bend.connect(o.detune);A.stB.connect(o.detune);A.scL.connect(o.detune)})}
  A.sv=[];A.svVib=g(0);{const vl=osc('sine',5.2);vl.connect(A.svVib)}for(let i=0;i<10;i++){const o=osc('triangle',440),gg=g(0);o.connect(gg);gg.connect(A.strum);A.svVib.connect(o.detune);A.stB.connect(o.detune);A.scL.connect(o.detune);A.sv.push({o,g:gg})}
  A.bkS=g(1);A.synth.connect(A.bkS);A.bkS.connect(A.f1);A.f1.connect(A.f2);A.f2.connect(A.fr);A.fr.connect(A.fc);A.mud=ctx.createBiquadFilter();A.mud.type='peaking';A.mud.frequency.value=300;A.mud.Q.value=.9;A.mud.gain.value=-3;A.fc.connect(A.mud);A.mud.connect(A.sOut);
  /* life: the main filter drifts very slowly up and down, so held chords never sound frozen */
  {const lfo=osc('sine',.055),lg=g(110);lfo.connect(lg);lg.connect(A.f1.detune);lg.connect(A.f2.detune)}A.sOut.connect(A.master);
  /* ensemble: two slowly wobbling short delays, left and right, mixed under the dry chords */
  {A.eW=g(0);A.fc.connect(A.eW);const dl=ctx.createDelay(.05),dr=ctx.createDelay(.05);dl.delayTime.value=.009;dr.delayTime.value=.011;
   const lf=osc('sine',.62),lf2=osc('sine',.93);A.eD=g(0);A.eD2=g(0);const inv=g(-1);lf.connect(A.eD);lf2.connect(A.eD2);A.eD.connect(dl.delayTime);A.eD.connect(inv);inv.connect(dr.delayTime);A.eD2.connect(dr.delayTime);
   const pl=pan(-.85),pr=pan(.85);A.eW.connect(dl);A.eW.connect(dr);dl.connect(pl);dr.connect(pr);pl.connect(A.sOut);pr.connect(A.sOut)}
  A.dIn=g(0);A.dL=ctx.createDelay(2);A.dR=ctx.createDelay(2);A.fb=g(.4);const dlp=lp(3200,.5),pL=pan(-.7),pR=pan(.7);
  const dHP=ctx.createBiquadFilter();dHP.type='highpass';dHP.frequency.value=220;A.sOut.connect(A.dIn);A.dIn.connect(dHP);dHP.connect(A.dL);A.dkD=g(1);A.dkD.connect(A.master);A.dL.connect(pL);pL.connect(A.dkD);A.dL.connect(A.dR);A.dR.connect(pR);pR.connect(A.dkD);A.dLP=dlp;
  A.dR.connect(dlp);dlp.connect(A.fb);A.fb.connect(A.dL);{const w=osc('sine',.9);A.dWob=g(0);w.connect(A.dWob);A.dWob.connect(A.dL.delayTime);A.dWob.connect(A.dR.delayTime)}
  A.rIn=g(0);const conv=ctx.createConvolver();A.conv=conv;
  conv.buffer=rvbIR();A.irEco=ecoOn()+'|'+(P.rvb||'hall');
  const rHP=ctx.createBiquadFilter();rHP.type='highpass';rHP.frequency.value=280;const rLP=ctx.createBiquadFilter();rLP.type='lowpass';rLP.frequency.value=7500;
  A.sOut.connect(A.rIn);A.rIn.connect(rHP);rHP.connect(conv);A.rHP=rHP;A.dkR=g(1);A.rLP=rLP;conv.connect(rLP);rLP.connect(A.dkR);A.dkR.connect(A.master);
  /* chord lines: gate -> chorus -> pump */
  A.lineBus=g(.9);A.gate=g(1);A.pumpG=g(1);
  const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=130;hp.Q.value=.6;
  const air=ctx.createBiquadFilter();air.type='highshelf';air.frequency.value=5500;air.gain.value=1.2;
  A.lineBus.connect(hp);hp.connect(air);air.connect(A.gate);
  /* per line: your finger bend, the random drift, and a vibrato that only opens during drift */
  A.lowBus=g(1);A.lowDk=g(1);A.lowBus.connect(A.lowDk);A.lowDk.connect(A.gate);
  A.lb=[];A.ld=[];A.lvg=[];A.lvo=[];A.lfk=[];A.lbl=[];
  for(let i=0;i<NL;i++){A.lfk.push((()=>{const c=ctx.createConstantSource();c.offset.value=0;c.start();return c})());A.lbl.push((()=>{const c=ctx.createConstantSource();c.offset.value=0;c.start();return c})());
    const cs=()=>{const c=ctx.createConstantSource();c.offset.value=0;c.start();return c};
    A.lb.push(cs());A.ld.push(cs());const v=osc('sine',4.6+.55*i),vg2=g(0);v.connect(vg2);A.lvg.push(vg2);A.lvo.push(v)}
  A.lin=g(1);A.cm=g(1);A.sf=lp(18000,.6);A.gate.connect(A.sf);/* stabs send a little of themselves into the reverb, so they are tight but not dry */A.stabS=g(0);A.sf.connect(A.stabS);A.stabS.connect(A.conv);A.sf.connect(A.pumpG);A.pumpG.connect(A.cm);A.stk=g(1);A.stkF=lp(18000,.5);A.trem=pan(0);A.cm.connect(A.stk);A.stk.connect(A.stkF);A.stkF.connect(A.trem);A.trg=g(1);A.trem.connect(A.trg);A.trg.connect(A.lin);{A.trl=osc('sine',4);A.trd=g(0);A.trl.connect(A.trd);A.trd.connect(A.trg.gain)}A.muC=g(1);A.lin.connect(A.muC);A.eqCh=bq('highpass',20,undefined,.7);A.eqCs=bq('highshelf',3000,0);A.muC.connect(A.eqCh);A.eqCh.connect(A.eqCs);A.dis=g(1);A.brDk=g(1);A.eqCs.connect(A.dis);A.dis.connect(A.brDk);A.brDk.connect(A.synth);
  {const lf=osc('sine',4.6);A.tremD=g(0);lf.connect(A.tremD);A.tremD.connect(A.trem.pan)}
  /* throws: the chords (only while you hold the button) go into a long dub echo or a big reverb wash */
  {/* the throws take the synth after the filter pad, so they match what you hear */
   A.thE=g(0);A.thW=g(0);A.fc.connect(A.thE);A.fc.connect(A.thW);
   /* wash: a soft, dark and wide reverb send */
   const wl=lp(5000,.5),wh=ctx.createBiquadFilter();wh.type='highpass';wh.frequency.value=350;A.thW.connect(wh);wh.connect(wl);wl.connect(A.rHP);
   /* echo: dotted-eighth ping-pong; every repeat gets darker and thinner, with a slight wobble like a tape echo */
   const eL=ctx.createDelay(3),eR=ctx.createDelay(3),fb=g(.5),hp=ctx.createBiquadFilter(),dk=lp(1800,.6),fh=ctx.createBiquadFilter(),pl=pan(-.7),pr=pan(.7),out=g(.75);
   hp.type='highpass';hp.frequency.value=300;fh.type='highpass';fh.frequency.value=380;
   A.thE.connect(hp);hp.connect(eL);eL.connect(pl);eL.connect(eR);eR.connect(pr);pl.connect(out);pr.connect(out);out.connect(A.master);
   eR.connect(dk);dk.connect(fh);fh.connect(fb);fb.connect(eL);
   const wob=osc('sine',.35),wg=g(.0012);wob.connect(wg);wg.connect(eL.delayTime);wg.connect(eR.delayTime);A.thEL=eL;A.thER=eR}
  const cw=g(.45);A.cw=cw;cw.connect(A.pumpG);
  [[.011,.31,-.8],[.017,.43,.8]].forEach(([dt,rate,pv])=>{const d=ctx.createDelay(.1);d.delayTime.value=dt;const l=osc('sine',rate),lg=g(.003),p=pan(pv);
    l.connect(lg);lg.connect(d.delayTime);A.sf.connect(d);d.connect(p);p.connect(cw)});
  /* reese bass */
  A.b1=osc('sawtooth',55);A.b2=osc('sawtooth',55);A.b3=osc('sine',27.5);A.bf=lp(520,3);A.ba=g(0);A.bp=g(1);const bo=g(.27),sub=g(.75);
  A.b1.connect(A.bf);A.b2.connect(A.bf);A.b3.connect(sub);sub.connect(A.ba);A.bsubG=sub;A.ba.connect(A.bp);A.bp.connect(bo);A.muB=g(1);bo.connect(A.muB);A.muB.connect(A.bkX);A.bo=bo;
  A.bsh=ctx.createWaveShaper();A.bsh.oversample='2x';A.bf.connect(A.bsh);A.bsh.connect(A.ba);  const bl=osc('sine',.19),blg=g(180);bl.connect(blg);blg.connect(A.bf.frequency);A.bl=bl;A.blg=blg;
  /* arp */
  A.a1=osc('sawtooth',440);A.a2=osc('sawtooth',440);A.a2.detune.value=12;A.af=lp(1500,1.8);A.aa=g(0);A.ap=pan(0);const ao=g(.42),a2g=g(.5);A.a2g=a2g;
  A.a1.connect(A.af);A.a2.connect(a2g);a2g.connect(A.af);A.af.connect(A.aa);A.aa.connect(A.ap);A.mxA=g(1);A.muA=g(1);A.mxA.connect(A.muA);A.eqAh=bq('highpass',20,undefined,.7);A.eqAs=bq('highshelf',3000,0);A.dkA=g(1);A.muA.connect(A.eqAh);A.eqAh.connect(A.eqAs);A.eqAs.connect(A.dkA);A.dkA.connect(A.ldF);A.ap.connect(ao);ao.connect(A.mxA);
  A.h1=osc('sawtooth',440);A.h2=osc('triangle',880);A.hf=lp(2200,2.5);A.ha=g(0);A.hp=pan(0);const ho=g(.5),h2g=g(.6);A.h2g=h2g;
  A.h1.connect(A.hf);A.h2.connect(h2g);h2g.connect(A.hf);A.hf.connect(A.ha);A.ha.connect(A.hp);A.hp.connect(ho);ho.connect(A.mxA);
  [A.h1,A.h2].forEach(o=>A.bend.connect(o.detune));
  /* counter line */
  A.c1=osc('triangle',440);A.c2=osc('sawtooth',440);A.c2.detune.value=11;A.cf=lp(2600,1);A.ca=g(0);const co=g(.5),c2g=g(.22);A.ca._to=co;A.c2g=c2g;
  A.c1.connect(A.cf);A.c2.connect(c2g);c2g.connect(A.cf);A.cf.connect(A.ca);A.ca.connect(co);const coHP=ctx.createBiquadFilter();coHP.type='highpass';coHP.frequency.value=150;co.connect(coHP);coHP.connect(A.synth);A.co=co;
  A.r1=osc('sawtooth',440);A.r2=osc('sawtooth',440);A.r2.detune.value=14;A.rf=lp(3200,1.5);A.ra=g(0);const ro=g(.42);A.ra._to=ro;
  A.r1.connect(A.rf);A.r2.connect(A.rf);A.rf.connect(A.ra);A.ra.connect(ro);ro.connect(A.synth);
  const vib=osc('sine',5.2),vg=g(8);vib.connect(vg);
  [A.b1,A.b2,A.b3,A.a1,A.a2,A.c1,A.c2,A.r1,A.r2].forEach(o=>A.bend.connect(o.detune));[A.c1,A.c2,A.r1,A.r2].forEach(o=>vg.connect(o.detune));
  A.rz=ctx.createBufferSource();A.rzf=ctx.createBiquadFilter();A.rzf.type='bandpass';A.rzf.Q.value=1.2;A.rzg=g(0);
  /* drums */
  A.drum=g(.75);A.muD=g(1);A.dSat=ctx.createWaveShaper();{const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=Math.tanh(1.8*x)/Math.tanh(1.8)}A.dSat.curve=c}A.dSat.oversample='2x';A.drum.connect(A.dSat);
  /* snare and clap pass a small bus that also feeds a short room, so the kit sits in one space */
  A.snB=g(1);A.snB.connect(A.drum);A.dRoom=ctx.createConvolver();{const n=Math.round(ctx.sampleRate*.3),ir=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const x=i/ctx.sampleRate;lp+=((Math.random()*2-1)-lp)*.55;d[i]=lp*Math.exp(-x/.065)*(x<.004?x/.004:1)}}A.dRoom.buffer=ir}
  A.dRmS=g(0);A.snB.connect(A.dRmS);A.dRmS.connect(A.dRoom);A.dRoom.connect(A.drum);A.dCr=-1;A.dSat.connect(A.muD);A.muD.connect(A.bkX);
  A.noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const nd=A.noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  A.rz.buffer=A.noise;A.rz.loop=true;A.rz.connect(A.rzf);A.rzf.connect(A.rzg);A.rzg.connect(A.sOut);A.rz.start();
  applyLead();buildLines();applyMacros();applyFx();applyArpSnd();
  vSleepInit();setTimeout(()=>egCont(+(P.energy??42)),50);
}
/* idle voices sleep: a voice that has been silent for a few seconds is unplugged, so the phone does not compute it.
   Any request to make it sound (a gain going above zero) plugs it back in first, so no note is ever lost */
const VS=[];
function vReg(from,to){const v={from,to,on:true,last:0};VS.push(v);const P2=from.gain;
  ['setTargetAtTime','setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime'].forEach(m=>{const f=P2[m].bind(P2);P2[m]=(x,...a)=>{if(x>1e-4){v.last=ctx.currentTime;if(!v.on){try{from.connect(to)}catch(e){}v.on=true}}return f(x,...a)}});
  const f2=P2.setValueCurveAtTime&&P2.setValueCurveAtTime.bind(P2);if(f2)P2.setValueCurveAtTime=(c,...a)=>{v.last=ctx.currentTime;if(!v.on){try{from.connect(to)}catch(e){}v.on=true}return f2(c,...a)}}
function vSleepInit(){if(VS.length)return;
  vReg(A.L.a,A.L.a._to);A.sv.forEach(V=>vReg(V.g,A.strum));vReg(A.aa,A.ap);vReg(A.ha,A.hp);vReg(A.ra,A.ra._to);vReg(A.ca,A.ca._to);vReg(A.ba,A.bp);
  setInterval(()=>{if(!ctx)return;const now=ctx.currentTime;VS.forEach(v=>{if(v.on&&now-v.last>2.5&&v.from.gain.value<1e-4){try{v.from.disconnect(v.to)}catch(e){}v.on=false}})},500)}
window.vSleepInfo=()=>VS.filter(v=>v.on).length+'/'+VS.length+' awake';
function buildLines(){
  if(!ctx)return;const t=ctx.currentTime;
  LN.forEach((L,i)=>{
    const U=ecoOn()?Math.min(P.uni|0,3):P.uni|0,ext=[A.bend,A.lb[i],A.ld[i],A.lvg[i],A.lfk[i],A.grv,A.scC],N=L.low?Math.min(U,3):U;
    if(L.nodes){const o=L.nodes;hold(o.vg.gain,t);o.vg.gain.setTargetAtTime(0,t+.01,.09);ext.forEach(n=>{try{n.disconnect(o.sum)}catch(e){}});o.oscs.forEach(x=>{try{A.lbl[i].disconnect(x.bg)}catch(e){}});
      setTimeout(()=>{o.all.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}})},800)}
    const pitch=ctx.createConstantSource();pitch.offset.value=L.c;pitch.start();
    const sum=ctx.createGain();pitch.connect(sum);ext.forEach(n=>n.connect(sum));
    const lfo=ctx.createOscillator();lfo.frequency.value=.11+.07*i;lfo.start();const lg=ctx.createGain();lg.gain.value=0;lfo.connect(lg);lg.connect(sum);
    /* per line: on/off gain -> its own filter (brightness) -> its own pulse gain */
    const vg=ctx.createGain();vg.gain.value=0;const lf=ctx.createBiquadFilter();lf.type='lowpass';lf.frequency.value=13000;lf.Q.value=P.lq||.8;
    const pg=ctx.createGain(),mg=ctx.createGain();vg.connect(lf);lf.connect(pg);pg.connect(mg);mg.connect(L.low?A.lowBus:A.lineBus);
    let sg=null;if(!L.low){const so=ctx.createOscillator();so.type='triangle';so.frequency.value=880;sum.connect(so.detune);sg=ctx.createGain();sg.gain.value=0;so.connect(sg);sg.connect(vg);so.start();var shimNodes=[so,sg]}
    const oscs=[],all=[pitch,sum,lfo,lg,vg,lf,pg];
    for(let k=0;k<N;k++){
      let pos=N===1?0:k/(N-1)*2-1;pos=Math.sign(pos)*Math.pow(Math.abs(pos),1.4);
      const o=ctx.createOscillator();if(P.pw&&keyWave(P.pw))o.setPeriodicWave(keyWave(P.pw));else o.type=P.wave;o.frequency.value=440;sum.connect(o.detune);
      const bg=ctx.createGain();bg.gain.value=0;A.lbl[i].connect(bg);bg.connect(o.detune);
      const og=ctx.createGain();og.gain.value=(pos===0?1:.78)*(L.low?.6:.45)/Math.sqrt(N);
      const p=ctx.createStereoPanner();p.pan.value=L.low?pos*.2:Math.max(-1,Math.min(1,pos*.95+(i-1.5)*.14));
      o.connect(og);og.connect(p);p.connect(vg);o.start(t+Math.random()*.03);
      oscs.push({o,pos,bg});all.push(o,og,p,bg);
    }
    all.push(mg);if(sg)all.push(...shimNodes);
    L.nodes={pitch,sum,lg,vg,lf,pg,mg,sg,oscs,all};
    if(playing)vg.gain.setTargetAtTime(1,t+.01,.09);
  });
  applyDetune();applyVary(t);
}
/* VARY buttons that change which notes sound: Low keeps the two bass notes and one middle note; Shimmer doubles the top two an octave up */
const upRank=()=>[0,1,2,3].sort((x,y)=>LN[x].midi-LN[y].midi);
const duckF=[1,1,1,1,1,1];let leadM=null,leadT=0;
const lineLevel=i=>(!on('low')||i>=4||i===upRank()[0]?1:0)*duckF[i];
/* room for the lead: the top chord note dips a little, and chord notes a step away from the lead note get quiet */
function leadRoom(m,t){if(!ctx||!LN[0]||!LN[0].nodes)return;const up=[0,1,2,3],top=up.reduce((a,b)=>LN[b].midi>LN[a].midi?b:a,0);
  for(let i=0;i<6;i++){let f=1;if(m!=null&&i<4){const d=Math.abs(LN[i].midi-m),pc=Math.min(d%12,12-d%12);if(i===top)f=.7;if((pc===1||pc===2)&&d<=14)f=.35}duckF[i]=f}
  applyVary(t)}
const leadBusy=()=>leadM!=null||hook.st==='play'||hook.st==='dub';
function applyVary(t,stagger){
  if(!ctx||!LN[0].nodes)return;const ur=upRank(),order=IDX.slice().sort((x,y)=>LN[x].midi-LN[y].midi),sd=60/P.bpm/4;
  LN.forEach((L,i)=>{const lv=lineLevel(i),g=L.nodes.mg.gain,r=order.indexOf(i);
    if(stagger&&r>0&&lv){g.setTargetAtTime(0,t,.012);g.setTargetAtTime(lv,t+r*sd*2,.03)}else g.setTargetAtTime(lv,t,.12);
    if(L.nodes.sg)L.nodes.sg.gain.setTargetAtTime(on('shim')&&(i===ur[3]||i===ur[2])?.16:0,t,.15)});
}
function applyDetune(){
  if(!ctx)return;const t=ctx.currentTime,sm=on('smear'),cents=P.det*34*(sm?3.5:1)+(sm?14:0),drift=P.det*6+(sm?55:0);
  LN.forEach(L=>{if(!L.nodes)return;const m=L.low?.18:1;L.nodes.oscs.forEach(x=>{x.o.detune.setTargetAtTime(x.pos*cents*m,t,.09);x.bg.gain.setTargetAtTime(x.pos*P.bloom*26*m,t,.09)});L.nodes.lg.gain.setTargetAtTime(drift*m,t,.12)});
  const rd=(10+P.det*26)*({sub:0,acid:0,pluck:.3,wobble:.5}[P.bsnd]??1);A.b1.detune.setTargetAtTime(-rd,t,.1);A.b2.detune.setTargetAtTime(rd,t,.1);
}
/* one pulse cycle on a parameter: swell up, fall away, or up and down */
function shape(p,a,b,kind,t,len,ex){
  const e=t+len-.004,r=(v,tt)=>ex?p.exponentialRampToValueAtTime(v,tt):p.linearRampToValueAtTime(v,tt);
  p.setValueAtTime(a,t);
  if(kind==='up'){r(b,e-.012);r(a,e)}else if(kind==='down'){r(b,t+Math.min(.012,len*.1));r(a,e)}else{r(b,t+len/2);r(a,e)}
}
const PPER={slow:[32,16,32,16,32,16],med:[8,4,16,4,16,8],fast:[4,2,8,2,8,4]};
let varKey='';
function pulseStep(b,t,sd,s){
  const D=P.pulse,vs=on('vswell'),vp=on('vpulse'),key=(vs?'s':'')+(vp?'p':'')+(on('low')?'l':'')+(on('soft')?'f':'')+(stabAmt>.5?'b':'')+'f'+flav(cur),ur=upRank();
  const fv=flav(cur),top=2200*Math.pow(6,P.chd)*(.42+.58*(P.bright||1))*(on('low')?.3:1)*(on('soft')?.3:1)*(fv>0?1.6:fv<0?.4:1);
  /* when a variation switches, drop the shapes already scheduled so the change is heard right away */
  if(key!==varKey){varKey=key;IDX.forEach(i=>{const n=LN[i].nodes;[n.pg.gain,n.lf.frequency,A.lbl[i].offset].forEach(p=>hold(p,t));
    n.pg.gain.setTargetAtTime(1,t,.05);n.lf.frequency.setTargetAtTime(top,t,.05);A.lbl[i].offset.setTargetAtTime(0,t,.05)})}
  IDX.forEach(i=>{
    const n=LN[i].nodes;let per=PPER[P.prate][i],dep=D*(1-stabAmt),kind=P.pshape==='mix'?['up','down','tri'][(i+chordN)%3]:P.pshape;
    if(vs||vp){
      const pul=vp&&(i===ur[3]||i===ur[2]),swl=vs&&(i===(chordN%4)||i===((chordN+2)%4));
      if(pul){per=2;dep=.8;kind='down'}else if(swl){per=16;dep=.85;kind='tri'}else return;   /* every other note holds still */
    }
    if(s%per)return;
    if(dep<=.01){if(b===0){n.pg.gain.setTargetAtTime(1,t,.03);n.lf.frequency.setTargetAtTime(top,t,.03);A.lbl[i].offset.setTargetAtTime(0,t,.03)}return}
    const len=per*sd;
    shape(n.pg.gain,1-dep*.9,1,kind,t,len,false);shape(n.lf.frequency,top*Math.pow(.04,dep),top,kind,t,len,true);shape(A.lbl[i].offset,0,1,kind,t,len,false);
  });
}
const KW={};function keyWave(n){if(KW[n])return KW[n];if(!ctx)return null;
  const H={ep:[0,1,.42,.16,.07,.04,.02,.035,.01,.008,.006,.012,0,.006],glass:[0,1,.5,.32,.12,.17,.05,.07,.1,.03,.04,.02,.03],reed:[0,1,.18,.42,.1,.24,.06,.13,.03,.07,.02,.04],
    /* FM piano: a clean body plus the small metallic 'tine' far up (the 14th partial) that gives the classic 80s electric-piano ring */
    dx:[0,1,.55,.26,.12,.07,.035,.02,.012,.006,0,0,0,0,.075,0,.02],
    /* choir: the 2nd to 6th partials raised, roughly where an 'aah' vowel sits */
    choir:[0,1,.95,.8,.5,.34,.4,.22,.13,.09,.06,.04,.03,.02]}[n];if(!H)return null;
  const re=new Float32Array(H.length),im=new Float32Array(H);return KW[n]=ctx.createPeriodicWave(re,im)}
function applySound(){const d=SOUNDS[P.snd][1];['strike','dec','trem','soft','pw','lv'].forEach(k=>delete P[k]);Object.assign(P,d);buildLines();
  if(ctx){const t=ctx.currentTime;A.tremD.gain.setTargetAtTime(d.trem||0,t,.1);hold(A.stk.gain,t);A.stk.gain.setTargetAtTime((d.strike?.8:1)*(d.lv||1),t,.1);hold(A.stkF.frequency,t);A.stkF.frequency.setTargetAtTime(d.strike?4200:18000,t,.1)}}
/* each new chord: keys are struck (louder and brighter, then settle), soft sounds swell in gently */
function soundStrike(t){if(!ctx||!A.stk)return;const d=SOUNDS[P.snd][1],G=A.stk.gain,F=A.stkF.frequency;
  if(d.strike){hold(G,t);G.setTargetAtTime(d.strike*(d.lv||1),t,.004);G.setTargetAtTime(.8*(d.lv||1),t+.03,d.dec);hold(F,t);F.setTargetAtTime(9500,t,.004);F.setTargetAtTime(4200,t+.03,d.dec*.8)}
  else if(d.soft){hold(G,t);G.setTargetAtTime(.5*(d.lv||1),t,.03);G.setTargetAtTime(d.lv||1,t+.08,.45)}}
/* the two low chord lines step back while the reese plays, so the bass stays clean */
function lowBusSet(t){if(!ctx)return;const cl=.55*(.12+.88*Math.pow(P.chd,1.4));A.lowBus.gain.setTargetAtTime(cl/.95*(on('bass')?.45:1),t,.08)}
function momentsApply(){if(!ctx)return;const t=ctx.currentTime;lowBusSet(t);applyDetune();applyVary(t);A.cm.gain.setTargetAtTime(on('nochd')?0:on('soft')?.4:1,t,on('soft')?.25:.07);hold(A.fc.frequency,t);A.fc.frequency.setTargetAtTime(on('close')?300:18000,t,on('close')?.14:.6)}
/* strum plate: every note you slide across is plucked and rings out */
/* the song's key: notes that show up in at least two of the six chords */
function keyPcs(){const n=new Array(12).fill(0);for(let i=0;i<6;i++){const ch=chordAt(i),r=(P.key+ch[0])%12;new Set([0,...Q[ch[1]][1]].map(x=>(r+x)%12)).forEach(p=>n[p]++)}let k=n.map((c,p)=>c>=2?p:-1).filter(p=>p>=0);if(k.length<5)k=n.map((c,p)=>c?p:-1).filter(p=>p>=0);return k}
function strumLad(){if(pool.length<3)setChord(cur);const pcs=P.lfol==='key'?keyPcs():pool.map(m=>m%12),l=[];for(let m=60;m<=93;m++)if(pcs.includes(m%12))l.push(m+(P.loct||0));return l}
let svI=0,lastPluck=0;
function hold(p,t){if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t)}}
/* lead, plucks, arps and hops never open further than the chords at the same filter setting */
const leadCap=()=>Math.min(90*Math.pow(200,P.filt),2200*Math.pow(6,P.chd)*(.25+.75*(P.bright||1))*.5);
const LRAT={oct:2,fifth:1.5};
function applyLead(){if(!ctx)return;const d=LEADS[P.lead][1];if(!d)return;const L=A.L,t=ctx.currentTime,u=P.luni||0;L.o1.type=d.w1;L.o2.type=d.w2;L.o3.type=d.w1;
  L.o1.detune.setValueAtTime(-u*18,t);L.o2.detune.setValueAtTime(d.d2+u*18,t);L.g2.gain.setTargetAtTime(Math.min(1,d.g2+u*.6),t,.01);L.f.Q.setTargetAtTime(d.q,t,.01);
  L.g3.gain.setTargetAtTime(P.llay&&P.llay!=='off'?.4:0,t,.02);if(L.ng){L.ng.gain.setTargetAtTime(d.nz||0,t,.02);L.fm1.gain.setTargetAtTime(d.fm?10:0,t,.03);L.fm2.gain.setTargetAtTime(d.fm?7:0,t,.03)}applyLeadFx()}
/* the breath follows the note, and the Voice vowel opens a little as the note goes up */
function lVow(m,t,tc){const L=A.L;if(!L.ng)return;const f=mtof(m);L.nf.frequency.setTargetAtTime(Math.min(9000,f*2.2),t,tc);const u=Math.max(-12,Math.min(24,m-60));L.fm1.frequency.setTargetAtTime(650+u*14,t,tc);L.fm2.frequency.setTargetAtTime(1080+u*22,t,tc)}
/* lead tone, lead echo */
function applyLeadFx(){if(!ctx||!A.ltone)return;lfoApply();const t=ctx.currentTime;A.ltone.frequency.setTargetAtTime(500*Math.pow(32,P.ltone??1),t,.03);
  const dt=60/P.bpm*({'8d':.75,'4':1,'8':.5}[P.ldt]||.75);A.ldD.delayTime.setTargetAtTime(dt,t,.05);A.ldS.gain.setTargetAtTime(P.ldt==='off'?0:(P.ldly||0)*.55,t,.03);A.ldFb.gain.setTargetAtTime(.3+(P.ldly||0)*.25,t,.03)}
/* the bass sound: Reese (wide, detuned), Sub (clean and deep), Acid (squelchy), Pluck (short and punchy), Wobble (moving filter) */
const BSND={reese:{w1:'sawtooth',w2:'sawtooth',lfo:.19,ld:180,env:0},sub:{w1:'triangle',w2:'sine',lfo:.1,ld:0,env:0},acid:{w1:'sawtooth',w2:'square',lfo:.1,ld:0,env:1},pluck:{w1:'sawtooth',w2:'sawtooth',lfo:.1,ld:0,env:2},wobble:{w1:'sawtooth',w2:'square',lfo:-2,ld:1,env:0},
  /* 808: pure and booming with a small knock; Donk: hollow with a very fast filter bonk; Rubber: an elastic pluck */
  s808:{w1:'sine',w2:'triangle',lfo:.1,ld:0,env:4},donk:{w1:'square',w2:'sine',lfo:.1,ld:0,env:3},rubber:{w1:'triangle',w2:'square',lfo:.1,ld:0,env:5}};
const BENV={1:[6,.11],2:[4,.05],3:[9,.028],4:[3,.02],5:[5,.08]};
let bYm=1;const bCut=()=>90*Math.pow(40,P.bcut??.35)*bYm,bQ=()=>.7+Math.pow(P.bres??.25,1.3)*17;
function applyBass(){if(!ctx||!A.b1)return;const b=BSND[P.bsnd]||BSND.reese,t=ctx.currentTime;A.b1.type=b.w1;A.b2.type=b.w2;
  A.bf.frequency.setTargetAtTime(bCut(),t,.03);A.bf.Q.setTargetAtTime(bQ(),t,.03);A.bsubG.gain.setTargetAtTime(.15+(P.bsub??.55)*1.1,t,.03);
  if(P.blfFor!==P.bsnd){P.blfFor=P.bsnd;const hz=b.lfo<0?P.bpm/60*(-b.lfo):b.lfo;P.blfs=Math.max(0,Math.min(1,Math.log(hz/.05)/Math.log(160)));P.blfd={reese:.31,wobble:.89}[P.bsnd]||0;setTimeout(()=>UIR.forEach(f=>f()),0)}
  lfoApply();
  const k=(P.bdrv||0)*10,n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=k?Math.tanh(x*(1+k))/Math.tanh(1+k):x}A.bsh.curve=c;applyDetune&&applyDetune()}
const bgl=()=>(P.bglide||0)>0?.008+P.bglide*P.bglide*.18:.006;
function bassEnv(t){const b=BSND[P.bsnd]||BSND.reese;if(!b.env)return;const c=bCut();hold(A.bf.frequency,t);const e=BENV[b.env]||BENV[2];A.bf.frequency.setTargetAtTime(Math.min(9000,c*e[0]),t,.003);A.bf.frequency.setTargetAtTime(c,t+.01,e[1])}
/* the lead: one voice. legato = slide to the note without a new attack (Glide mode); otherwise a fresh note, which dies away in Pluck mode */
const LLV={solosaw:1.5,softtri:1.2,cowbell:.6,hyper:.65,whine:1.1,softp:1.1,harp:.9,gsaw:.9,square:.5,acid:1,fifths:1.1,whistle:1.3,bell:1.5,scream:.8,hoover:.95,glassl:1.25,flute:1.1};const llv=()=>LLV[P.lead]??1;
function leadNote(m,t,legato){
  const d=LEADS[P.lead][1],L=A.L,f=mtof(m),glide=P.lmode==='glide';
  const gtc=P.lglon==='off'?.002:P.lglide>0?.01+P.lglide*P.lglide*.3:d.gl/3,lr=LRAT[P.llay]||0;
  if(legato&&glide&&L.on){trPush(TR.ld,t,m,gtc);lVow(m,t,gtc);L.o1.frequency.setTargetAtTime(f,t,gtc);L.o2.frequency.setTargetAtTime(f,t,gtc);L.o3.frequency.setTargetAtTime(f*(lr||2),t,gtc);arpV.push({t,m});return}
  const slide=P.lporta==='always'&&leadM!=null&&t-leadT<.6;
  hold(L.a.gain,t);L.a.gain.linearRampToValueAtTime(0,t+.005);t+=.005;
  trPush(TR.ld,t,m,slide?gtc:.003);lVow(m,t,slide?gtc:.003);
  if(slide){L.o1.frequency.setTargetAtTime(f,t,gtc);L.o2.frequency.setTargetAtTime(f,t,gtc);L.o3.frequency.setTargetAtTime(f*(lr||2),t,gtc)}
  else{L.o1.frequency.setValueAtTime(f,t);L.o2.frequency.setValueAtTime(f,t);L.o3.frequency.setValueAtTime(f*(lr||2),t)}
  hold(L.pb.offset,t);L.pb.offset.setValueAtTime(d.sw,t);L.pb.offset.setTargetAtTime(0,t,d.st/3);
  hold(L.f.frequency,t);const cp=leadCap();L.f.frequency.setTargetAtTime(Math.min(d.fb+d.fe,cp),t,.004);L.f.frequency.setTargetAtTime(Math.min(d.fb,cp),t+.02,d.fd);
  const at={swell:.16,pad:.4,pluck:.003}[P.lenv]??d.at;L.a.gain.setTargetAtTime(llv(),t,Math.max(.004,at));if(!glide)L.a.gain.setTargetAtTime(0,t+.04+at*2,(P.lenv==='pad'?.9:P.lenv==='pluck'?.12:d.dk||.24)*ribRel());
  hold(L.vg.gain,t);L.vg.gain.setTargetAtTime(0,t,.01);L.vg.gain.setTargetAtTime(d.vib,t+d.vd,.2);
  L.on=glide;arpV.push({t,m});
}
/* the lead snaps gently to the nearest 16th while the beat runs */
function gridT(){const now=ctx.currentTime;if(!playing||P.lsnap!=='on')return now;const sd=60/P.bpm/4,back=Math.ceil((nextT-now)/sd),prev=nextT-back*sd;return now-prev<sd*.5?now:prev+sd}
let pvN=[];
function strumNote(m,t,legato){if(P.scoop==='jazz'&&!jzIn){const o=jzOrn(m,t,legato);if(o){t=o.t;legato=o.lg}}pvN.push({t,m,k:'l'});if(pvN.length>80)pvN.shift();if(P.llay&&P.llay!=='off'&&(P.lead==='bell'||P.lead==='harp')&&!legato)pluck(m+(P.llay==='oct'?12:7),t+.004,.45,true);if((P.scoop==='lead'||P.scoop==='all')&&A.scL&&!legato){hold(A.scL.offset,t);A.scL.offset.setValueAtTime(-190,t);A.scL.offset.setTargetAtTime(0,t+.004,.04)}if(P.lead==='bell'||P.lead==='harp'){ribRelP=ribRel();pluck(m,t);ribRelP=1}else leadNote(m,t,legato);leadM=m;leadT=t;lastLeadM=m;leadRoom(m,t)}
function strumEnd(t){ribYv=.5;pvN.push({t,m:null,k:'l'});if(ctx&&A.L.on){hold(A.L.a.gain,t);A.L.a.gain.setTargetAtTime(0,t,Math.max({short:.07,long:.45,endless:1.4}[P.lsus]||.07,{swell:.35,pad:1.1,pluck:.05}[P.lenv]||0));A.L.on=false}}
/* a fast harp run over the chord pi, starting at time t */
let strumDn=false;

/* auto strum that listens: it runs up when the chord moves up and down when it falls, fits the run to the tempo,
   gets short when chords change fast, and plays softer and below your lead while you're using the strip */
let strumRoot=null,strumT=-9,lastLeadM=72;
function smartStrum(t,pi){const ch=chordAt(pi),root=(P.key+ch[0])%12;let down;
  if(strumRoot==null||root===strumRoot){down=strumDn;strumDn=!strumDn}else down=(root-strumRoot+12)%12>6;
  const gap=t-strumT,bar=240/P.bpm;strumRoot=root;strumT=t;
  const busy=leadT>0&&t-leadT<1.6,pcs=[0,...Q[ch[1]][1]].map(x=>(root+x)%12),l=[];
  for(let m=55;m<=93;m++)if(pcs.includes(m%12))l.push(m+(P.loct||0));
  let n=gap<bar*.75?5:busy?6:10,run;
  if(busy){const under=l.filter(m=>m<=lastLeadM-3);run=(under.length>=4?under:l).slice(-n)}
  else{let c=0;l.forEach((m,i)=>{if(Math.abs(m-72-(P.loct||0))<Math.abs(l[c]-72-(P.loct||0)))c=i});const lo=Math.max(0,Math.min(l.length-n,c-(n>>1)));run=l.slice(lo,lo+n)}
  n=run.length;if(!n)return;const sp=Math.max(.026,Math.min(.06,(60/P.bpm/2)/n)),v0=busy?.5:.85;
  for(let i=0;i<n;i++){const m=run[down?n-1-i:i];pluck(m,t+i*sp*(1+(Math.random()-.5)*.16),v0*(.62+.38*i/Math.max(1,n-1)))}}
var ribRelP=1;
function pluck(m,t,v=1,force){
  if(!force){if(t-lastPluck<.022)return;lastPluck=t}
  const V=A.sv[svI++%A.sv.length],t2=t+.007;
  hold(V.g.gain,t);V.g.gain.linearRampToValueAtTime(0,t2);V.o.frequency.setValueAtTime(mtof(m),t2);
  const hp=P.lead==='harp',sus={short:.32,long:1.1,endless:3.2}[P.lsus]||.32;if(A.svVib)A.svVib.gain.setTargetAtTime(hp?9:0,t,.05);
  const at={swell:.07,pad:.16}[P.lenv]||(hp?.008:.004),sus2=P.lenv==='pad'?sus*2.2+.6:P.lenv==='pluck'?sus*.5:sus;V.o.detune.setValueAtTime((svI%2?1:-1)*(P.luni||0)*16,t2);V.g.gain.setTargetAtTime(.24*v*llv(),t2,at);V.g.gain.setTargetAtTime(0,t2+.016+at*2,(hp?Math.max(sus2,.9):sus2)*(force?1:ribRelP));arpV.push({t,m});
}
let drvNow=-1;
/* the ladder filter: four warm, slightly saturating stages with feedback, like the classic analog filter */
const LADDER=`class L extends AudioWorkletProcessor{static get parameterDescriptors(){return[{name:'cutoff',defaultValue:18000,minValue:20,maxValue:20000,automationRate:'k-rate'},{name:'res',defaultValue:0,minValue:0,maxValue:4,automationRate:'k-rate'}]}
constructor(){super();this.s=[new Float32Array(4),new Float32Array(4)];this.fc=18000;this.r=0}
process(ins,outs,p){const i=ins[0],o=outs[0];if(!i||!i.length){for(const y of o)y.fill(0);return true}const tc=p.cutoff[0],tr=p.res[0];let fc0=this.fc,r0=this.r,fcE=fc0,rE=r0;
for(let c=0;c<o.length;c++){const x=i[c]||i[0],y=o[c],s=this.s[c]||(this.s[c]=new Float32Array(4));let fc=fc0,r=r0;
for(let n=0;n<y.length;n++){fc+=(tc-fc)*.003;r+=(tr-r)*.003;const g=1-Math.exp(-6.2832*Math.min(fc,sampleRate*.45)/sampleRate);
const v=Math.tanh(x[n]*1.6-r*s[3]);s[0]+=g*(v-s[0]);s[1]+=g*(s[0]-s[1]);s[2]+=g*(s[1]-s[2]);s[3]+=g*(s[2]-s[3]);y[n]=s[3]*(1+r*.55)*.72}fcE=fc;rE=r}
this.fc=fcE;this.r=rE;return true}}registerProcessor('gliss-ladder',L)`;
function loadLadder(){if(!ctx||!ctx.audioWorklet||A.ladT)return;A.ladT=1;try{ctx.audioWorklet.addModule('data:application/javascript;base64,'+btoa(LADDER)).catch(()=>ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([LADDER],{type:'application/javascript'})))).then(()=>{
  A.lad=new AudioWorkletNode(ctx,'gliss-ladder',{outputChannelCount:[2]});A.lad.connect(A.fr);setFilterType();applyMacros()}).catch(()=>{})}catch(e){}}
function setFilterType(){if(!ctx)return;if(!A.lad){if(P.ftype==='ladder')loadLadder();return}const lad=P.ftype==='ladder'&&!ecoOn();if(A.ladOn===lad)return;A.ladOn=lad;
  try{A.bkS.disconnect(A.f1)}catch(e){}try{A.bkS.disconnect(A.lad)}catch(e){}A.bkS.connect(lad?A.lad:A.f1)}
/* Eco mode: lighter sound engine for weaker phones */
const weakDevice=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3;
let autoEco=false,lateUntil=0,lateN=0;
const ecoOn=()=>P.eco==='on'||(P.eco!=='off'&&(weakDevice||autoEco));
/* reverb rooms: Room (short and close), Hall (the classic), Plate (bright and dense), Cathedral (huge and dark) */
const RVB={room:{s:.9,pre:.008,lp:6500},hall:{s:3.4,pre:.024,lp:7500},plate:{s:2.2,pre:.004,lp:11000,bright:1},cath:{s:6,pre:.045,lp:4800}};
function rvbIR(){const r=RVB[P.rvb]||RVB.hall,e=ecoOn()?.55:1;return makeIR(r.s*e,r)}
function makeIR(secs,r){r=r||{};const sr=ctx.sampleRate,pre=Math.floor(sr*(r.pre??.024)),len=Math.floor(sr*secs),ir=ctx.createBuffer(2,len,sr);
  if(r.bright){for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lo=0;for(let i=pre;i<len;i++){const sec=(i-pre)/sr,n=Math.random()*2-1;lo+=(n-lo)*.35;d[i]=(lo*1.1+n*.35)*Math.exp(-6.9*sec/secs)*Math.min(1,(i-pre)/(sr*.004))*.6}}return ir}
  const dk=secs/3.4;
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);
    for(let e=0;e<9;e++){const at=pre+Math.floor(sr*(.004+e*.009+Math.random()*.006));if(at<len)d[at]+=(Math.random()<.5?-1:1)*(.5-e*.045)}
    let lo=0,lo2=0;for(let i=pre;i<len;i++){const k=(i-pre)/(len-pre),sec=(i-pre)/sr,n=Math.random()*2-1;lo+=(n-lo)*.06;lo2+=(lo-lo2)*.06;
      d[i]+=(lo2*5.5*Math.exp(-2.3*sec/dk)+(n-lo)*.55*Math.exp(-6*sec/dk)+(n*.25)*Math.exp(-14*sec/dk))*Math.min(1,(i-pre)/(sr*.02))*.75*(1-k*.15)}}
  return ir}
function applyFx(){if(!ctx)return;setFilterType();A.shape.oversample=ecoOn()?'2x':'4x';{const k=ecoOn()+'|'+(P.rvb||'hall');if(A.conv&&A.irEco!==k){A.irEco=k;A.conv.buffer=rvbIR()}}if(A.rLP)A.rLP.frequency.setTargetAtTime((RVB[P.rvb]||RVB.hall).lp,ctx.currentTime,.1);const t=ctx.currentTime,e=P.ens,tp=P.tape==='on';
  A.eW.gain.setTargetAtTime(e==='off'?0:e==='light'?.5:.8,t,.1);A.eD.gain.setTargetAtTime(e==='off'?0:e==='light'?.0018:.0034,t,.1);A.eD2.gain.setTargetAtTime(e==='deep'?.0012:0,t,.1);
  A.tD.delayTime.setTargetAtTime(tp?.008:0,t,.3);A.tW.gain.setTargetAtTime(tp?.0016:0,t,.3);A.tF.gain.setTargetAtTime(tp?.00009:0,t,.3);
  A.tLP.frequency.setTargetAtTime(tp?6500:20000,t,.2);A.tH.gain.setTargetAtTime(tp?.0045:0,t,.3)}
function applyDrive(){const d=P.drv??.2;if(Math.abs(d-drvNow)<.01)return;drvNow=d;const k=.6+d*4.5,cv=new Float32Array(1024);
  for(let i=0;i<1024;i++){const x=i/511.5-1;cv[i]=Math.tanh(k*x)/Math.tanh(k)}A.shape.curve=cv}
/* vibrato (the pitch of the chord lines wobbles) and tremolo (their volume pulses in time).
   Set them on Sound; touching the glide view pushes them up live: left-right vibrato, up-down tremolo */
let vtX=null;
const vibC=()=>Math.max(P.vib||0,vtX?vtX.v:0)*38;
function applyVT(tc=.08){if(!ctx||!A.trg)return;const t=ctx.currentTime,v=vibC(),tr=Math.max(P.trem||0,vtX?vtX.t:0)*.85;
  A.lvg.forEach(g=>{hold(g.gain,t);g.gain.setTargetAtTime(v,t,tc)});A.lvo.forEach((o,i)=>o.frequency.setTargetAtTime((P.vibr||5)*(1+(i-2.5)*.035),t,.05));
  A.trl.frequency.setTargetAtTime(P.bpm/60*({4:1,8:2,'8t':3,16:4}[P.tremr]||2),t,.05);hold(A.trg.gain,t);A.trg.gain.setTargetAtTime(1-tr/2,t,tc);hold(A.trd.gain,t);A.trd.gain.setTargetAtTime(tr/2,t,tc)}
/* texture: a quiet bed of vinyl crackle, tape hiss, rain or air under everything */
function texBuf(kind){const sr=ctx.sampleRate,n=sr*4,b=ctx.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lo=0,lo2=0,sw=0,hs=0,dp=0,de=0,df=0;
  for(let i=0;i<n;i++){const w=Math.random()*2-1;lo+=(w-lo)*.08;lo2+=(lo-lo2)*.02;
    if(kind==='vinyl'){d[i]=w*.035+lo2*.25;if(Math.random()<8/sr)d[i]+=(Math.random()<.5?-1:1)*(.3+Math.random()*.6);if(Math.random()<70/sr)d[i]+=(Math.random()-.5)*.25}
    else if(kind==='tape'){d[i]=(w-lo)*.09*(1+.15*Math.sin(i/sr*6.28*.7))}
    else if(kind==='rain'){/* rain: a gentle bright hiss that swells a little like gusts, with a few tiny pitched drips. No low rumble, no clicks. */
      const h=w-lo;hs+=(h-hs)*.35;d[i]=hs*.1*(.82+.18*Math.sin(6.2832*i/n)*Math.sin(18.85*i/n+c*1.7));
      if(Math.random()<14/sr){df=1700+Math.random()*2600;de=.03+Math.random()*.06;dp=0}
      if(de>.0004){dp+=6.2832*df/sr;df*=.99988;d[i]+=Math.sin(dp)*de;de*=.9982}}
    else{const env=.55+.45*Math.sin(i/n*6.283*2+c);d[i]=(w-lo)*.12*env}}}return b}
/* drum group: Crunch sets how hard the drums are driven, Room how much snare and clap go to the short room */
function applyDrum(){if(!ctx||!A.dSat)return;const cr=P.dcr??.27;if(cr!==A.dCr){A.dCr=cr;const d=1+cr*3.2,n=1024,c=new Float32Array(n),k=Math.tanh(d)/(1.07-cr*.25);for(let i=0;i<n;i++)c[i]=Math.tanh(d*(i*2/n-1))/k;A.dSat.curve=c}
  if(A.dRmS)A.dRmS.gain.setTargetAtTime(ecoOn()?0:(P.drm??.15)*1.5,ctx.currentTime,.05)}
function applyTex(){if(!ctx)return;const k=P.tex||'off',t=ctx.currentTime;
  if(k!==A.texK){A.texK=k;if(A.texS){try{A.texS.stop()}catch(e){}A.texS=null}
    if(k!=='off'){if(!A.texG){A.texG=ctx.createGain();A.texF=ctx.createBiquadFilter();A.texF.type='highpass';A.texF.frequency.value=90;A.texF.connect(A.texG);A.texG.connect(A.comp)}
      const s=ctx.createBufferSource();s.buffer=texBuf(k);s.loop=true;s.connect(A.texF);s.start();A.texS=s}}
  if(A.texG)A.texG.gain.setTargetAtTime(k==='off'||QOS>=3?0:(P.texv??.4)*({vinyl:.9,tape:.7,rain:.8,air:.8}[k]||.7),t,.1)}
/* risers and impacts: a reverse cymbal into the drop, and a sub drop on it */
function revCym(t,dur){if(!ctx)return;const s=ctx.createBufferSource();s.buffer=A.noise;s.loop=true;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.setValueAtTime(3000,t);hp.frequency.exponentialRampToValueAtTime(7500,t+dur);
  const g=ctx.createGain();g.gain.setValueAtTime(.0008,t);g.gain.exponentialRampToValueAtTime(.38,t+dur);g.gain.setTargetAtTime(0,t+dur,.012);s.connect(hp);hp.connect(g);g.connect(A.drum);if(A.rIn){const sd=ctx.createGain();sd.gain.value=.25;g.connect(sd);sd.connect(A.rIn)}s.start(t);s.stop(t+dur+.1)}
function subDrop(t){if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(72,t);o.frequency.exponentialRampToValueAtTime(30,t+1.1);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+1.3);o.connect(g);g.connect(A.muB||A.drum);o.start(t);o.stop(t+1.35)}
function applyMacros(){
  if(!ctx)return;applyVT();applyLeadFx();applyBass();const t=ctx.currentTime,f=90*Math.pow(200,P.filt);
  A.f1.frequency.setTargetAtTime(f,t,.04);A.f2.frequency.setTargetAtTime(f,t,.04);A.f2.Q.setTargetAtTime(.7+Math.pow(P.res??.25,1.4)*4.8,t,.04);
  if(A.lad){A.lad.parameters.get('cutoff').setValueAtTime(Math.min(19000,f),t);A.lad.parameters.get('res').setValueAtTime(Math.pow(P.res??.25,1.4)*2.5,t)}
  A.dIn.gain.setTargetAtTime(P.space*.5,t,.05);A.rIn.gain.setTargetAtTime(P.space*1.1,t,.05);
  /* delay: Ping-pong (dotted eighth), Tape (wobbly and warm), Dub (long, dark repeats), Slap (one short echo) */
  {const D={ping:[.75,.4,3200],tape:[.75,.5,2200],dub:[1.5,.66,1500],slap:[.0,.05,5000]}[P.dlyt]||[.75,.4,3200],dt=P.dlyt==='slap'?.095:60/P.bpm*D[0];
   A.dL.delayTime.setTargetAtTime(dt,t,.05);A.dR.delayTime.setTargetAtTime(P.dlyt==='slap'?.125:dt,t,.05);A.fb.gain.setTargetAtTime(D[1],t,.05);if(A.dLP)A.dLP.frequency.setTargetAtTime(D[2],t,.05);
   if(A.dWob)A.dWob.gain.setTargetAtTime(P.dlyt==='tape'?.0022:0,t,.1)}
  /* master: glue (bus compressor), width (chord chorus), low end in mono */
  {/* mastering: a style sets how the bus compressor, the tone shelves and the limiter behave; Glue and the two Tone sliders work on top of it.
      Warm is the sound Gliss always had. Clean compresses less. Punchy lets the hits through and then grabs. Loud squeezes and limits harder. */
   const gl=P.glue??.45,M={clean:{pr:1.5,thr:5,rat:-.6,att:.02,rel:.25,lo:-1,hi:-1,mk:-.12,lt:-1.5,lr:.1},warm:{pr:2,thr:0,rat:0,att:.015,rel:.2,lo:0,hi:0,mk:0,lt:-1.5,lr:.08},
     punchy:{pr:3,thr:-1,rat:1,att:.035,rel:.12,lo:.5,hi:1,mk:.05,lt:-1.5,lr:.07},loud:{pr:3,thr:-5,rat:1.5,att:.008,rel:.15,lo:.5,hi:.5,mk:.3,lt:-3,lr:.05}}[P.mst]||{pr:2,thr:0,rat:0,att:.015,rel:.2,lo:0,hi:0,mk:0,lt:-1.5,lr:.08};
   A.comp.threshold.setTargetAtTime(-12-gl*12+M.thr,t,.05);A.comp.ratio.setTargetAtTime(Math.max(1,1.4+gl*2+M.rat),t,.05);A.comp.attack.setTargetAtTime(M.att,t,.05);A.comp.release.setTargetAtTime(M.rel,t,.05);
   A.mkup.gain.setTargetAtTime(2.38*MKF*Math.pow(10,(P.vtrim||0)/20)*(1.15+gl*.3)*(1+M.mk),t,.05);if(A.tpl)tplParams();else tplSetup();A.lim.threshold.setTargetAtTime(M.lt,t,.05);A.lim.release.setTargetAtTime(M.lr,t,.05);
   if(A.mPr)A.mPr.gain.setTargetAtTime(M.pr+(P.mpr||0)*6,t,.05);if(A.exc)A.exc.gain.setTargetAtTime(ecoOn()?0:(P.exc??.15)*.5,t,.05);if(A.mLo){A.mLo.gain.setTargetAtTime(1+M.lo+(P.mlo||0)*6,t,.05);A.mHi.gain.setTargetAtTime(2.5+M.hi+(P.mhi||0)*6,t,.05)}
   if(A.cw)A.cw.gain.setTargetAtTime(.08+(P.width??.45)*.82,t,.05);if(A.loMono){const mo=P.lomono!=='off';A.loMono.gain.setTargetAtTime(mo?1:0,t,.05);A.loSt.gain.setTargetAtTime(mo?0:1,t,.05)}}
  /* per-part EQ: low cut and brightness for chords, lead and arp */
  [['C',A.eqCh,A.eqCs],['L',A.eqLh,A.eqLs],['A',A.eqAh,A.eqAs]].forEach(([k,h,sh])=>{if(!h)return;h.frequency.setTargetAtTime(20*Math.pow(20,P['eq'+k+'l']||0),t,.04);sh.gain.setTargetAtTime((P['eq'+k+'b']||0)*9,t,.04)});
  applyTex();
  A.vol.gain.setTargetAtTime(P.vol,t,.03);A.drum.gain.setTargetAtTime(P.dvol??.75,t,.03);applyDrum();applyDetune();A.ldF.frequency.setTargetAtTime(leadCap(),t,.04);
  applyDrive();
  /* the counter follows how dark the sound is: never brighter than the chords, and less buzzy on dark sounds */
  {const br=P.bright||1;A.cf.frequency.setTargetAtTime(Math.max(450,Math.min(2600,leadCap()*.8)),t,.05);A.c2g.gain.setTargetAtTime(.22*Math.min(1,br*1.6),t,.05);A.cf.Q.setTargetAtTime(br<.4?.6:1,t,.05)}
  /* mixer: 50 is the normal level of each layer */
  A.mxA.gain.setTargetAtTime(2*P.mxA,t,.03);A.strum.gain.setTargetAtTime(.7*2*P.mxL,t,.03);A.bo.gain.setTargetAtTime(.27*2*P.mxR,t,.03);A.co.gain.setTargetAtTime(.5*2*P.mxC,t,.03);if(A.spOut)A.spOut.gain.setTargetAtTime(.5*2*P.mxS,t,.03);
  const cl=.55*(.12+.88*Math.pow(P.chd,1.4));A.lineBus.gain.setTargetAtTime(cl,t,.04);lowBusSet(t);
}

