/* ---------- musical state ---------- */
let ctx=null,A={},LN=IDX.map(i=>({midi:60,c:0,nodes:null,low:i>=4})),playing=false,timer=0;
let queue2=-1,qUser=false;
let noRec=false,turnHold=0;let step=0,nextT=0,cur=0,queued=-1,qAuto=false,preStarted=false,lastCommit=0,first=true;
let qAt=-1,loop=null,loopSt='off',barN=0,bass3=7,bass7=10;
const lbV=IDX.map(()=>0),bsT=[0,0,0,0],bsS=[0,0,0,0],trl=IDX.map(()=>0),lbLast=IDX.map(()=>0);let flickI=0;
const BENDS=['TOGETHER','FAN','TRAIL','FOLD'];let trailCool=0;
let chordN=0,wideFlip=0,topDir=0,pool=[60],bassM=36,cPool=[72],cCur=76,cBar=0,cMap={},arpI=0,arpPan=1;
let was={gate:false,bass:false,counter:false};
let odub=false,lpPass=0,loopVar={};const latched={},held={};let visStep=0,arp2I=0,swS=0,linDone=false,wasF='off',loopSeg=-1;
  /* the app always opens with the arps off */
/* MOTION: one fader for how much the chords move. Still -> breathing -> flowing -> wild */
function applyMotion(){const m=P.mot;P.pulse=m<.05?0:Math.min(.85,.3+m*.6);P.drift=m<.4?m*.2:.08+(m-.4)*1.2;P.glide=.25+m*.7;
  P.prate=m<.6?'slow':m<.85?'med':'fast';P.flick=m>.9?'busy':m>.75?'light':'off'}
applyMotion();

if(!P.lmove)P.lmove='smooth';
if(!P.preset)P.preset='custom';if(!P.shsec||P.shsec==='chords')P.shsec='sound';['mxA','mxL','mxR','mxC','mxS'].forEach(k=>{if(P[k]===undefined)P[k]=.5});if(!P.ftype)P.ftype='clean';if(!P.lsus)P.lsus='short';if(!P.astrum)P.astrum='off';if(!P.lcol)P.lcol='dreamy';if(P.vib==null)P.vib=0;if(P.vdel==null)P.vdel=0;if(!P.scoop)P.scoop='off';if(!P.resp)P.resp='off';if(!P.bdive)P.bdive='off';if(!P.smode)P.smode='lead';if(!P.grav)P.grav='on';const DEF={rvb:'hall',dlyt:'ping',glue:.45,width:.45,lomono:'on',tex:'off',texv:.4,eqCl:0,eqCb:0,eqLl:0,eqLb:0,eqAl:0,eqAb:0,lzoom:'0',bzoom:'0',lglon:'on',bglon:'on',lsnap:'off',lrl:'2',brl:'2',llfs:.5,llfd:0,blfs:.26,blfd:.31,lfol:'chord',bfol:'chord',lrep:'off',brep:'off',bpre:'custom',agate:'normal',achance:'100',a2pat:'updn',a2rate:'8',a2oct:'low',a2snd:'soft',lqz:'16',bqz:'16',lglide:0,ltone:1,luni:0,ldly:0,ldt:'8d',lenv:'own',llay:'off',lporta:'legato',bsnd:'reese',bcut:.35,bres:.25,bglide:0,bsub:.55,bdrv:0,bsc:.55};for(const k in DEF)if(P[k]==null)P[k]=DEF[k];if(!P.vibr)P.vibr=5;if(P.trem==null)P.trem=0;if(!P.tremr)P.tremr='8';if(!P.eco)P.eco='auto';if(!P.lat)P.lat='fast';if(!P.msync)P.msync='off';if(!P.mst)P.mst='warm';if(!P.jzs)P.jzs='smooth';if(!P.jzv)P.jzv='piano';if(!P.jzr)P.jzr='mid';if(P.mxJ==null)P.mxJ=.5;if(P.dhum==null)P.dhum=.25;if(!P.dghost)P.dghost='off';if(P.dkt==null)P.dkt=0;if(P.dkl==null)P.dkl=.5;if(!P.dsl)P.dsl='kit';if(P.dcr==null)P.dcr=.27;if(P.drm==null)P.drm=.15;if(P.mlo==null)P.mlo=0;if(P.mhi==null)P.mhi=0;if(P.msoff==null)P.msoff='0';if(!P.llsy)P.llsy='off';if(!P.blsy)P.blsy='off';if(!P.asnd)P.asnd='saw';if(P.alen===undefined)P.alen=0;if(!P.vce)P.vce='close';if(!P.push)P.push='off';if(P.energy==null)P.energy=42;if(!P.ens)P.ens='off';if(!P.tape)P.tape='off';if(P.drv===undefined)P.drv=.2;
if(P.lvar===undefined)P.lvar=true;if(!P.srhy)P.srhy='8';if(P.slen===undefined)P.slen=.35;if(!P.gridp)P.gridp='four';if(!P.fill)P.fill='off';if(!P.kit)P.kit='classic';if(P.dvol===undefined)P.dvol=.75;
const UIR=[];if(!LEADS[P.lead])P.lead='bell';if(!P.lmode)P.lmode='pluck';if(!SOUNDS[P.snd])P.snd='saw';
let loopOn={};const bsL=[0,0,0,0];
let ribLive=null,ribSound=false,ribM=0;
const on=k=>k==='counter'?P.resp==='counter':k!=='hops'&&!!(latched[k]||held[k]||loopOn[k]);
function clearLoop(){loopSt='off';loop=null;odub=false;loopOn={};for(let k=0;k<4;k++)bsL[k]=0;
  if(ctx)applyDetune()}
