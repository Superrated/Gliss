/* ---------- the clock ---------- */
const REP={'8':[1,0],'16':[1],gal:[1,0,1,1],off8:[0,0,1,0]};let repLN=null,bassNote=null,ribDownT=0,bassDownT=0;
function repHit(k,s){const p=REP[P[k]];return !!p&&!!p[s%p.length]}
function gPh(s){const pg=document.getElementById('pg-drums');if(!pg||pg.hidden)return;document.querySelectorAll('#dg button.ph').forEach(b=>b.classList.remove('ph'));if(s<0)return;document.querySelectorAll('#dg button[data-i="'+(s%16)+'"]').forEach(b=>b.classList.add('ph'))}
function cntClick(t,hi){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=hi?1760:1180;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(hi?.32:.2,t+.002);g.gain.exponentialRampToValueAtTime(.001,t+.07);o.connect(g);g.connect(A.vol);o.start(t);o.stop(t+.09)}
let arpSide=1;
function schedStep(s,t,dur){
  const b=s%16,sd=60/P.bpm/4,L=P.bars*16;
  /* the ending: one last hit on the bar line, then everything rings out and stops */
  if(endAt>=0&&s>=endAt){if(!endDone){endDone=true;kick(t,1.25);subDrop(t);noiseHit(t,'highpass',4500,.55,2.2);['beat','bass','arp','arp2','stab'].forEach(k=>{delete latched[k];punchChange(k)});uiQ.push({t,f:()=>{paint();say('The end.')}});setTimeout(()=>{endAt=-1;if(playing)stop()},(t-ctx.currentTime)*1000+2600)}return}
  /* count-in: while a loop waits to start recording, a click on every beat (higher on the last one before it starts) */
  {const armed=loopSt==='arm';if(armed&&b%4===0&&b!==0){cntClick(t,b===12);uiQ.push({t,f:()=>buzz(b===12?25:10)})}
   const recn=loopSt==='rec';if(recn&&b===0)uiQ.push({t,f:()=>buzz(35)});else if(recn&&b%4===0)uiQ.push({t,f:()=>buzz(8)})}
  /* hits: hold a note on the lead or bass strip and it plays again on every beat of the chosen rhythm */
  if(ribLive!==null&&repLN!=null&&repHit('lrep',s)&&t-ribDownT>.07){strumNote(repLN,t,false);strumEnd(t+sd*.55)}
  if(bassLive!==null&&bassNote!=null&&repHit('brep',s)&&t-bassDownT>.07){bassPlay(bassNote,t,false);bassStop(t+sd*.6)}
  if(b===0){hatIdle(t);if(P.llsy==='on'||P.blsy==='on')lfoApply();barV.push(t);if(barV.length>12)barV.shift()}
  uiQ.push({t,f:()=>{visStep=s;gPh(s);if(b===0){const el=$('#tl');el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}}});
  /* chord queue: tapped pads wait for the next bar or beat, and the lines may start gliding early so they land on it */
  let did=false;const LA=Math.min(Math.max(4,P.pre),Math.max(4,L/2));
  if(pendScene>=0&&b%4===0&&b>0){const n=(16-b)/4;uiQ.push({t,f:()=>{scCount=n;scnLabels()}})}
  if(b===0){barN++;if(pendScene>=0){sceneApply(pendScene,s,t);pendScene=-1;uiQ.push({t,f:()=>{scCount=0;scnLabels()}})}
    /* key lift: the whole jam moves a step at the bar, the notes glide there */
    if(liftPend&&!first){P.key=(P.key+12+liftPend)%12;liftPend=0;save();if(queued<0){queued=cur;qAt=s}else if(qAt<0)qAt=s;preStarted=false;uiQ.push({t,f:()=>{UIR.forEach(f=>f());paint()}})}
    if(chain&&loop&&loopSt==='play'&&lbank[1-lslot]&&pendSlot<0&&s>loop.start&&(s-loop.start)%loop.len===0){ci=(ci+1)%chain.length;const w='AB'.indexOf(chain[ci]);if(w!==lslot)pendSlot=w;else uiQ.push({t,f:paint})}
    /* loop A / B: switch at the bar; an empty slot starts recording */
    if(pendSlot>=0&&loopSt!=='rec'&&loopSt!=='arm'){if(loop)lbank[lslot]=loop;lslot=pendSlot;pendSlot=-1;undoSt=[];odub=false;const nx=lbank[lslot];
      if(nx){loop=nx;loop.start=s;loopSt='play'}else{loop=null;loopSt='arm';loopOn={}}if(chain&&chain[ci]!=='AB'[lslot])ci=Math.max(0,chain.indexOf('AB'[lslot]));const nm='AB'[lslot];uiQ.push({t,f:()=>{if(nx&&nx.snd)applySnd(nx.snd);momentsApply();paint();say(nx?'Loop '+nm+'.':'Recording loop '+nm+'…')}})}
    if(loopSt==='arm'){loop={start:s,len:P.lbars*16,ev:[],mv:[],im:[],au:{},brk:{},au0:[]};loopSt='rec';uiQ.push({t,f:paint})}
    else if(loopSt==='rec'&&s>=loop.start+loop.len){loopSt='play';loopDone();uiQ.push({t,f:()=>{momentsApply();paint()}})}}
  if(loop&&loopSt==='rec'){const o=s-loop.start;if(o>=0&&o<loop.len){const pm={};PUNCH.forEach(([k])=>{if(held[k]||latched[k])pm[k]=1});loop.mv[o]=pm;if(o===0)loop.mu0={m:Object.assign({},MUTE),s:SOLO};if(loop.au0)loop.au0[o]=AK.map(k=>P[k]);loop.im[Math.max(0,o-1)]={bs:bsT.slice(),rb:ribLive}}}
  else if(loop&&loopSt==='play'){
    const o=(s-loop.start)%loop.len;
    /* overdub: buttons held while Overdub is on are added to the loop */
    if(odub){const m=Object.assign({},loop.mv[o]||{});PUNCH.forEach(([k])=>{if(k in odState){if(odState[k]||held[k])m[k]=1;else delete m[k]}else if(held[k])m[k]=1});loop.mv[o]=m;
      if(ribLive!==null)loop.im[o]={bs:[0,0,0,0],rb:ribLive}}
    /* a little variation every few passes: shimmer on the last bar, one brighter chord, other arrivals */
    /* recorded knob moves: play them back, unless your finger is on that control (then Overdub records it) */
    if(!loop.au)loop.au={};let mvd=false,egNow=false;
    AK.forEach(k=>{const ar=loop.au[k];if(touching(k)){if(odub){if(!ar)loop.au[k]=new Array(loop.len).fill(P[k]);loop.au[k][o]=P[k]}return}
      if(ar&&ar[o]!=null&&Math.abs(ar[o]-P[k])>.002){P[k]=ar[o];mvd=true;if(k==='energy')egNow=true}});if(egNow)egAuto(P.energy,t);
    if(loop.mev&&loop.mev[o]&&!(odub&&performance.now()-mTap<1500)){const x=loop.mev[o];uiQ.push({t,f:()=>{Object.assign(MUTE,x.m);SOLO=x.s;muteFromLoop=true;applyMute();muteFromLoop=false;paint()}})}
    if(mvd)uiQ.push({t,f:()=>{applyMacros();uiDirty=true}});
    /* break: the last beat of a marked block goes quiet, only the echoes ring on */
    if(loop.brk&&loop.brk[Math.floor(o/8)]&&o%8===4)[A.bkS,A.bkX].forEach(n=>{hold(n.gain,t);n.gain.setTargetAtTime(0,t,.008);n.gain.setTargetAtTime(1,t+4*sd-.006,.003)});
    const pass=Math.floor((s-loop.start)/loop.len);lpPass=pass;
    loopVar={shim:P.lvar!==false&&pass%2===1&&o>=loop.len-16};
    srOv=(loop.sr&&loop.sr[Math.floor(o/8)])||'';const pm=Object.assign({},loop.mv[o]||{},loopVar.shim?{shim:1}:{}),im=loop.im[o]||{bs:[0,0,0,0],rb:null};let chg=false;
    PUNCH.forEach(([k])=>{const v=!!pm[k];if(v!==!!loopOn[k]){loopOn[k]=v;chg=true}});
    if(chg)uiQ.push({t,f:()=>{momentsApply();paint()}});
    if(im.bs.some((v,k)=>v!==bsL[k])){const nb=im.bs.slice();uiQ.push({t,f:()=>{for(let k=0;k<4;k++)bsL[k]=nb[k]}})}
    if(im.rb!==null&&im.rb!==undefined){const l=strumLad(),sg=Math.floor(im.rb*l.length);if(sg!==loopSeg){strumNote(l[sg],t,loopSeg>=0);loopSeg=sg}}else{if(loopSeg>=0&&ribLive===null)strumEnd(t);loopSeg=-1}
  }
  /* lead and bass loops: what you play on the strip is recorded from the next bar and repeats; the notes follow every chord change.
     Overdub: what you play replaces that part of the loop, the rest keeps playing */
  capRing[s%64]={s,rb:ribLive};if(ribLive!==null)lastPlay=s;
  looperStep(hook,ribLive,s,b,t,'Lead',(rb,t)=>{if(loopSeg>=0)return;const l=hook.full?strumLad():leadLad(),sg=Math.min(l.length-1,Math.floor(rb*l.length));if(sg!==hookSeg){strumNote(l[sg],t,hookSeg>=0);hookSeg=sg}},
    t=>{if(hookSeg>=0){if(ribLive===null&&loopSeg<0)strumEnd(t);hookSeg=-1}});
  looperStep(hookB,bassLive,s,b,t,'Bass',(rb,t)=>{const l=hookB.full?bassLad():bassLadZ(),sg=Math.min(l.length-1,Math.floor(rb*l.length));if(sg!==bassSeg){bassPlay(l[sg],t,bassSeg>=0);bassSeg=sg}},
    t=>{if(bassSeg>=0){if(bassLive===null)bassStop(t);bassSeg=-1}});
  respStep(s,b,t);
  if(leadM!=null&&ribLive===null&&!A.L.on&&t-leadT>.6){leadM=null;leadRoom(null,t)}
  if(first){commit(t,cur,b);did=true}
  else{
    if(queued<0){
      if(loopSt==='play'&&loop){const rel=(s-loop.start)%loop.len;
        for(let d=0;d<=LA&&queued<0;d++){const o=(rel+d)%loop.len,e=loop.ev.find(x=>x.o===o||(P.push==='on'&&x.o%16===0&&x.o===(o+2)%loop.len));if(e&&(e.pad!==cur||(e.f!=null?e.f:flav(e.pad))!==(curF!=null?curF:flav(cur)))){queued=e.pad;qF=e.f!=null?e.f:null;qAt=s+d;preStarted=false}
          else if(!e&&o===loop.len-8&&cur!==6&&P.lvar!==false&&loop.len>=32&&Math.floor((s+d-loop.start)/loop.len)%2===1&&!loop.ev.some(x=>x.o>=loop.len-8)){
            const first=loop.ev.slice().sort((a,b)=>a.o-b.o)[0],tc=SETS[P.set].c[first.pad],minor=['m9','m11','min','mM','m7','m6','hdim'].includes(tc[1]);
            TA=[(tc[0]+7)%12,minor?'b9':'d13'];queued=6;qF=null;qAt=s+d;preStarted=false}}}
      if(queued>=0)uiQ.push({t,f:paint});
    }
    if(queued>=0){
      let toB;if(qAt>=0)toB=Math.max(0,qAt-s);else{const q={bar:16,'2bar':32,beat:4,now:1}[P.quant]||16;toB=(q-(s%q))%q;if(P.push==='on'&&q>=16)toB=(toB-2+q)%q}
      /* turnaround: one beat before the change, a quick passing chord (the V of where you are going) leads in */
      if(on('turn')&&toB===4&&queued!==6&&cur!==6&&queued!==cur){const tg=queued,tu=qUser,tf=qF,ch=chordAt(tg);TA=[(ch[0]+7)%12,isMinQ(ch[1])?'b9':'d13'];noRec=true;preStarted=false;commit(t,6,b);noRec=false;queued=tg;qAt=s+4;qUser=tu;qF=tf;linDone=true;preStarted=false;did=true;turnHold=s+2}
      /* at the start of each loop pass the chords only breathe in gently (no quick note run), unless you chose something under Before chord */
      const wrap=loop&&loopSt==='play'&&P.lvar!==false&&qAt>=0&&(qAt-loop.start)%loop.len===0;
      if(toB>0&&toB<=4&&!linDone&&(P.lin!=='off'||wrap)){linDone=true;leadIn(t,queued,toB*sd,toB,P.lin==='off'?'swell':null)}
      if(toB===0){commit(t,queued,b);did=true;if(queue2>=0){queued=queue2;queue2=-1;qUser=true;qAt=s+(P.quant==='2bar'?16:8);preStarted=false;uiQ.push({t,f:paint})}}
      else if(!preStarted&&toB<=P.pre&&s>=turnHold){glideLines(t,queued,toB*sd);preStarted=true}
    }
  }
  if(loopSt==='rec'&&s===loop.start&&!loop.ev.length)loop.ev.push({o:0,pad:cur});
  buildStep(s,b,t);
  const D=P.drift,drift=(i,tt,c,tc)=>{if(i>=4)c*=.35;A.ld[i].offset.setTargetAtTime(c,tt,tc);trPush(TR.d[i],tt,c/100,tc)};
  if(D>0){
    if(b===0)for(let i=0;i<NL;i++){drift(i,t,0,.03);A.lvg[i].gain.setTargetAtTime(vibC(),t,.05)}
    else if(Math.random()<.12+D*.45){
      const i=Math.random()*NL|0,r=Math.random();
      if(D>.55&&r<.2*D){drift(i,t,(Math.random()<.6?-1:1)*(200+Math.random()*500*D),.05+.1*Math.random());drift(i,t+dur*(1+Math.random()*2),0,.06)}
      else if(D>.3&&r<.42){A.lvg[i].gain.setTargetAtTime(15+D*60,t,.25);A.lvg[i].gain.setTargetAtTime(vibC(),t+dur*4,.1)}
      else drift(i,t,(Math.random()*2-1)*(8+D*D*110),.08+(1-D)*.5);
    }
  }else if(b===0)for(let i=0;i<NL;i++){drift(i,t,0,.05);A.lvg[i].gain.setTargetAtTime(vibC(),t,.05)}
  pulseStep(b,t,sd,s);
  /* flicks: one upper line dips to the next chord note and comes back */
  const FK={light:[6,14],busy:[3,6,10,14],wild:[2,3,6,7,10,11,14,15]}[P.flick];
  if(FK&&FK.includes(b)){
    const i=flickI++%4,pc=LN.map(l=>((l.midi%12)+12)%12),m=LN[i].midi;let nb=m,dr=flickI%3===2?1:-1;
    do{nb+=dr}while(!pc.includes(((nb%12)+12)%12));
    const fk=(tt,c,tc)=>{A.lfk[i].offset.setTargetAtTime(c,tt,tc);trPush(TR.f[i],tt,c/100,tc)};
    fk(t,(nb-m)*100,.022);fk(t+sd*(P.flick==='wild'?.95:1.9),0,.03);
  }
  /* gate punch-in */
  /* STAB: the whole chord is plucked in rhythm: each hit opens the chord filter and lets it fall, with a short ringing tail */
  const fStab=srK()[0]==='f',lArp=on('stab')&&(srK()==='larp'||srK()==='lrnd'),gOn=on('stab')&&!fStab&&!lArp,SR={'8':[0,2,4,6,8,10,12,14],off:[2,6,10,14],dot:[0,3,6,8,11,14],'16':[...Array(16).keys()],'4':[0,4,8,12],tres:[0,6,12],clave:[0,3,6,10,12],garage:[0,3,6,10,13],skank:[4,12],gallop:[0,3,4,7,8,11,12,15],dbl:[0,1,4,5,8,9,12,13]}[srK()]||[0,2,4,6,8,10,12,14];
  /* Stab fades in over one bar and back out over half a bar: between hits the chord sinks a little more each step */
  const G=A.gate.gain,F=A.sf.frequency,sl=P.slen??.35;
  stabAmt=gOn?Math.min(1,stabAmt+1/3):Math.max(0,stabAmt-1/4);if(A.stabS)A.stabS.gain.setTargetAtTime(gOn?.3*stabAmt:0,t,.06);
  /* with Turn on, the passing chord always gets its own stab, whatever the rhythm style */
  const tHit=gOn&&turnHold===s+2;
  if(stabAmt>0){const flG=1-stabAmt,flF=1300*Math.pow(18000/1300,1-stabAmt);
    if(gOn&&(SR.includes(b)||tHit)){const acc=tHit||b%4===0||!SR.some(x=>x%4===0)?1:.7;hold(G,t);hold(F,t);if(P.scoop==='all'&&A.scC){hold(A.scC.offset,t);A.scC.offset.setValueAtTime(-140,t);A.scC.offset.setTargetAtTime(0,t+.004,.03)}
      /* a real stab: full level with a hard front, held for part of the gap to the next hit, then cut clean.
         The filter has its own envelope: a bright peak (attack), a fall to a held level (decay, sustain), and it shuts with the cut (release).
         Each style has its own length, brightness and ring; the Stab length slider scales the length. */
      const gap=Math.min(...SR.map(x=>((x-b+16)%16)||16))*sd,
        ST={'16':[.45,9500,.008,.2],dbl:[.45,9500,.008,.2],gallop:[.5,9500,.009,.22],'8':[.5,10500,.012,.3],off:[.42,13500,.01,.25],skank:[.3,14500,.012,.25],
            dot:[.5,10500,.03,.4],tres:[.5,10500,.035,.4],clave:[.5,10500,.03,.4],garage:[.5,11000,.028,.38],'4':[.62,8500,.045,.45]}[srK()]||[.5,10500,.012,.3],
        len=Math.max(.03,Math.min(gap*.92,gap*ST[0]*(.5+sl*1.4))),pk=Math.max(flF,Math.min(16000,ST[1]*(.75+.25*acc))),fs=flF+(pk-flF)*ST[3];
      G.setTargetAtTime(Math.max(acc*1.12,flG),t,.0015);G.setTargetAtTime(Math.max(acc,flG),t+.008,.012);G.setTargetAtTime(flG,t+len,ST[2]);
      F.setTargetAtTime(pk,t,.0015);F.setTargetAtTime(fs,t+.006,Math.max(.012,len*.35));F.setTargetAtTime(flF,t+len,ST[2]*1.5)}
    else if(!gOn){hold(G,t);G.setTargetAtTime(flG,t,.05);hold(F,t);F.setTargetAtTime(flF,t,.05)}}
  else if(was.gate||G.value<.99){hold(G,t);G.setTargetAtTime(1,t,.05);hold(F,t);F.setTargetAtTime(18000,t,.05)}
  was.gate=gOn;
  /* LINE ARP: the chord itself becomes the arpeggio: one line sounds at a time, the others wait, all still gliding */
  if(lArp){const ord=IDX.slice().sort((x,y)=>LN[x].midi-LN[y].midi),seq=[0,1,2,3,4,5,4,3,2,1],sel=srK()==='lrnd'?ord[(Math.random()*6)|0]:ord[seq[lineArpI++%seq.length]];
    LN.forEach((L,i)=>{if(!L.nodes)return;const g=L.nodes.vg.gain;hold(g,t);g.setTargetAtTime(i===sel?1:0,t,i===sel?.004:.035)});lineArpOn=true}
  else if(lineArpOn){lineArpOn=false;LN.forEach(L=>{if(L.nodes){hold(L.nodes.vg.gain,t);L.nodes.vg.gain.setTargetAtTime(1,t,.05)}})}
  /* reese bass */
  const bOn=on('bass')&&!bassOwned();
  if(bassOwned()){}
  else if(bOn){
    const f=mtof(bassM);
    if(!was.bass){[A.b1,A.b2].forEach(o=>o.frequency.setTargetAtTime(f,t,.004));A.b3.frequency.setTargetAtTime(f/2,t,.004);trPush(TR.bass,t,bassM,.004)}
    const hit=(len,up)=>{const ff=mtof(bassM+up),bt=bgl();[A.b1,A.b2].forEach(o=>o.frequency.setTargetAtTime(ff,t,bt));A.b3.frequency.setTargetAtTime(ff/2,t,bt);bassEnv(t);trPush(TR.bass,t,bassM+up,.006);
      A.ba.gain.setTargetAtTime(1,t,.004);A.ba.gain.setTargetAtTime(0,t+len*sd,.012)};
    /* part B: on the bars where the beat plays its part B (Beat tab: "B: every 4 bars"), the ready-made bass rhythms play a variation too:
       a climb through the fifth to the octave at the end of the bar, leading into the next one */
    const pB=P.bvar!=='0'&&barN%(+P.bvar)===0&&barN>1;
    if(bassBup&&b===0){bassBup=false;[A.b1,A.b2].forEach(o=>o.frequency.setTargetAtTime(f,t,.03));A.b3.frequency.setTargetAtTime(f/2,t,.03);trPush(TR.bass,t,bassM,.03)}
    if(P.bpat==='gate'){if(b%4!==0)hit(.55,pB&&b>=13?12:pB&&b>=9?7:b===14?12:0)}
    else if(P.bpat==='gal'){if(b%4!==1)hit(b%4===0?.8:.5,pB&&b>=14?12:pB&&b>=10?7:b===15?12:0)}
    else if(P.bpat==='pulse'){if(b%2===0)hit(1.1,pB&&b===14?12:pB&&b===12?7:0);else if(pB&&b===15)hit(.6,12)}
    else if(P.bpat==='off'){if(b%4===2)hit(1.4,pB&&b===14?12:pB&&b===10?7:0);else if(pB&&b===12)hit(.9,7)}
    else if(P.bpat==='hold'&&pB&&(b===8||b===12)){const ff=mtof(bassM+(b===8?7:12));[A.b1,A.b2].forEach(o=>o.frequency.setTargetAtTime(ff,t,.09));A.b3.frequency.setTargetAtTime(ff/2,t,.09);trPush(TR.bass,t,bassM+(b===8?7:12),.09);bassBup=true}
    else if(P.bpat==='grid'){const G=curGrid(),v=G.b[b];if(v){let n=1;while(n<4&&!G.b[(b+n)%16])n++;hit(n*.9,[0,0,7,12][v])}else if(b===0&&!G.b.some(x=>x))A.ba.gain.setTargetAtTime(1,t,.02)}
    else if(b%4===0||!was.bass)A.ba.gain.setTargetAtTime(1,t,.02);
  }else if(was.bass&&!bassOwned())A.ba.gain.setTargetAtTime(0,t,.05);
  was.bass=bOn;
  /* counter line */
  const cOn=on('counter');
  if(cOn&&!was.counter){
    const m=cCur,tc=Math.max(.004,(.08+glideSec()*.45)/4);
    A.c1.frequency.setTargetAtTime(mtof(m),t,tc);A.c2.frequency.setTargetAtTime(mtof(m),t,tc);
    A.ca.gain.setTargetAtTime(.95,t,.012);A.ca.gain.setTargetAtTime(.55,t+.1,.25);trPush(TR.lead,t,m,tc);
  }else if(!cOn&&was.counter)A.ca.gain.setTargetAtTime(0,t,.08);
  was.counter=cOn;
  arpStep(b,t,dur);hopStep(s,t,sd);sparkStep(s,t,sd);jzStep(s,t,sd);freezeSync(t);
  /* ARP 2: a second arpeggio with its own shape, speed, place and sound */
  arp2Step(b,t,dur);
  
  /* FILTER MOVE: the whole synth opens and closes in rhythm */
  {const F=A.fr.frequency,m=on('stab')&&srK()[0]==='f'?{fpump:'pump',fwob:'wob',fgate:'gate',fsweep:'sweep',ffade:'fade',fswell:'swell',fbreath:'breath',fdub:'dub',fstep:'steps',fdbl:'dbl'}[srK()]:'off',TG2=[1,0,1,1,0,1,1,0,1,0,1,1,0,1,1,0];
    if(m==='pump'){if(b%4===0){F.setTargetAtTime(350,t,.006);F.setTargetAtTime(16000,t+.04,sd*1.3)}}
    else if(m==='wob'){if(b%2===0){F.setTargetAtTime(9000,t,.02);F.setTargetAtTime(450,t+sd*.5,sd*.55)}}
    else if(m==='gate'){if(TG2[b]){F.setTargetAtTime(12000,t,.004);F.setTargetAtTime(260,t+dur*.55,.02)}}
    else if(m==='sweep'){if(b===0)F.setTargetAtTime(500,t,sd*16/7);else if(b===8)F.setTargetAtTime(14000,t,sd*16/7)}
    else if(m==='fade'){if(b%4===0){hold(F,t);F.setTargetAtTime(14000,t,.004);F.setTargetAtTime(380,t+.02,sd*1.1)}}
    else if(m==='swell'){if(b%4===0){hold(F,t);F.setTargetAtTime(380,t,.006);F.setTargetAtTime(14000,t+.03,sd*1.4)}}
    else if(m==='breath'){if(breathT==null&&b===0)breathT=t;if(breathT!=null&&breathT<=t+dur){hold(F,t);F.setValueAtTime(450,Math.max(ctx.currentTime,breathT));F.setTargetAtTime(15000,Math.max(ctx.currentTime,breathT)+.03,sd*16*.35);breathT=null}}
    else if(m==='dub'){if(b%4===2){F.setTargetAtTime(9000,t,.004);F.setTargetAtTime(300,t+sd*.6,.03)}else if(b%4===0)F.setTargetAtTime(300,t,.02)}
    else if(m==='steps'){const SQ=[14000,700,3500,900,9000,600,2200,5000,12000,800,4200,650,7000,1200,2600,16000];F.setTargetAtTime(SQ[b],t,.012)}
    else if(m==='dbl'){if(b%4<2){F.setTargetAtTime(11000,t,.004);F.setTargetAtTime(320,t+sd*.45,.025)}}
    else if(wasF!=='off')F.setTargetAtTime(16000,t,.05);
    wasF=m;}
  /* beat + pump */
  const dOn=on('beat');let k=b%4===0,skipD=false;
  if(fillReq&&s>=fillReq.from){if(s>=fillReq.to){noiseHit(t,'highpass',4500,.5,1.6);fillReq=null}
    else{const n=fillReq.to-s,v=.32+.6*(1-n/Math.max(1,fillReq.to-fillReq.from));if(n===6)revCym(t,6*dur);if(n<=4){snare(t,v);snare(t+dur/2,v*.85)}else if(n<=8||s%2===0)snare(t,v);if(n>4&&n%4===0)kick(t,.85);skipD=true;k=false}}
  /* light beat: a soft kick on the 1 and quiet hats, nothing else */
  if(skipD){}
  else if(dOn&&P.blite){const G=P.grid;k=b===0;if(b===0)kick(t,.7);if(G.h[b])hat(t,(b%4===2?.16:.09)*KIT().hv*(.8+Math.random()*.3),KIT().hl)}
  else if(dOn){const G=curGrid(),F=P.fill||'off',N0=F==='4'?4:8;let N=N0,pb=(barN-1)%N0;
    /* with a loop playing, fills follow the loop: on its last bar (or every 4 or 8 bars inside a long loop) */
    if(loop&&loopSt==='play'){const rel=((s-loop.start)%loop.len+loop.len)%loop.len,bars=loop.len/16,lb=Math.floor(rel/16);if(bars<=N0){N=bars;pb=lb}else pb=lb%N0}
    const fillBar=F!=='off'&&pb===N-1&&b>=8,vr=F==='var'?h(barN%16,b+40):1;k=!!G.k[b];
    /* each step can be normal, accent (louder) or soft (a ghost note) */
    /* Human feel: every hit lands a few ms off and a little louder or softer (the kick stays tightest) */
    const hm=P.dhum??.25,jt=(w=1)=>t+Math.random()*hm*.013*w,vv=r=>([0,1,1.35,.45][G[r][b]]||1)*(1+(Math.random()-.5)*hm*.5);
    /* fills: the last bar of every 4 or 8 bars becomes a snare roll into a crash; Variation also adds small ghost notes */
    if(fillBar){if(b===8||b===12)kick(t);const v=.3+(b-8)/8*.6;snare(t,v);if(b>=12)snare(t+dur/2,v*.8);k=b===8}
    else{
    if(F!=='off'&&pb===0&&b===0&&barN>1)noiseHit(t,'highpass',4500,.55,1.6);
    if(G.k[b]||(F==='var'&&vr<.07&&b%2===0&&b>8))kick(jt(.25),G.k[b]?vv('k'):1);if(G.s[b])snare(jt(.6),vv('s'));else if(F==='var'&&vr<.1&&b%2===1)snare(jt(),.22);
    /* ghost notes: very quiet snare taps around the backbeat, a little different every bar */
    else if(P.dghost==='on'&&!G.k[b]&&G.s.some(x=>x)&&Math.random()<([0,0,0,.22,0,0,0,.7,0,.62,0,.2,0,0,.22,.66][b]))snare(jt(1.4),.1+Math.random()*.09);
    if(G.h[b])chokeOH(t);if(G.o[b])openHat(jt(),(b%4===2?1:.8)*vv('o'));if(G.p[b])perc(jt(),(b%4===0?1:.75)*vv('p'));if(G.m&&G.m[b])smpHit(t,vv('m'));
    if(G.h[b])drumV.push({t,k:4});if(G.c[b])drumV.push({t,k:1});
    if(egThin>.5&&G.h[b]&&b%4!==0&&b%4!==2){}else if(G.h[b]||(F==='var'&&vr<.25&&!G.h[b]))hat(jt(),(G.h[b]?(b%4===2?.3:.17)*vv('h'):.09)*KIT().hv*(.8+Math.random()*.3)*(b%2?.8:1),KIT().hl*(.9+Math.random()*.25)*(b%2?.85:1));}
    if(!fillBar&&egBusy>0){if(!G.h[b]&&Math.random()<egBusy*.9)hat(t,(.05+egBusy*.06)*KIT().hv,KIT().hl*.8);if(egBusy>.55&&b%4===2&&!G.o[b])openHat(t,.35+egBusy*.3)}
    if(!fillBar&&G.c[b]){const cv=vv('c'),ct=jt(.6);noiseHit(ct,'bandpass',1300,.45*cv,.02,A.snB);noiseHit(ct+.012,'bandpass',1300,.45*cv,.02,A.snB);noiseHit(ct+.024,'bandpass',1300,.55*cv,.13,A.snB)}
  }
  if(k&&P.pump+egPump>0){A.pumpG.gain.setTargetAtTime(1-Math.min(1,P.pump+egPump)*.9,t,.004);A.pumpG.gain.setTargetAtTime(1,t+.035,.09);
    /* the arp and the echo and reverb tails breathe with the kick too */
    [[A.dkA,.6],[A.dkD,.75],[A.dkR,.7]].forEach(([n,a])=>{if(!n)return;hold(n.gain,t);n.gain.setTargetAtTime(1-P.pump*a,t,.006);n.gain.setTargetAtTime(1,t+.04,.11)})}
  if(k){const dr=1-(P.bsc??.55)*.9;A.bp.gain.setTargetAtTime(dr,t,.003);A.bp.gain.setTargetAtTime(1,t+.03,.07);
    A.lowDk.gain.setTargetAtTime(.45,t,.003);A.lowDk.gain.setTargetAtTime(1,t+.03,.07)}
}
function tick(){
  if(!playing)return;
  if(document.hidden){const now=ctx.currentTime;while(uiQ.length&&uiQ[0].t<=now)uiQ.shift().f();if(arpV.length>300)arpV=arpV.filter(a=>a.t>now-5);Object.values(TR).flat().forEach(tr=>trAdv(tr,now))}
  /* the phone was busy and the timer came late: wait a moment instead of firing the missed notes all at once
     (that burst sounded like a glitch and a jump in tempo). After a late tick the safety margin grows for a while;
     if it keeps happening, Eco mode switches itself on (Eco: Auto). */
  {const now=ctx.currentTime;
   if(nextT<now-.3)nextT=now+.05;
   else if(nextT<now+.004&&!document.hidden){nextT=now+.02;lateUntil=now+20;lateN++;PERF.late++;
     }}
  perfTick();
  while(nextT<ctx.currentTime+(document.hidden?1.2:(P.lat==='steady'?.2:ecoOn()?.14:.09)+(ctx.currentTime<lateUntil?.1:0)+(QOS>=3?.12:QOS>=1?.04:0))){
    const sd=60/P.bpm/4,sw=P.swing*.3,dur=sd*(step%2?1-sw:1+sw);
    schedStep(step,nextT,dur);nextT+=dur;step++;
  }
}
let fading=0,wakeL=null;
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const wake=on=>{try{if(on&&navigator.wakeLock&&!wakeL)navigator.wakeLock.request('screen').then(w=>{wakeL=w;w.addEventListener('release',()=>wakeL=null)}).catch(()=>{});else if(!on&&wakeL){wakeL.release();wakeL=null}}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&playing)wake(true)});
/* Stop fades everything out over about a second, then stops */
/* hold Play/Stop: every locked button off at once */
function allOff(){Object.keys(latched).forEach(k=>delete latched[k]);Object.keys(held).forEach(k=>held[k]=false);if(ctx){momentsApply();freezeSync(ctx.currentTime)}buzz(20);say('All buttons are off.');paint()}
/* hold a button for a short explanation */
const TIPS={arp:'Arp: tap the left half for Arp 1, the right half for Arp 2 (the 1 and 2 light up when on; both can play). Hold for Dissolve: the chord melts into the arp until you let go. Settings: Sound › Arp and Sound › Arp 2.',arp2:'Arp 2: a second arpeggio with its own shape, speed, place and sound. Switch it with the right half of the Arp button. Settings on Sound › Arp 2.',counter:'A second line that answers the chords, moving a little after each change.',
  beat:'The drums. Tap to cycle: full beat, light beat (soft kick and quiet hats), off. Hold for a drum fill into the next bar. Kit, fills and the step grid are on the Beat tab.',bass:'Bassline: a bass under the chords. It plays the pattern of the bass preset, or your own bass row from the Beat tab. Sounds and presets are on the Play page.',hops:'Chord notes scattered at random over the beat, left and right.',spark:'Spark: a shimmering air layer high above the chords (an octave up, plus a fifth on top). It fades in, glides along with your chords and fades out when you switch it off. Level: Mix › Sparkle.',
  frz:'Freeze: the chord playing now keeps ringing as a soft, slowly shifting drone, while you play new chords on top. Tap to lock, hold to freeze only while held.',oct:'Moves the top of the chord up an octave.',smear:'Long, slow glides between the notes.',build:'Build and drop: hold to build tension (the filter opens, noise rises, the snare rolls faster). Let go and it drops on the next bar. Tap a pad while holding and that chord lands on the drop.',
  stab:'Stab: chops the chords in rhythm: plucks, a pumping, gating or sweeping filter, or a line arp. Pick the style with the Stab button below the pads.',soft:'Makes the chords quieter, so other layers come forward.',nochd:'Mutes the chords; everything else keeps playing.',
  low:'Only the low notes and the lowest chord note play.',vswell:'Two of the notes swell up and down.',vpulse:'The top notes pulse in rhythm.',stag:'The notes come in one by one after each change.',shim:'Adds a shimmer an octave above the top notes.',
  echo:'Echo throw: while you hold it, the chords go into a long dub echo that keeps ringing after you let go. Tap just before a chord change.',wash:'Wash: while you hold it, the chords go into a big reverb that hangs on after you let go.',pedal:'Pedal bass: the bass holds the note it has now while the chords keep moving above it. Switch off to let it follow again.',borrow:'Borrow: while you hold it, the chords take their darker twin from the minor key (the classic sad IV chord). It switches on the next beat.',turn:'Turnaround: while it is on, a quick passing chord plays one beat before every chord change and pulls into the new chord.',lkeysb:'How many keys the lead strip has. Few keys are wide and easy to hit; many keys reach higher and lower. You can also pinch the strip with two fingers.',bkeysb:'How many keys the bass strip has. Few keys are wide and easy to hit; many keys reach higher and lower.',lfolb:'Lead notes: follow the chords (the strip changes with every chord) or stay in key (the same notes all song long).',bpreb:'Bass preset: sound, filter, glide, kick duck and hits in one tap.',bfolb:'Bass notes: follow the chords or stay in key.',lrepb:'Lead hits: hold a note on the lead strip and it repeats in this rhythm. Needs the beat running.',brepb:'Bass hits: hold a note on the bass strip and it repeats in this rhythm. Needs the beat running.',scsave:'Save a scene: tap ＋ Part, then A, B, C or D. The whole jam is stored there.',hook:'Rec lead: tap to record from the next bar (clicks count you in). It stops by itself after the set length; tap again to stop early. Then tap to overdub. Hold for length (1, 2, 4, 8 bars or Free), copy, double, keep half or delete.',hookb:'Rec bass: like Rec lead, for the bass strip. Hold for length, copy, double, keep half or delete.',gundo:'Undo: takes back the last bigger change (a vibe or preset, an option, the beat grid, a loop or part action, loading). Tap again to go further back.',moreb:'More moves: Wash, Spark, Octave up, Smear, Softer, No chords, the Vary moves and the Song row. The number shows how many are on. Beat and bassline: the Mute switch next to the filter pad.',jazz:'Jazz hands: hold for jazz licks that fit each chord and land on the next one. Style, sound and range: Play › Lead Sound ▾ › Jazz.',bloomb:'Breathe: long notes swell in over the chords. Each push alternates: they start on one note and fan out onto the chord, or start on the chord and pull together on its root. They follow the chord if it changes.',
  'cy-arr':'How the notes travel to each new chord: all together, fanning out, one late and so on.',loct:'Moves the lead strip an octave up or down.','cy-lcol':'Which notes the lead strip and the arps use. Dreamy: open, floating extra notes on top of the chord (the classic Gliss sound). In chord: exactly the notes of the chord on screen.','cy-astrum':'Plays a harp run over every new chord. It runs up when the chord moves up and down when it falls, fits the tempo, gets short when chords change fast, and plays softer under your lead while you use the strip.','cy-lsus':'How long strip notes ring: Short, Long or Endless.',qbtn:'How long each chord lasts: tap to switch between 1 bar and 2 bars. Two pads tapped together split it in half.',srbtn:'How Stab plays: plucked rhythms, or a filter that pumps, wobbles, gates or sweeps.',strumb:'Strum: a harp run over every new chord that follows the music: up when the chord rises, down when it falls, softer under your lead. Tap to switch on or off. Presets set it too.',expbtn:'Record a WAV, save the loop as MIDI, or save and open the whole song as a .gliss file.',setbtn:'Pick a set of six chords, change the key, or build your own sets.',
  loop:'Tap to record a loop. While it plays, this opens the loop menu: Overdub, Undo, loop A and B, chain, edit and clear.',lbars:'How many bars the loop records.',rec:'Records what you hear as a WAV file.',mixbtn:'A level for each layer.',savebtn:'Save the whole song in one of four slots.',tl:'The loop bar. Tap it to edit the loop, or to write a new one block by block.'};
