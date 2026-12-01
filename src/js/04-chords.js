/* ---------- chord changes ---------- */
function glideLines(t,pi,arrive){
  const ch=chordAt(pi),prev=LN.slice(0,4).map(l=>l.midi),top0=Math.max(...prev),nx=(()=>{const c=leadVoices(first?null:(P.vce==='open'&&vClosed?vClosed:prev),ch);vClosed=c.slice();return flavShift(openV(c),pi)})();
  topDir=Math.sign(Math.max(...nx)-top0);chordN++;
  const beat=60/P.bpm,SPR=[.45,1,1.6,2.3,.8,1.3],srt=nx.slice().sort((a,b)=>a-b),midM=(srt[1]+srt[2])/2,mid=(midM-69)*100;
  nx.push(...(on('pedal')&&pedalLo!=null?[pedalLo+12,pedalLo]:lowNotes(ch,first?0:LN[5].midi)));
  let arr=P.arr;if(loop&&loopSt==='play'&&P.lvar!==false&&lpPass%4===3)arr=arr==='curve'?'fan':'curve';if(arr==='mix')arr=['curve','fan','fall','late','coll','rise','curve'][(chordN*5+P.seed)%7];
  for(let i=0;i<NL;i++){
    const L=LN[i],old=L.c,c=(nx[i]-69)*100,k=(i+chordN)%NL;L.midi=nx[i];L.c=c;
    if(!first&&arrive<=0&&L.nodes)hold(L.nodes.pitch.offset,t);
    if(first){setPitch(i,t,c,.002);continue}
    /* curved exits: each line leaves at its own moment, slow at first, then swings into the new note */
    if(arr==='curve'){const W=arrive>0?arrive:Math.max(.25,glideSec()*2),fr=[0,.14,.28,.42,.56,.68][k],st=t+W*fr,du=Math.max(.04,W*(1-fr));
      setPitch(i,st,old+(c-old)*.22,du*.3);setPitch(i,st+du*.5,c,du*.11);continue}
    if(arr==='sfan'){setPitch(i,t,mid,arrive>0?arrive/4:.04);setPitch(i,t+(arrive>0?arrive:.16),c,beat*4/4.5);continue}
    /* a long early glide must be finished by the bar: uneven speeds only make some lines arrive sooner, never later */
    let g=arrive>0?arrive*(1-P.spread*.5*(1-SPR[k]/2.3)):glideSec()*(1+P.spread*(SPR[k]-1)),mode=P.slide;
    if(mode==='wild'){mode=['smooth','scoop','over'][Math.random()*3|0];g*=.5+Math.random()*1.4}
    let tt=t+(arrive>0?0:P.stag*beat*.5*(k%4)/3);const tc=Math.max(.002,arrive>0?g/5:g/4),d=c-old;
    if(arr==='fan'){setPitch(i,tt,mid,.03);setPitch(i,tt+.1,c,tc);continue}
    if(arr==='coll'){setPitch(i,tt,c+(nx[i]>=midM?900:-900),.035);setPitch(i,tt+.1,c,tc);continue}
    if(arr==='fall'){setPitch(i,tt,c+700,.03);setPitch(i,tt+.09,c,tc);continue}
    if(arr==='rise'){setPitch(i,tt,c-700,.03);setPitch(i,tt+.09,c,tc);continue}
    if(arr==='late'&&k===0)tt+=arrive>0?arrive:beat;
    if(mode==='scoop'){setPitch(i,tt,Math.min(old,c)-170,.025);setPitch(i,tt+.07,c,tc)}
    else if(mode==='over'){const sg=d?Math.sign(d):(k%2?1:-1),ov=Math.min(260,Math.abs(d)*.35+45);setPitch(i,tt,c+sg*ov,tc*.5);setPitch(i,tt+g*.55,c,tc*.6)}
    else setPitch(i,tt,c,tc);
  }
  counterGo(t,pi,arrive);
}
/* counter line: one held note per chord. It moves the opposite way to the top of the chord, and starts moving together with the early glide. */
function counterGo(t,pi,arrive){
  const ch=chordAt(pi),root=(P.key+ch[0])%12,tones=[0,...Q[ch[1]][1]].map(x=>x%12);
  const lo=(P.creg==='high'&&!leadBusy())?69:52,hi=(P.creg==='high'&&!leadBusy())?88:72,pl=[];
  for(let m=lo;m<=hi;m++)if(tones.includes(((m-root)%12+12)%12))pl.push(m);
  if(cCur<lo||cCur>hi)cCur=(lo+hi)/2;
  const d=-topDir||(chordN%2?1:-1),up=pl.find(m=>m>cCur),dn=pl.slice().reverse().find(m=>m<cCur);
  let c=d>0?(up!==undefined?up:dn):(dn!==undefined?dn:up);if(c===undefined)c=pl[0];
  cCur=c;
  /* the counter answers late: it only starts moving a beat and a half after the chord has landed */
  if(ctx&&on('counter')){const tc=Math.max(.004,(.3+glideSec()*.5)/4),td=first?t:t+(arrive>0?arrive:0)+60/P.bpm*1.5;
    A.c1.frequency.setTargetAtTime(mtof(c),td,tc);A.c2.frequency.setTargetAtTime(mtof(c),td,tc);
    A.ca.gain.setTargetAtTime(.95,td,.03);A.ca.gain.setTargetAtTime(.6,td+.15,.3);trPush(TR.lead,td,c,tc)}
}
let poolRoot=-1,poolTri=[];
function setChord(pi){
  const ch=chordAt(pi),root=(P.key+ch[0])%12;
  const tones=[...new Set([0,...Q[ch[1]][1]].map(x=>x%12))].sort((a,b)=>a-b);
  /* lead colour: Dreamy builds the strip and arps on the chord a fifth up (open, floating tensions); In chord uses exactly the chord on screen */
  let b;if(P.lcol==='chord'){b=48+root;if(b<50)b+=12}else{b=55+root;if(b>61)b-=12}pool=[];
  for(let o=0;o<P.aoct;o++)tones.forEach(x=>pool.push(b+x+12*o));pool.push(b+12*P.aoct);
  poolRoot=b%12;poolTri=Q[ch[1]][1].filter(x=>x>=3&&x<=8).map(x=>(poolRoot+x)%12);
  bassM=31+((root+(ch[2]||0)-7+12)%12);const iv=Q[ch[1]][1];
  if(on('pedal')&&pedalPc!=null){bassM=31+((pedalPc-7+12)%12)}
  bass3=iv.find(x=>x%12===3||x%12===4);if(bass3===undefined)bass3=5;bass3%=12;bass7=iv.find(x=>x%12===10||x%12===11);if(bass7===undefined)bass7=9;bass7%=12;if(on('pedal')&&pedalPc!=null){bass3=0;bass7=0}
  const lo=(P.creg==='high'&&!leadBusy())?69:52,hi=(P.creg==='high'&&!leadBusy())?91:72;cPool=[];
  for(let m=lo;m<=hi;m++)if(tones.includes(((m-root)%12+12)%12))cPool.push(m);
  if(cCur<lo||cCur>hi)cCur=(lo+hi)/2;
}