/* lead ribbon: finger position picks a note of the current chord, and it glides between them */


const mtof=m=>440*Math.pow(2,(m-69)/12);
const h=(a,b)=>{const x=Math.sin((a+1)*127.1+(b+1)*311.7+P.seed*17.3)*43758.5453;return x-Math.floor(x)};
const FLV={};const flav=i=>i>5?0:(FLV[P.set]||[])[i]||0;
let qF=null,curF=null,pedalPc=null,pedalLo=null;const effF=i=>i===queued&&qF!=null?qF:i===cur&&curF!=null?curF:flav(i);
const BRIGHT={six9:'lyd',sus2:'add9',hdim:'m7',quart:'sus',aug:'lyd',maj9:'lyd',lyd:'add9',add9:'lyd',m9:'sus',m11:'sus',min:'add9',mM:'m9',m7:'sus',m6:'sus',d13:'sus',sus:'d13',alt:'d13',b9:'d13'};
const DARK={six9:'m6',sus2:'min',hdim:'m6',quart:'m11',aug:'maj9',maj9:'m9',lyd:'maj9',add9:'min',m9:'mM',m11:'mM',min:'mM',mM:'m6',m7:'mM',m6:'mM',d13:'b9',sus:'b9',alt:'b9',b9:'alt'};
/* swiped pads also move their top two notes: up an octave when brighter, down when darker */
function flavShift(nx,pi){const f=effF(pi);if(!f)return nx;const o=[0,1,2,3].sort((a,b)=>nx[a]-nx[b]),r=nx.slice();
  [o[3],o[2]].forEach(i=>{const m=r[i]+12*f;if(m<=96&&m>=46)r[i]=m});return r}
let TA=[7,'d13'];
function chordAt(i){if(i===6)return TA;const c=(P.padE&&P.padE[P.set]&&P.padE[P.set][i])||SETS[P.set].c[i],f=effF(i)||(loop&&loopSt==='play'&&P.lvar!==false&&lpPass%4===2&&loop.ev.length>1&&i===loop.ev.slice().sort((a,b)=>a.o-b.o)[1].pad?1:0);let r=f>0?[c[0],BRIGHT[c[1]]]:f<0?[c[0],DARK[c[1]]]:c;if(i!==6)r=padX(i,r);return r}
function isMinQ(q){return ['m9','m11','min','mM','m7','m6','hdim'].includes(q)}
/* borrow: the chord's darker twin from the minor key (iv, bVI, bVII, bIII…); minor chords borrow the major colour instead */
function borrowOf(c){const r=c[0],q=c[1],dom=['d13','sus','alt','b9'].includes(q);
  if(isMinQ(q)){if(r===9)return[8,'maj9'];if(r===4)return[3,'maj9'];if(r===2&&q!=='hdim')return[2,'hdim'];return[r,'six9']}
  if(dom)return r===7?[10,'add9']:[r,'b9'];if(r===0)return[0,'m9'];if(r===5)return[5,'m6'];if(r===7)return[10,'add9'];return[r,'m9']}