Object.keys(CYC).forEach(k=>{if(!TIPS['cy-'+k])TIPS['cy-'+k]=CYC[k][0].charAt(0)+CYC[k][0].slice(1).toLowerCase()+': tap to choose.'});
Object.assign(TIPS,{'cy-preset':'Sets the chord sound, arp sound, lead, ensemble, voicing, tape and drive in one go.','cy-quant':'When a tapped chord lands: next bar, every 2 bars, next beat or right away. The button under the pads switches between 1 and 2 bars.','cy-pre':'When the notes start gliding to the next chord.',
  'cy-lmove':'How the chord notes move: to the closest note, all together, or in big leaps.','cy-lin':'A little extra just before each chord change.','cy-lvar':'Small changes on repeats of the loop: a brighter chord now and then, a different ending for the hook, and a chord in the last half bar that pulls back to the start.','cy-uni':'How many detuned voices each chord note has.',
  'cy-vce':'Close keeps the chord notes together; Open spreads them wide.','cy-ens':'A warm stereo chorus on the chords.','cy-msync':'Follow: Gliss takes its tempo from another device that sends MIDI clock (a drum machine, a synth, a computer), and starts and stops with it. Needs a browser with MIDI: Chrome on Android or a computer, not iPhone or iPad.','cy-msoff':'Only for MIDI clock: moves Gliss a little earlier or later against the other device. If Gliss sounds late, pick an earlier value; change it while both play and listen for the kicks to land together.','cy-lat':'Fast gives the quickest response to your fingers. Steady lets the phone work in bigger steps: notes come a touch later, but busy moments no longer stutter. Changing it restarts the sound for a moment; your chords, loops and parts come back on the first tap.','cy-eco':'Auto turns on Eco mode on weaker phones. Eco uses up to 3 voices per note, the Clean filter, lighter distortion and a shorter reverb, so it does not crackle. Full quality always uses everything.','cy-ftype':'Clean is precise and light on the phone; Ladder is warmer and its resonance sings when you sweep the filter pad.','cy-tape':'Worn cassette: slow wobble, hiss and dull highs.','cy-alen':'Short patterns of 3, 5 or 7 notes drift across the beat.','cy-frhy':'Opens and closes the filter in rhythm.'});