function commit(t,pi,b){
  {const mine=qUser;uiQ.push({t,f:()=>{const pd=document.querySelector(`.pad[data-i="${pi}"]`);if(pd){pd.classList.remove('land');void pd.offsetWidth;pd.classList.add('land')}if(mine)buzz(12)}})}
  soundStrike(t);curF=qF;qF=null;cur=pi;if(pi<6)curPad=pi;queued=-1;qUser=false;qAuto=false;qAt=-1;linDone=false;A.lin.gain.setTargetAtTime(1,t,.012);
  if(loopSt==='rec'&&loop&&!noRec){let o=step-loop.start;if(P.push==='on'&&(step%16)===14)o=(o+2)%loop.len;loop.ev=loop.ev.filter(e=>e.o!==o);loop.ev.push({o,pad:pi})}
  if(!preStarted)glideLines(t,pi,0);preStarted=false;if(leadM!=null)leadRoom(leadM,t);
  const pBM=bassM;setChord(pi);arpI=0;arp2I=0;spI=0;if(A.grv){hold(A.grv.offset,t);A.grv.offset.setTargetAtTime(0,t,.03)}breathT=t;if(P.scoop==='all'&&!first&&A.scC){hold(A.scC.offset,t);A.scC.offset.setValueAtTime(-160,t);A.scC.offset.setTargetAtTime(0,t+.005,.05)}
  /* late vibrato: the chord starts straight and a wobble fades in later */
  if(P.vdel>0&&!first&&!vtX){const D=Math.max(vibC(),16),dl=P.vdel*240/P.bpm;A.lvg.forEach(g=>{hold(g.gain,t);g.gain.setTargetAtTime(0,t,.03);g.gain.setTargetAtTime(D,t+dl,dl*.35+.05)})}
  if(P.astrum==='on'&&!first)smartStrum(t+.01,pi);if(!first)breFollow(t);
  if(!first)applyVary(t,on('stag'));lastCommit=step;
  if(on('bass')&&!bassOwned()){const f=mtof(bassM),tc=first?.002:(.03+glideSec()*.25)/4;if(P.bdive==='on'&&!first){const sd=60/P.bpm/4,fd=mtof(pBM-5);[A.b1,A.b2].forEach(o=>o.frequency.setTargetAtTime(fd,Math.max(ctx.currentTime,t-sd*3),.07));A.b3.frequency.setTargetAtTime(fd/2,Math.max(ctx.currentTime,t-sd*3),.07)}[A.b1,A.b2].forEach(o=>o.frequency.setTargetAtTime(f,t,P.bdive==='on'?.05:tc));
    A.b3.frequency.setTargetAtTime(f/2,t,tc);trPush(TR.bass,t,bassM,tc)}
  uiQ.push({t,f:paint});first=false;
}