const chordName=i=>{const c=chordAt(i);return NOTE[(P.key+c[0])%12]+Q[c[1]][0]+(c[2]?'/'+NOTE[(P.key+c[0]+c[2])%12]:'')};
function pdx(i){return i>5||!P.padx||!P.padx[P.set]?null:P.padx[P.set][i]||null}
/* the bass note under a chord: its 3rd or its 5th instead of the root (a slash chord like C/E) */
function slashIv(q,sl){const iv=Q[q][1].map(x=>x%12);if(sl===1){const t=iv.find(x=>x===3||x===4);return t!=null?t:iv.includes(5)?5:2}if(sl===2){return iv.includes(7)?7:iv.find(x=>x===6||x===8)??7}return 0}
function padX(i,c){const x=pdx(i);if(!x)return c;let r=x.b?borrowOf(c):c;if(x.s){const v=slashIv(r[1],x.s);if(v)r=[r[0],r[1],v]}return r}
const glideSec=()=>.02+P.glide*P.glide*1.6;
const PERMS=[];(function p(a,r){if(!r.length)PERMS.push(a);r.forEach((x,i)=>p(a.concat(x),r.filter((_,j)=>j!==i)))})([],[0,1,2,3]);

function voicing(ch){
  const root=(P.key+ch[0])%12,base=50+((root-2+12)%12);
  let n=Q[ch[1]][1].map(x=>base+x).sort((a,b)=>a-b);
  while(n[3]>84)n=n.map(x=>x-12);
  return n;
}
/* the two low lines: root and a fifth (or octave) above it, kept close to where they were */
function lowNotes(ch,prevRoot){
  if(ch[2]){const bn=(P.key+ch[0]+ch[2])%12;let a=36+bn;if(prevRoot&&a-12>=31&&Math.abs(a-12-prevRoot)<Math.abs(a-prevRoot))a-=12;return [a+((12-ch[2])%12||12),a]}
  const root=(P.key+ch[0])%12;let a=36+root;if(prevRoot&&a-12>=31&&Math.abs(a-12-prevRoot)<Math.abs(a-prevRoot))a-=12;
  return [a+(ch[1]==='alt'?12:7),a];
}
let vClosed=null;
function openV(n){if(P.vce!=='open')return n;const o=[0,1,2,3].sort((a,b)=>n[a]-n[b]),r=n.slice();const m=r[o[2]]-12;if(m>=45)r[o[2]]=m;else r[o[1]]+=12;return r}
function leadVoices(prev,ch){
  const root=(P.key+ch[0])%12,pcs=Q[ch[1]][1].map(x=>(root+x)%12);
  if(!prev||P.lmove==='par'){
    const v=voicing(ch);if(!prev)return v;
    const order=[0,1,2,3].sort((a,b)=>prev[a]-prev[b]),out=[];order.forEach((li,k)=>out[li]=v[k]);return out;
  }
  if(P.lmove==='wide'){
    wideFlip++;
    return prev.map((p,i)=>{const dir=((i+wideFlip)%2)?1:-1,pc=pcs[(i+wideFlip)%4];let n=p+dir*5;
      while(((n%12)+12)%12!==pc)n+=dir;while(n>86)n-=12;while(n<46)n+=12;return n});
  }
  let best=null,bc=1e9;
  for(const pm of PERMS){
    let cost=0,sum=0;const n=[];
    for(let i=0;i<4;i++){let d=((pcs[pm[i]]-prev[i])%12+12)%12;if(d>6)d-=12;let x=prev[i]+d;if(x<48)x+=12;if(x>84)x-=12;
      n.push(x);cost+=Math.abs(x-prev[i]);sum+=x}
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const df=Math.abs(n[i]-n[j]);if(df===0)cost+=8;else if(df===1)cost+=2}
    cost+=.04*Math.pow(sum/4-65,2);
    if(cost<bc){bc=cost;best=n}
  }
  return best;
}