let tipT=0,tipShown=false;
document.addEventListener('pointerdown',e=>{const tp0=$('#tip');if(tp0&&!tp0.hidden)tp0.hidden=true;tipShown=false;const el=e.target.closest('.pb,#cyc button,#cycD button,#loct,#qbtn,#srbtn,#strumb,#setbtn,#loop,#lbars,#rec,#mixbtn,#savebtn,#expbtn');if(!el)return;
  const key=el.classList.contains('pb')?el.dataset.k:el.id,txt=TIPS[key];if(!txt)return;if(playing&&el.classList.contains('pb'))return;tipShown=false;clearTimeout(tipT);
  tipT=setTimeout(()=>{const tp=$('#tip'),r=el.getBoundingClientRect();tp.textContent=txt;tp.hidden=false;const w=Math.min(280,innerWidth-20);tp.style.width=w+'px';
    tp.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2))+'px';const above=r.top>140;tp.style.top=above?'':r.bottom+8+'px';tp.style.bottom=above?innerHeight-r.top+8+'px':'';tipShown=true;clearTimeout(tp._auto);tp._auto=setTimeout(()=>{tp.hidden=true},5000)},600)},true);
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,()=>{clearTimeout(tipT);if(!$('#tip').hidden)setTimeout(()=>{$('#tip').hidden=true},1400)},true));
document.addEventListener('click',e=>{if(tipShown&&!e.target.closest('.pb')){e.stopPropagation();e.preventDefault();tipShown=false}},true);
function softStop(){if(!playing||fading)return;const t=ctx.currentTime;hold(A.vol.gain,t);A.vol.gain.setTargetAtTime(0,t,.22);
  fading=setTimeout(()=>{fading=0;stop();hold(A.vol.gain,ctx.currentTime);A.vol.gain.setTargetAtTime(P.vol,ctx.currentTime+.05,.02)},1000);paint()}