/* ---------- pitch tracks (shared by sound and scope) ---------- */
const mkTr=v=>({v0:v,t0:0,tg:v,tc:.01,ev:[],hist:[]});
const TR={l:IDX.map(()=>mkTr(60)),d:IDX.map(()=>mkTr(0)),f:IDX.map(()=>mkTr(0)),bass:mkTr(36),lead:mkTr(76),rib:mkTr(76),ld:mkTr(76)};let drumV=[];
const trVal=(tr,t)=>tr.tg+(tr.v0-tr.tg)*Math.exp(-Math.max(0,t-tr.t0)/tr.tc);
function trPush(tr,t,tg,tc){const e={t,tg,tc};let i=tr.ev.length;while(i>0&&tr.ev[i-1].t>t)i--;tr.ev.splice(i,0,e)}
function trAdv(tr,now){while(tr.ev.length&&tr.ev[0].t<=now){const e=tr.ev.shift();tr.v0=trVal(tr,e.t);tr.t0=e.t;tr.tg=e.tg;tr.tc=e.tc}}
let arpV=[],barV=[],uiQ=[];var jzV=[];
function setPitch(i,t,c,tc){LN[i].nodes&&LN[i].nodes.pitch.offset.setTargetAtTime(c,t,tc);trPush(TR.l[i],t,c/100+69,tc)}


/* ---------- performance meter (Help): how hard the sound engine works and how often it fell behind ---------- */
var MS={acc:null,on:false,ticks:0,step:0,has0:false,ts:[],last:0,name:'',lock:false,warned:false},bassBup=false,ribYv=.5;
/* plucked lead notes ring longer the higher you play on the strip, and stop shorter lower down (x0.5 at the bottom, x2 at the top) */
function ribRel(){return Math.pow(4,ribYv-.5)}
var curPad=0;
var PERF={late:0,gap:0,drop:0,load:-1,peak:-1,under:0,w0:0,a0:0,lastW:0,uNow:0,gNow:0},QOS=0;
function perfReset(){PERF.late=0;PERF.gap=0;PERF.drop=0;PERF.under=0;PERF.w0=0;PERF.lastW=0}
function perfInit(){try{const rc=ctx.renderCapacity;if(rc){rc.addEventListener('update',e=>{PERF.load=e.averageLoad;PERF.peak=Math.max(PERF.peak,e.peakLoad);PERF.under=Math.max(PERF.under,e.underrunRatio);PERF.uNow=e.underrunRatio});rc.start({updateInterval:1})}}catch(e){}}
/* called on every scheduler tick: the longest wait between ticks, and how far the sound clock fell behind the wall clock (= dropouts) */
function perfTick(){const w=performance.now();if(document.hidden||!ctx||ctx.state!=='running'){PERF.w0=0;PERF.lastW=0;return}
  if(PERF.lastW){PERF.gap=Math.max(PERF.gap,w-PERF.lastW);PERF.gNow=Math.max(PERF.gNow,w-PERF.lastW)}PERF.lastW=w;
  if(!PERF.w0||w-PERF.w0>4000){if(PERF.w0){const d=(w-PERF.w0)-(ctx.currentTime-PERF.a0)*1000;if(d>8)PERF.drop+=d}PERF.w0=w;PERF.a0=ctx.currentTime}}