function start(){
  if(fading){clearTimeout(fading);fading=0;hold(A.vol.gain,ctx.currentTime);A.vol.gain.setTargetAtTime(P.vol,ctx.currentTime,.05);paint();return}
  if(!ctx)init();ctx.resume();wake(true);
  [hook,hookB].forEach(H=>{if(H.wait){H.wait=false;recOv(H,null)}});
  [hook,hookB].forEach(H=>{if(H.first){H.first=false;const rl=recLen(H);Object.assign(H,{st:'rec',full:true,start:0,len:0,rb:[],closeAt:rl?rl*16:null,early:false})}else if(H.st==='play'||H.st==='dub'){H.st='play';H.start=0}else if(H.st!=='off')Object.assign(H,{st:'off',len:32,rb:[]})});
  /* a chord loop that was playing survives Stop and Play, like the lead and bass loops */
  const keepLoop=loop&&loopSt==='play'?loop:null;
  playing=true;first=true;step=0;queued=-1;preStarted=false;lastCommit=0;cBar=0;chordN=0;was={gate:false,bass:false,counter:false};qAt=-1;barN=0;swS=1;clearLoop();if(keepLoop){loop=keepLoop;loop.start=0;loopSt='play'}ribSound=false;
  Object.values(TR).flat().forEach(tr=>{tr.ev=[];tr.hist=[]});arpV=[];barV=[];
  const t=ctx.currentTime;nextT=t+.08;hold(A.sf.frequency,t);A.sf.frequency.setTargetAtTime(18000,t,.02);
  LN.forEach(L=>L.nodes.vg.gain.setTargetAtTime(1,nextT,.04));A.gate.gain.setTargetAtTime(1,t,.01);
  clearInterval(timer);timer=setInterval(tick,ecoOn()?25:18);tick();paint();
}
/* BUILD & DROP: hold to build up, let go and everything lands together on the next bar */
const bld={on:false,rel:false,breath:false,s0:0,pad:-1,src:null,g:null};
function buildStart(){if(!ctx||!playing){say('Press Play first.');return}const t=ctx.currentTime,T=4*240/P.bpm;
  buildKill(t);Object.assign(bld,{on:true,rel:false,breath:false,rev:false,s0:step,pad:-1,t0:t});
  const sr=ctx.createBufferSource();sr.buffer=A.noise;sr.loop=true;const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=1.4;
  f.frequency.setValueAtTime(450,t);f.frequency.exponentialRampToValueAtTime(7500,t+T);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+T);
  sr.connect(f);f.connect(g);g.connect(A.drum);sr.start(t);bld.src=sr;bld.g=g;
  hold(A.fc.frequency,t);A.fc.frequency.setTargetAtTime(650,t,.08);A.fc.frequency.setTargetAtTime(18000,t+.35,T/3);
  bloomShot('div');buzz(10);paint()}
function buildEnd(){if(!bld.on)return;bld.on=false;bld.rel=true;paint()}
function buildKill(t){if(bld.src){try{bld.g.gain.cancelScheduledValues(t);bld.g.gain.setTargetAtTime(0,t,.02);bld.src.stop(t+.2)}catch(e){}}bld.src=null;bld.g=null}
function buildStep(s,b,t){if(!bld.on&&!bld.rel)return;const sd=60/P.bpm/4;
  if(bld.rel&&b===0&&s>bld.s0){/* the drop */bld.rel=false;bld.breath=false;buildKill(t);
    [A.bkS,A.bkX].forEach(n=>{hold(n.gain,t);n.gain.setTargetAtTime(1,t,.003)});hold(A.fc.frequency,t);A.fc.frequency.setTargetAtTime(18000,t,.02);
    kick(t,1.25);subDrop(t);noiseHit(t,'highpass',4500,.3,1.9);noiseHit(t,'bandpass',7200,.16,1.3);
    hold(A.thW.gain,t);A.thW.gain.setTargetAtTime(1.2,t,.01);A.thW.gain.setTargetAtTime(0,t+4*sd,.2);
    if(bld.pad>=0){queued=bld.pad;qAt=s;qUser=true;preStarted=false;bld.pad=-1}uiQ.push({t,f:paint});return}
  if(bld.rel&&!bld.rev&&b>=6&&b<14){bld.rev=true;revCym(t,(14-b)*sd)}
  if(bld.rel&&b===14&&!bld.breath){/* a short breath of silence before the drop */bld.breath=true;buildKill(t);
    [A.bkS,A.bkX].forEach(n=>{hold(n.gain,t);n.gain.setTargetAtTime(0,t,.01)});return}
  if(bld.breath)return;
  const el=s-bld.s0,bar=Math.floor(el/16),div=bar<1?4:bar<2?2:1;if(el>=0&&s%div===0)snare(t,.22+.6*Math.min(1,el/64))}