function perfText(){if(!ctx)return 'Press Play first, play for a while, then look here.';
  const L=[];L.push(PERF.load>=0?'Sound engine load: <b>'+Math.round(PERF.load*100)+'%</b> now, <b>'+Math.round(PERF.peak*100)+'%</b> at most'+(PERF.under>0?' · ran out of time in '+Math.round(PERF.under*100)+'% of blocks':''):'Sound engine load: this browser does not report it');
  L.push('Sound dropouts: <b>'+Math.round(PERF.drop)+' ms</b> lost in total');L.push('Timer came late: <b>'+PERF.late+'×</b> · longest wait '+Math.round(PERF.gap)+' ms');
  if(MS.on)L.push('MIDI clock: '+(MS.lock&&performance.now()-MS.last<1500?'following <b>'+P.bpm+' bpm</b>'+(MS.name?' from '+MS.name:''):'waiting for a clock'));
  L.push('Overload guard: '+['resting (full quality)','level 1: lighter picture, wider safety margin','level 2: lighter sound (Eco) as well','level 3: maximum saving'][QOS]);
  L.push('Mode: '+(P.lat==='steady'?'Steady':'Fast')+(ecoOn()?' · Eco':'')+' · '+Math.round((ctx.baseLatency||0)*1000)+' ms buffer · '+ctx.sampleRate+' Hz');
  const tip=PERF.under>.02||PERF.load>.8||PERF.drop>150?'The sound engine is overloaded: use Eco or fewer Stack voices (Sound › Advanced).':PERF.late>3||PERF.gap>120?'The phone was busy elsewhere: Timing › Steady (Sound › Advanced) will help most.':'Looks healthy.';
  if(!perfOpen)return '<i>'+tip+'</i> · <a id="perfd" style="color:var(--hot);cursor:pointer">Details ▾</a>';
  return L.join('<br>')+'<br><i>'+tip+'</i> · <a id="perfd" style="color:var(--hot);cursor:pointer">Less ▴</a>'}
var perfOpen=false;
document.addEventListener('click',e=>{if(e.target.id!=='perfd')return;perfOpen=!perfOpen;const el=document.getElementById('perf');if(el)el.innerHTML=perfText()});

/* ---------- overload guard ----------
   Once a second, while playing, Gliss checks how the phone is coping (late timers, lost sound, sound engine load).
   When it struggles, the guard steps up a level and takes weight off; after 20 calm seconds it steps back down.
     1  the picture redraws half as often, and the scheduler keeps a wider safety margin
     2  the sound switches to Eco as well (cheaper reverb, lighter drums) unless Phone load is set to Full
     3  the picture slows right down, the margin grows again, and the texture noise is switched off */
/* stab style: a loop block can carry its own, otherwise the song's */
var srOv='';function srK(){return (srOv&&typeof loopSt!=='undefined'&&loopSt==='play'&&loop?srOv:P.srhy)||'8'}
/* master calibration: with every layer on, Energy and volume at maximum, the Warm master lands at about -10 LUFS */
var MKF=.34;
var GUARD={pl:0,pd:0,bad:0,calm:0};
function guardSet(n){n=Math.max(0,Math.min(3,n));if(n===QOS)return;const up=n>QOS;QOS=n;const e=QOS>=2;
  if(autoEco!==e){autoEco=e;try{if(ctx)applyFx()}catch(x){}}
  try{if(ctx)applyTex()}catch(x){}
  if(up&&QOS>=2)say(QOS===3?'The phone is overloaded: Gliss is saving as much as it can.':'The phone is busy: Gliss lightened the sound to keep it steady.');else if(!up&&QOS===0)say('Back to full quality.')}
function guardTick(){if(!ctx||!playing||document.hidden){GUARD.pl=PERF.late;GUARD.pd=PERF.drop;PERF.gNow=0;return}
  const dl=PERF.late-GUARD.pl,dd=PERF.drop-GUARD.pd,g=PERF.gNow;GUARD.pl=PERF.late;GUARD.pd=PERF.drop;PERF.gNow=0;
  const very=dl>=3||dd>120||PERF.load>.97||PERF.uNow>.1,bad=very||dl>=1||dd>25||PERF.load>.85||PERF.uNow>.02||g>110;
  if(bad){GUARD.calm=0;GUARD.bad++;if(very||GUARD.bad>=2){GUARD.bad=0;guardSet(QOS+1)}}
  else{GUARD.bad=0;if(++GUARD.calm>=20){GUARD.calm=0;guardSet(QOS-1)}}}
setInterval(guardTick,1000);