function stop(){gPh(-1);if(ctx)airOff(ctx.currentTime);
  if(ctx)buildKill(ctx.currentTime);if(bld.breath&&ctx)[A.bkS,A.bkX].forEach(n=>{hold(n.gain,ctx.currentTime);n.gain.setTargetAtTime(1,ctx.currentTime,.01)});Object.assign(bld,{on:false,rel:false,breath:false,pad:-1});
  playing=false;wake(false);delete latched.frz;held.frz=false;loopOn.frz=false;freezeSync(ctx.currentTime);clearInterval(timer);const t=ctx.currentTime;
  LN.forEach(L=>{hold(L.nodes.vg.gain,t);L.nodes.vg.gain.setTargetAtTime(0,t,.12)});
  A.bend.offset.setTargetAtTime(0,t,.05);hold(A.fr.frequency,t);A.fr.frequency.setTargetAtTime(16000,t,.05);A.lin.gain.setTargetAtTime(1,t,.05);A.rzg.gain.setTargetAtTime(0,t,.05);applyMacros();
  strumEnd(t);[A.ba,A.aa,A.ca,A.ra,A.ha].forEach(n=>{hold(n.gain,t);n.gain.setTargetAtTime(0,t,.06)});
  queued=-1;queue2=-1;qUser=false;paint();
}

/* ---------- hand glide between pads ---------- */
const padUnder=e=>{const el=document.elementFromPoint(e.clientX,e.clientY),pd=el&&el.closest('.pad');return pd?+pd.dataset.i:-1};
let mTap=0,liftPend=0,lbank=[null,null],lslot=0,pendSlot=-1;
let odState={},fTouch={},chain='',ci=0,hook={st:'off',start:0,len:32,rb:[]},hookB={st:'off',start:0,len:32,rb:[]},hsL={slot:0,bank:[null,null],pend:-1},hsB={slot:0,bank:[null,null],pend:-1},bassLive=null,bassSeg=-1,hookSeg=-1,capRing=new Array(64),lastPlay=-1e9;
/* keep the bars of lead that end at 'end' (a bar line): 2 bars, or 1 if the first was empty; it starts repeating on the next bar line */
/* the lead loop button: tap to record (from the next bar), tap again to close the loop at the end of that bar.
   While it plays: tap to overdub, tap again to stop overdubbing. Hold to delete. */
/* a loop remembers its notes as places on the full strip, so changing Keys (or Range) later does not change what it plays */
function ribFull(H,x){if(x==null||!H.full)return x;const z=+(H===hookB?P.bzoom:P.lzoom)||0;if(!z)return x;
  const n=(H===hookB?bassLad():strumLad()).length,k=Math.min(n,Math.max(z===1?6:5,Math.round(n*(z===1?.66:.45)))),a=Math.round((n-k)/2);return (a+Math.min(k-1,Math.floor(x*k))+.5)/n}
function looperStep(H,live,s,b,t,name,play,end){
  if(b===0&&hsOf(H).pend>=0){hSwap(H,s);if(H.st==='off')end(t);uiQ.push({t,f:paint})}
  /* armed: count the beats down on the strip itself, with a soft tick, so the start is never a surprise */
  if(H.st==='arm'){const left=(H.armAt??(s-b+16))-s;
    if(left>0&&left<=16&&left%4===0){const n=left/4;recClick(t,false,.3);uiQ.push({t,f:()=>{buzz(12);recOv(H,n,'arm')}})}
    if(left<=0){H.st='rec';H.full=true;H.start=s;H.rb=[];const rl=recLen(H);if(rl)H.closeAt=s+rl*16;recClick(t,true,.36);uiQ.push({t,f:()=>{buzz(45);paint()}})}}
  /* while recording without drums you still hear a soft click on every beat */
  if(H.st==='rec'&&b%4===0&&s>H.start&&(!on('beat')||MUTE.d||(SOLO&&SOLO!=='d')))recClick(t,b===0,.14);
  if(H.st==='rec'){const o=s-H.start;H.rb[o]=ribFull(H,live);if(b%4===0)uiQ.push({t,f:recLabels});
    if((H.closeAt!=null&&s+1>=H.closeAt)||o+1>=128){const kept=H.rb.some(x=>x!=null);H.len=o+1;H.closeAt=null;H.early=false;H.st=kept?'play':'off';
      uiQ.push({t,f:()=>{paint();say(kept?name+' loop: '+Math.round(H.len/16)+' bar'+(H.len>16?'s':'')+'. Tap to overdub, hold for copy, double or delete.':'Nothing played, so no '+name.toLowerCase()+' loop was kept.')}})}}
  if((H.st==='play'||H.st==='dub')&&s>=H.start){const o=((s-H.start)%H.len+H.len)%H.len;
    if(H.st==='dub'&&live!==null)H.rb[o]=ribFull(H,live);const qz=H===hookB?P.bqz:P.lqz,oo=qz==='8'?o-(o%2):o,tt=qz==='sw'&&o%2===1?t+60/P.bpm/4*.36:t;
    const rb=H.rb[oo];if(rb!=null&&live===null)play(rb,tt);else end(t)}}

/* lead and bass each have their own loops A and B, separate from the chord loops */
function hsOf(H){return H===hookB?hsB:hsL}
function hSwap(H,s){const S=hsOf(H),n=S.pend;S.pend=-1;if(n<0||n===S.slot||H.st==='rec'||H.st==='arm')return;
  S.bank[S.slot]=(H.st==='play'||H.st==='dub')?{len:H.len,rb:H.rb}:null;S.slot=n;const x=S.bank[n];
  if(x)Object.assign(H,{st:'play',start:s,len:x.len,rb:x.rb,closeAt:null,early:false});else Object.assign(H,{st:'off',start:0,len:32,rb:[],closeAt:null,early:false})}
function hSlotTap(H){const S=hsOf(H),nm=H===hookB?'Bass':'Lead',n=1-S.slot,N='AB'[n];
  if(H.st==='rec'||H.st==='arm'){say('Finish the recording first.');return}
  if(S.pend>=0){S.pend=-1;say(nm+' stays on '+'AB'[S.slot]+'.');paint();return}
  S.pend=n;if(!playing){hSwap(H,0);say(nm+' loop '+N+(S.bank[n]?'.':' is empty: tap Rec to fill it.'))}
  else say(nm+' loop '+N+' from the next bar'+(S.bank[n]?'.':': it is empty, so tap Rec to fill it.'));paint()}
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('#hab,#hbab');if(x)hSlotTap(x.id==='hab'?hook:hookB)});
/* while the music is stopped, Rec waits for your first note: touching the strip starts the music and the recording together, on beat one */
function recFirstGo(H){H.wait=false;H.first=true;recOv(H,null);start();buzz(45);paint()}
function hookTap(H=hook){const nm=H===hookB?'bass':'lead';
  if(!playing){if(H.wait){H.wait=false;recOv(H,null);say('Cancelled.')}else{H.wait=true;const rl=recLen(H);recOv(H,'PLAY TO START','arm');say('Play your first '+nm+' note: the music starts with it and '+(rl?'records '+rl+' bar'+(rl>1?'s':'')+'.':'records until you tap Rec again.'))}paint();return}
  if(H.st==='off'){/* always at least three clear ticks: if the bar is nearly over, count the whole next bar instead */const nb=step-(step%16)+16;Object.assign(H,{st:'arm',start:0,len:0,rb:[],closeAt:null,armAt:nb-step>=12?nb:nb+16});recOv(H,'GET READY','arm');const rl=recLen(H);say(rl?'Count-in, then '+rl+' bar'+(rl>1?'s':'')+' of recording; it stops by itself. Hold Rec to change the length.':'Count-in, then play; tap again to close the loop.')}
  else if(H.st==='arm'){Object.assign(H,{st:'off',len:32,rb:[]});say('Cancelled.')}
  else if(H.st==='rec'){H.closeAt=Math.ceil((step+1)/16)*16;H.early=true;say('Stopping at the end of this bar.')}
  else if(H.st==='play'){H.st='dub';say('Overdub: what you play replaces that part. Tap again to stop.')}
  else if(H.st==='dub'){H.st='play';say('Overdub off.')}
  paint()}
/* hold Rec: copy the loop to the other ribbon, double it, keep half, or delete it */
function recMenu(H){const nm=H===hook?'Lead':'Bass',O=H===hook?hookB:hook,on=H.st==='play'||H.st==='dub',bars=Math.round((H.len||0)/16);
  const rk=H===hookB?'brl':'lrl',rv=P[rk]||'2';
  $('#pbox').innerHTML='<h2>'+nm+' loop<button class="chip" id="pclose">Close</button></h2><div class="opt"><div>Length <small style="color:var(--mute)">recording stops by itself</small></div><div class="seg" id="rlen">'+[['1','1 bar'],['2','2 bars'],['4','4 bars'],['8','8 bars'],['free','Free (tap to stop)']].map(([v,n])=>`<button data-v="${v}" class="${rv===v?'on':''}">${n}</button>`).join('')+'</div></div><div class="lmenu">'+
    `<button class="chip" data-a="copy" ${on?'':'disabled'}>Copy to ${H===hook?'bass':'lead'}<small>${on?'The same phrase on the '+(H===hook?'bass, low':'lead, high')+'; it replaces what is there':'Record a loop first'}</small></button>`+
    `<button class="chip" data-a="dbl" ${on&&H.len<=64?'':'disabled'}>Double length<small>${on?bars+' → '+bars*2+' bars: room to overdub a variation':'Record a loop first'}</small></button>`+
    `<button class="chip" data-a="half" ${on&&H.len>=32?'':'disabled'}>Keep the first half<small>${on&&H.len>=32?bars+' → '+bars/2+' bars':'Needs a loop of 2 bars or more'}</small></button>`+
    `<button class="chip danger" data-a="del" ${H.st!=='off'?'':'disabled'}>Delete<small>Removes this loop</small></button></div>`;
  $('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
  $('#rlen').onclick=e=>{const b=e.target.closest('button');if(!b)return;P[rk]=b.dataset.v;save();document.querySelectorAll('#rlen button').forEach(x=>x.classList.toggle('on',x===b));recLabels()};
  $('#pbox .lmenu').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;snapAll((H===hook?'lead':'bass')+' loop change');
    if(a==='copy'){Object.assign(O,{st:'play',start:H.start,len:H.len,rb:H.rb.slice(0,H.len),closeAt:null,full:!!H.full});say('Copied to the '+(H===hook?'bass':'lead')+'.')}
    else if(a==='dbl'){const r=H.rb.slice(0,H.len);H.rb=r.concat(r);H.len*=2;say('Now '+H.len/16+' bars.')}
    else if(a==='half'){H.len/=2;H.rb=H.rb.slice(0,H.len);say('Now '+H.len/16+' bars.')}
    else if(a==='del')hookDel(H);
    $('#pick').classList.remove('open');paint()}}
function hookDel(H=hook){if(H.st!=='off')snapAll('deleting the '+(H===hook?'lead':'bass')+' loop');const had=H.st!=='off';Object.assign(H,{st:'off',start:0,len:32,rb:[],closeAt:null});if(ctx){if(H===hook&&hookSeg>=0)strumEnd(ctx.currentTime);if(H===hookB&&bassSeg>=0)bassStop(ctx.currentTime)}if(H===hook)hookSeg=-1;else bassSeg=-1;paint();if(had)say((H===hook?'Lead':'Bass')+' loop deleted.')}
const AK=['filt','res','chd','space','drv','energy'];
const touching=k=>k==='filt'||k==='res'?xyDown:performance.now()-(fTouch[k]||0)<700;
/* end of the first recording pass: keep only the knobs that really moved, and hand locked buttons over to the loop */
const SK=['snd','uni','asnd','lead','lmode','ens','vce','tape','drv','ftype','lsus','astrum'];
const snapSnd=()=>{const o={};SK.forEach(k=>o[k]=P[k]);return o};
function applySnd(sn){if(!sn)return;const ch=SK.filter(k=>sn[k]!==undefined&&sn[k]!==P[k]);if(!ch.length)return;
  if(ch.includes('snd')){P.snd=sn.snd;applySound()}if(sn.uni!==undefined&&sn.uni!==P.uni){P.uni=sn.uni;buildLines()}
  SK.forEach(k=>{if(sn[k]!==undefined)P[k]=sn[k]});applyLead();applyFx();applyArpSnd();applyMacros();UIR.forEach(f=>f());paint()}
function loopDone(){const lp=loop;if(!lp)return;lp.snd=snapSnd();lp.au={};const a0=lp.au0||[];
  AK.forEach((k,j)=>{let v=[],last=null;for(let o=0;o<lp.len;o++){if(a0[o])last=a0[o][j];v.push(last)}const f=v.find(x=>x!==null);if(f===undefined)return;v=v.map(x=>x===null?f:x);
    if(Math.max(...v)-Math.min(...v)>.02)lp.au[k]=v});delete lp.au0;
  const used={};lp.mv.forEach(m=>m&&Object.keys(m).forEach(k=>used[k]=1));Object.keys(used).forEach(k=>delete latched[k])}
let barFlash=0,clearArm=0,undoSt=[];const snapLoop=()=>{if(loop){undoSt.push(JSON.parse(JSON.stringify({ev:loop.ev,mv:loop.mv,im:loop.im,au:loop.au||{},brk:loop.brk||{},sr:loop.sr||{},len:loop.len})));if(undoSt.length>12)undoSt.shift()}};
/* ---------- freeze: the current chord keeps sounding as a slowly shifting drone ---------- */
let frz=null;
function freezeSync(t){
  const want=on('frz');if(!ctx||!!frz===want)return;
  if(want){const out=ctx.createGain(),lp=ctx.createBiquadFilter(),lfo=ctx.createOscillator(),lg=ctx.createGain(),nodes=[out,lp,lfo,lg];
    lp.type='lowpass';lp.frequency.value=2600;lp.Q.value=1.5;lfo.frequency.value=.07;lg.gain.value=1400;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
    out.gain.setValueAtTime(0,t);out.gain.setTargetAtTime(.55,t,.08);lp.connect(out);out.connect(A.synth);
    LN.forEach((L,i)=>{const m=L.midi+(lbLast[i]||0)/100;[-1,1].forEach(sg=>{const o=ctx.createOscillator(),og=ctx.createGain(),dl=ctx.createOscillator(),dg=ctx.createGain();
      o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=sg*9;dl.frequency.value=.05+Math.random()*.12;dg.gain.value=9;dl.connect(dg);dg.connect(o.detune);
      og.gain.value=(L.low?.5:.32)/Math.sqrt(6);o.connect(og);og.connect(lp);o.start(t);dl.start(t);nodes.push(o,og,dl,dg)})});
    frz={out,nodes};
  }else{const f=frz;frz=null;f.out.gain.setTargetAtTime(0,t,.9);setTimeout(()=>f.nodes.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}}),6000)}
}

/* ---------- filter XY pad: left-right = cutoff, up-down = resonance; it stays where you leave it ---------- */
const xyp=$('#xyp'),xpx=xyp.getContext('2d');let xw=0,xh=0,xyDown=false;
function xySet(e){const r=xyp.getBoundingClientRect();P.filt=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));P.res=Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height));applyMacros()}
xyp.addEventListener('pointerdown',e=>{e.preventDefault();try{xyp.setPointerCapture(e.pointerId)}catch(x){}xyDown=true;if(loop&&loopSt==='play'&&!odub&&loop.au){delete loop.au.filt;delete loop.au.res}xySet(e)});
xyp.addEventListener('pointermove',e=>{if(xyDown)xySet(e)});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>xyp.addEventListener(ev,()=>{if(xyDown){xyDown=false;save()}}));
function drawXY(){
  const r=xyp.getBoundingClientRect();if(!r.width)return;if(r.width!==xw||r.height!==xh){const d=Math.min(2,devicePixelRatio||1);xw=r.width;xh=r.height;xyp.width=xw*d;xyp.height=xh*d;xpx.setTransform(d,0,0,d,0,0)}
  xpx.clearRect(0,0,xw,xh);{const gr=xpx.createLinearGradient(0,0,xw,0);gr.addColorStop(0,'rgba(255,179,71,0)');gr.addColorStop(1,'rgba(255,179,71,.16)');xpx.fillStyle=gr;xpx.fillRect(0,0,P.filt*xw,xh)}
  xpx.strokeStyle='rgba(141,146,186,.14)';xpx.lineWidth=1;
  for(let k=1;k<4;k++){xpx.beginPath();xpx.moveTo(xw*k/4,0);xpx.lineTo(xw*k/4,xh);xpx.stroke()}xpx.beginPath();xpx.moveTo(0,xh/2);xpx.lineTo(xw,xh/2);xpx.stroke();
  const x=P.filt*xw,y=(1-(P.res??.25))*xh;xpx.fillStyle=css('--mute');xpx.font='600 9px IBM Plex Mono, monospace';xpx.textBaseline='top';xpx.fillText('FILTER →',6,5);xpx.textBaseline='bottom';xpx.fillText('↑ RESO',6,xh-4);
  xpx.fillStyle=css('--hot');xpx.globalAlpha=.25;xpx.beginPath();xpx.arc(x,y,xyDown?18:13,0,7);xpx.fill();xpx.globalAlpha=1;xpx.beginPath();xpx.arc(x,y,6,0,7);xpx.fill();
}

/* ---------- Diverge / Converge: one press starts long notes that slowly fan out from one note into the chord, or come together onto its root ---------- */
const shots={};let breV=[];
/* BREATHE: long notes taken from the chord that is playing. Spread: they start on one middle note and fan out onto the chord's notes.
   Together: they start on the chord's notes and come together on its root. If the chord changes meanwhile, they follow it. */
let breShot=null;
const breNotes=()=>IDX.slice(0,4).map(i=>LN[i].midi).sort((a,b)=>a-b);
const breRoot=()=>{const ch=chordAt(cur),root=(P.key+ch[0])%12,n=breNotes(),mid=(n[1]+n[2])/2;let r=root+12*Math.round((mid-root)/12);return r};
function bloomShot(kind){
  if(!ctx||!playing)return;const t=ctx.currentTime+.02,dur=Math.max(4.5,12*60/P.bpm),notes=breNotes(),mid=Math.round((notes[1]+notes[2])/2);
  const from=kind==='div'?notes.map(()=>mid):notes,to=kind==='div'?notes:notes.map(()=>breRoot());
  const out=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(1400,t);lp.frequency.exponentialRampToValueAtTime(7500,t+dur*.45);lp.frequency.exponentialRampToValueAtTime(2500,t+dur);lp.Q.value=2.2;lp.connect(out);out.connect(A.synth);
  {const d=A.brDk.gain;hold(d,t);d.setTargetAtTime(.45,t,.25);d.setTargetAtTime(1,t+dur-1.6,.6)}
  out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(1,t+.6);out.gain.setValueAtTime(1,t+dur-1.8);out.gain.linearRampToValueAtTime(0,t+dur);
  const nodes=[out,lp],vo=[],ev=from.map((m,i)=>[[t,m,.001],[t+.25,to[i],dur*.2]]);
  from.forEach((m,i)=>{const o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o2.type='triangle';
    [o,o2].forEach((x,j)=>{x.frequency.setValueAtTime(mtof(m),t);x.frequency.setTargetAtTime(mtof(to[i]),t+.25,dur*.11);x.detune.value=(i%2?1:-1)*(j?5:12)});
    g.gain.value=.22;o.connect(g);o2.connect(g);g.connect(lp);o.start(t);o2.start(t);o.stop(t+dur+.05);o2.stop(t+dur+.05);nodes.push(o,o2,g);vo.push([o,o2])});
  ev.forEach(e=>e[1][2]=dur*.11);const b={t,dur,from,ev,kind,vo};breV.push(b);breShot=b;shots[kind]=true;paint();
  setTimeout(()=>{shots[kind]=false;if(breShot===b)breShot=null;paint();nodes.forEach(n=>{try{n.disconnect()}catch(e){}})},dur*1000+150);
}
/* the chord changed while Breathe sounds: its notes glide to the new chord (or its root) */
function breFollow(t){const b=breShot;if(!b||t>b.t+b.dur-.3)return;const n=breNotes(),tg=b.kind==='div'?n:n.map(()=>breRoot()),tc=Math.max(.08,glideSec()*.6);
  b.vo.forEach((pair,i)=>{pair.forEach(o=>{try{o.frequency.cancelScheduledValues(t);o.frequency.setTargetAtTime(mtof(tg[i]),t,tc)}catch(e){}});b.ev[i].push([t,tg[i],tc])})}

