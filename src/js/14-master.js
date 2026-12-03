
/* ---------- the master limiter: looks ahead and catches true peaks ----------
   The browser's own limiter reacts after a peak has started, so fast hits slip through and the safety clipper has to catch them.
   This one runs in its own audio thread (an AudioWorklet): it delays the sound by 3 ms, sees every peak coming (also the peaks
   that fall between two samples, found by drawing a smooth curve through them), and turns the level down just in time and just enough.
   If a browser cannot run it, the old limiter stays in place. */
const TPL_CODE=`
class TPL extends AudioWorkletProcessor{
  constructor(){super();this.L=Math.round(sampleRate*.003);this.ceil=.84;this.rel=Math.exp(-1/(sampleRate*.08));
    this.buf=[new Float32Array(this.L+4),new Float32Array(this.L+4)];this.req=new Float32Array(this.L+4);this.w=0;
    this.dq=new Int32Array(this.L+8);this.dv=new Float32Array(this.L+8);this.h=0;this.t=0;this.n=0;
    this.box=new Float32Array(this.L);this.bs=this.L;this.bi=0;for(let i=0;i<this.L;i++)this.box[i]=1;
    this.env=1;this.p=[[0,0,0],[0,0,0]];this.grMax=0;this.tpMax=0;this.cnt=0;
    this.port.onmessage=e=>{if(e.data.ceil)this.ceil=e.data.ceil;if(e.data.rel)this.rel=Math.exp(-1/(sampleRate*e.data.rel))}}
  /* the highest point of a smooth curve through four samples, checked at three spots between the middle two */
  tp(a,b,c,d){let m=Math.max(Math.abs(b),Math.abs(c));for(const t of [.25,.5,.75]){const t2=t*t,t3=t2*t,
    v=b+.5*t*(c-a)+t2*(a-2.5*b+2*c-.5*d)+t3*(1.5*(b-c)+.5*(d-a));const av=Math.abs(v);if(av>m)m=av}return m}
  process(ins,outs){const I=ins[0],O=outs[0];if(!I||!I.length){return true}
    const N=I[0].length,L=this.L,S=this.buf.length+0,cl=this.ceil;
    for(let i=0;i<N;i++){
      let pk=0;for(let c=0;c<2;c++){const x=(I[c]||I[0])[i],p=this.p[c];const v=this.tp(p[0],p[1],p[2],x);if(v>pk)pk=v;p[0]=p[1];p[1]=p[2];p[2]=x}
      if(pk>this.tpMax)this.tpMax=pk;
      const r=pk>cl?cl/pk:1;
      /* the lowest gain needed anywhere in the next 3 ms (a running minimum) */
      const n=this.n++;while(this.t>this.h&&this.dv[(this.t-1)%this.dv.length]>=r)this.t--;this.dq[this.t%this.dq.length]=n;this.dv[this.t%this.dv.length]=r;this.t++;
      while(this.dq[this.h%this.dq.length]<=n-L-1)this.h++;let g=this.dv[this.h%this.dv.length];
      /* let go slowly, grab instantly */
      this.env=g<this.env?g:g+(this.env-g)*this.rel;
      /* a short moving average so the gain change is smooth and done before the peak arrives */
      this.bs+=this.env-this.box[this.bi];this.box[this.bi]=this.env;this.bi=(this.bi+1)%L;const gs=Math.min(this.env,this.bs/L);
      const gr=1-gs;if(gr>this.grMax)this.grMax=gr;
      for(let c=0;c<O.length;c++){const B=this.buf[c%2],x=(I[c]||I[0])[i];const y=B[this.w];B[this.w]=x;O[c][i]=y*gs}
      this.w=(this.w+1)%(L);
    }
    if((this.cnt+=N)>=sampleRate*.1){this.port.postMessage({gr:this.grMax,tp:this.tpMax});this.grMax=0;this.cnt=0}
    return true}}
registerProcessor('gliss-tpl',TPL);`;
var TPL_URL=null;
function tplSetup(){if(!ctx||!ctx.audioWorklet||A.tpl||A.tplTry)return;A.tplTry=true;const c=ctx;
  /* a data: address works in more places (also pages without an origin) than a blob: one; try both */
  const urls=[];try{urls.push('data:application/javascript;base64,'+btoa(TPL_CODE))}catch(e){}try{if(!TPL_URL)TPL_URL=URL.createObjectURL(new Blob([TPL_CODE],{type:'application/javascript'}));urls.push(TPL_URL)}catch(e){}
  const load=i=>i>=urls.length?Promise.reject():c.audioWorklet.addModule(urls[i]).catch(()=>load(i+1));
  load(0).then(()=>{if(c!==ctx||!A.mkup)return;
    const n=new AudioWorkletNode(c,'gliss-tpl',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit'});
    A.tplGR=0;A.tplTP=0;n.port.onmessage=e=>{A.tplGR=Math.max(A.tplGR*.7,e.data.gr);A.tplTP=Math.max(A.tplTP,e.data.tp)};
    try{A.mkup.disconnect(A.lim)}catch(e){}A.mkup.connect(n);n.connect(A.vol);try{A.lim.disconnect()}catch(e){}A.tpl=n;tplParams()}).catch(()=>{})}
/* the master style sets how close to full scale the limiter lets the sound go, and how fast it lets go */
function tplParams(){if(!A.tpl)return;const lt={clean:-1.5,warm:-1.5,punchy:-1.5,loud:-3}[P.mst]??-1.5,lr={clean:.1,warm:.08,punchy:.07,loud:.05}[P.mst]??.08;
  A.tpl.port.postMessage({ceil:Math.min(.89,Math.pow(10,lt/20)),rel:lr})}

/* ---------- the Meter tab (Mix ▾): loudness like the streaming services measure it, peaks, stereo, and the balance of lows, mids and highs ----------
   Loudness uses the broadcast standard's ear-weighting (a gentle high lift and a low cut) on both channels.
   Momentary = the last 0.4 s, short-term = the last 3 s, integrated = everything since Reset, ignoring silence. */
var PM={on:false,blk:[],all:[],pk:0,band:[0,0,0,0],bn:0,cor:[0,0,0]};
function pmSetup(){if(A.pmA||!ctx||!A.safeOut)return;const sp=ctx.createChannelSplitter(2);A.safeOut.connect(sp);A.pmK=[];A.pmR=[];
  for(let c=0;c<2;c++){const hs=ctx.createBiquadFilter();hs.type='highshelf';hs.frequency.value=1681;hs.gain.value=4;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=38;hp.Q.value=-6.02;
    const ak=ctx.createAnalyser();ak.fftSize=4096;sp.connect(hs,c);hs.connect(hp);hp.connect(ak);A.pmK.push(ak);const ar=ctx.createAnalyser();ar.fftSize=4096;sp.connect(ar,c);A.pmR.push(ar)}
  A.pmA=ctx.createAnalyser();A.pmA.fftSize=4096;A.pmA.smoothingTimeConstant=0;A.safeOut.connect(A.pmA);A.pmB=new Float32Array(4096);A.pmF=new Float32Array(2048)}
function pmReset(){PM.blk=[];PM.all=[];PM.pk=0;PM.band=[0,0,0,0];PM.bn=0;PM.cor=[0,0,0]}
const lk=p=>-0.691+10*Math.log10(p+1e-12);
function pmTick(){const el=document.getElementById('pmeter');if(!el||!el.offsetParent)return;if(!ctx||!playing){el.textContent='Press Play to measure.';return}pmSetup();
  const B=A.pmB,n=4096;let ms=0;for(let c=0;c<2;c++){A.pmK[c].getFloatTimeDomainData(B);let s=0;for(let i=0;i<n;i++)s+=B[i]*B[i];ms+=s/n}
  PM.blk.push(ms);if(PM.blk.length>30)PM.blk.shift();PM.all.push(ms);if(PM.all.length>36000)PM.all.shift();
  const L=new Float32Array(n),R=new Float32Array(n);A.pmR[0].getFloatTimeDomainData(L);A.pmR[1].getFloatTimeDomainData(R);let lr=0,ll=0,rr=0,pk=0;
  for(let i=0;i<n;i++){lr+=L[i]*R[i];ll+=L[i]*L[i];rr+=R[i]*R[i];const a=Math.max(Math.abs(L[i]),Math.abs(R[i]));if(a>pk)pk=a}
  PM.cor[0]+=lr;PM.cor[1]+=ll;PM.cor[2]+=rr;PM.pk=Math.max(PM.pk,pk);
  A.pmA.getFloatFrequencyData(A.pmF);const hz=ctx.sampleRate/n,ed=[120,1000,6000,1e9];for(let k=1;k<A.pmF.length;k++){const f=k*hz,p=Math.pow(10,A.pmF[k]/10);PM.band[ed.findIndex(e=>f<e)]+=p}
  const mean=a=>a.reduce((s,v)=>s+v,0)/Math.max(1,a.length),mom=lk(mean(PM.blk.slice(-4))),st=lk(mean(PM.blk));
  /* integrated: 0.4 s blocks, ignore near-silence (−70) and anything 10 LU below the average */
  const b4=[];for(let i=0;i+4<=PM.all.length;i+=1)b4.push(mean(PM.all.slice(i,i+4)));let g=b4.filter(p=>lk(p)>-70);const rel=lk(mean(g))-10;g=g.filter(p=>lk(p)>rel);const it=g.length?lk(mean(g)):-99;
  const cor=PM.cor[0]/Math.sqrt(PM.cor[1]*PM.cor[2]+1e-12),tot=PM.band.reduce((a,b)=>a+b,0)||1,sh=PM.band.map(b=>b/tot*100);
  const pkdb=20*Math.log10(PM.pk+1e-9),db=x=>x<-60?'–':x.toFixed(1);
  const bar=(v,lo,hi,good,col)=>{const p=Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100)),gz=good?`<i style="left:${(good[0]-lo)/(hi-lo)*100}%;width:${(good[1]-good[0])/(hi-lo)*100}%"></i>`:'';return `<span class="pmb">${gz}<b style="width:${p}%;background:${col||'var(--hot)'}"></b></span>`};
  const row=(n,v,b,h)=>`<div class="pmr"><span>${n}</span>${b}<em>${v}</em></div>`+(h?`<div class="pmh">${h}</div>`:'');
  const lufsNote=it<-60?'':it>-9?'Very loud: fine for clubs, streaming will turn it down.':it>-12?'Loud, like most dance and pop releases.':it>-16?'Streaming level (around −14).':'Quiet: lots of room left.';
  const bands=[['Lows (under 120 Hz)',sh[0],[40,72]],['Low mids (120 Hz–1 kHz)',sh[1],[22,50]],['Presence (1–6 kHz)',sh[2],[5,12]],['Air (above 6 kHz)',sh[3],[.7,3]]];
  el.innerHTML=row('Momentary',db(mom)+' LUFS',bar(mom,-40,0))+row('Short-term',db(st)+' LUFS',bar(st,-40,0))+row('Integrated',db(it)+' LUFS',bar(it,-40,0,[-14,-9]),lufsNote)+
    row('Peak',db(pkdb)+' dB',bar(pkdb,-24,0,null,pkdb>-1?'#ff5b6e':'var(--l3)'),pkdb>-1?'Above −1 dB: may distort after streaming conversion.':'')+
    row('Stereo',(isFinite(cor)?cor.toFixed(2):'–'),bar(isFinite(cor)?cor:0,-1,1,[.3,1],cor<0?'#ff5b6e':'var(--l3)'),cor<0?'Out of phase: parts may vanish in mono (phone speakers).':'')+
    '<div class="pmh" style="margin-top:6px">Balance (the shaded zone is where commercial dance and pop tracks sit)</div>'+bands.map(([n,v,z])=>row(n,v.toFixed(v<10?1:0)+'%',bar(v,0,z[1]*1.6,z,v<z[0]||v>z[1]?'#ff9f2e':'var(--l3)'))).join('')}
setInterval(pmTick,100);
document.addEventListener('click',e=>{if(e.target.id==='pmrst')pmReset()});

/* ---------- WAV export at a loudness target ----------
   After recording, Gliss measures the whole take the way streaming services do (integrated LUFS), turns it up or down to the
   target, and runs a look-ahead true-peak limiter so no peak goes above −1 dB. Streaming −14 matches what most services play at;
   Loud −9 is for clubs and DJ sets. */
function kFilt(x,sr){const bq=(type,f,Q,dB)=>{const A_=Math.pow(10,dB/40),w=2*Math.PI*f/sr,al=Math.sin(w)/(2*Q),c=Math.cos(w);let b0,b1,b2,a0,a1,a2;
    if(type==='hs'){const s=2*Math.sqrt(A_)*al;b0=A_*((A_+1)+(A_-1)*c+s);b1=-2*A_*((A_-1)+(A_+1)*c);b2=A_*((A_+1)+(A_-1)*c-s);a0=(A_+1)-(A_-1)*c+s;a1=2*((A_-1)-(A_+1)*c);a2=(A_+1)-(A_-1)*c-s}
    else{b0=(1+c)/2;b1=-(1+c);b2=(1+c)/2;a0=1+al;a1=-2*c;a2=1-al}return [b0/a0,b1/a0,b2/a0,a1/a0,a2/a0]};
  const run=(x,f)=>{const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=f[0]*x[i]+f[1]*x1+f[2]*x2-f[3]*y1-f[4]*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y};
  return run(run(x,bq('hs',1681.97,.7072,4)),bq('hp',38.135,.5003,0))}
function lufsOf(L,R,sr){const a=kFilt(L,sr),b=kFilt(R,sr),bl=Math.round(sr*.4),hop=Math.round(sr*.1),P_=[];
  for(let s=0;s+bl<=a.length;s+=hop){let e=0;for(let i=s;i<s+bl;i++)e+=a[i]*a[i]+b[i]*b[i];P_.push(e/bl)}
  const mean=x=>x.reduce((s,v)=>s+v,0)/Math.max(1,x.length);let g=P_.filter(p=>lk(p)>-70);if(!g.length)return -99;const rel=lk(mean(g))-10;g=g.filter(p=>lk(p)>rel);return lk(mean(g))}
function wavTarget(r,sr,target){const cat=a=>{const o=new Float32Array(r.n);let p=0;for(const b of a){o.set(b.subarray(0,Math.min(b.length,r.n-p)),p);p+=b.length;if(p>=r.n)break}return o};
  const L0=cat(r.L),R0=cat(r.R),now=lufsOf(L0,R0,sr);if(now<-70)return;
  /* the limiter takes a little loudness away, so a second pass makes up the difference */
  let up=target-now,res=tpLevel(L0,R0,sr,Math.pow(10,up/20));
  for(let k=0;k<3&&target-res.lufs>.25;k++){up+=(target-res.lufs)*1.6;res=tpLevel(L0,R0,sr,Math.pow(10,up/20))}
  r.L=[res.L];r.R=[res.R];r.lufs={before:now,after:res.lufs}}
function tpLevel(L0,R0,sr,gain){const L=L0.slice(),R=R0.slice();
  /* gain, then the look-ahead limiter (same idea as the live one): ceiling −1 dB, peaks between samples included */
  const ceil=Math.pow(10,-1.05/20),La=Math.round(sr*.004),rel=Math.exp(-1/(sr*.12)),n=L.length,req=new Float32Array(n);
  for(let i=0;i<n;i++){L[i]*=gain;R[i]*=gain}
  const tpk=(x,i)=>{let m=Math.abs(x[i]);if(i>0&&i+2<n){const a=x[i-1],b=x[i],c=x[i+1],d=x[i+2];for(const t of [.25,.5,.75]){const t2=t*t,t3=t2*t;const v=Math.abs(b+.5*t*(c-a)+t2*(a-2.5*b+2*c-.5*d)+t3*(1.5*(b-c)+.5*(d-a)));if(v>m)m=v}}return m};
  for(let i=0;i<n;i++){const p=Math.max(tpk(L,i),tpk(R,i));req[i]=p>ceil?ceil/p:1}
  /* gain for each sample: the lowest need from here to 4 ms ahead, let go slowly, then averaged over the last 4 ms */
  const m=new Float32Array(n),dq=new Int32Array(n);let h=0,t=0;
  for(let i=n-1;i>=0;i--){while(t>h&&req[dq[t-1]]>=req[i])t--;dq[t++]=i;while(dq[h]>i+La)h++;m[i]=req[dq[h]]}
  let env=1,sum=0;const box=new Float32Array(La).fill(1);sum=La;
  for(let i=0;i<n;i++){env=m[i]<env?m[i]:m[i]+(env-m[i])*rel;sum+=env-box[i%La];box[i%La]=env;const gs=Math.min(env,sum/La);L[i]*=gs;R[i]*=gs}
  return {L,R,lufs:lufsOf(L,R,sr)}}

/* ---------- stems: each part as its own WAV, all in one zip ----------
   Drums, bass, chords, lead (with its echo, the second voice and the jazz answer), arps, effects (reverb and delay returns)
   and the full mix, all the same length, so they line up from the first sample in any music program.
   The stems are taken before the shared master (glue, limiter) and before the filter moves, so mixing them yourself gives
   you full control; the mix file is exactly what you heard. 60 seconds at most, to keep phones from running out of memory. */
var stemRec=null;
const STEMS=[['drums',()=>[A.muD]],['bass',()=>[A.muB]],['chords',()=>[A.brDk,A.ra&&A.ra._to]],['lead',()=>[A.eqLs,A.ldDk,A.co,A.jzM]],['arps',()=>[A.dkA]],['fx',()=>[A.dkR,A.dkD]],['mix',()=>[A.safeOut]]];
function stemToggle(){const b=$('#rec');
  if(!stemRec){if(rec){say('A WAV recording is running: stop it first.');return}if(!ctx)init();if(!playing)start();
    const n=STEMS.length,mg=ctx.createChannelMerger(n*2),sp=ctx.createScriptProcessor(4096,n*2,2),z=ctx.createGain();z.gain.value=0;
    /* the parts run hotter than the finished mix (the master evens them out), so the stems are recorded 12 dB lower: nothing clips, and they keep their levels relative to each other */
    const buses=STEMS.map(([nm,f],k)=>{const g=ctx.createGain(),s=ctx.createChannelSplitter(2);if(nm!=='mix')g.gain.value=.25;f().filter(Boolean).forEach(x=>{try{x.connect(g)}catch(e){}});g.connect(s);s.connect(mg,0,2*k);s.connect(mg,1,2*k+1);return {g,src:f().filter(Boolean)}});
    const sr=ctx.sampleRate,max=sr*60,r=stemRec={mg,sp,z,buses,n:0,max,d:STEMS.map(()=>[]),sr};
    /* each block is turned into 16-bit right away (with a little noise to smooth the rounding), interleaved left/right */
    sp.onaudioprocess=e=>{if(r.n>=r.max){if(!r.full){r.full=true;uiQ.push({t:0,f:()=>stemToggle()})}return}const N=e.inputBuffer.length;
      for(let k=0;k<n;k++){const l=e.inputBuffer.getChannelData(2*k),rr=e.inputBuffer.getChannelData(2*k+1),o=new Int16Array(N*2);
        for(let i=0;i<N;i++){o[2*i]=Math.max(-32767,Math.min(32767,Math.round(l[i]*32766+Math.random()-Math.random())));o[2*i+1]=Math.max(-32767,Math.min(32767,Math.round(rr[i]*32766+Math.random()-Math.random())))}r.d[k].push(o)}r.n+=N};
    mg.connect(sp);sp.connect(z);z.connect(ctx.destination);b.classList.add('on');b.textContent='Stems';say('Recording stems. Press Rec again to stop and save (60 seconds at most).');return}
  const r=stemRec;stemRec=null;b.classList.remove('on');b.textContent='Rec';
  try{r.buses.forEach(x=>{x.src.forEach(s=>{try{s.disconnect(x.g)}catch(e){}});x.g.disconnect()});r.mg.disconnect();r.sp.disconnect();r.z.disconnect()}catch(e){}
  if(!r.n){say('Nothing was recorded.');return}if(!dl){say('Saving is not available here.');return}
  const files=STEMS.map(([nm],k)=>['gliss-'+(k+1)+'-'+nm+'.wav',wav16(r.d[k],r.sr)]);
  dl.save({filename:'gliss-stems.zip',data:zipMany(files)}).then(()=>say('Saved gliss-stems.zip: '+STEMS.length+' WAV files, '+(r.n/r.sr).toFixed(0)+' s each.'))
    .catch(e=>say(e&&e.code==='declined'?'Not saved.':e&&e.code==='host_unavailable'?'This app cannot save files. Open Gliss in a browser to save.':'Could not save the file here.'))}
function wav16(chunks,sr){const n=chunks.reduce((a,c)=>a+c.length,0),b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  const o=new Int16Array(b,44);let p=0;for(const c of chunks){o.set(c,p);p+=c.length}return new Uint8Array(b)}
/* a zip with several files, stored without compression (WAV hardly compresses anyway) */
function zipMany(files){const T=zipStore.t||(zipStore.t=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0}return t})());
  const parts=[],cds=[];let off=0;
  for(const [name,data] of files){let crc=0xFFFFFFFF;for(let i=0;i<data.length;i++)crc=T[(crc^data[i])&255]^(crc>>>8);crc=(crc^0xFFFFFFFF)>>>0;
    const nm=new TextEncoder().encode(name),lh=new DataView(new ArrayBuffer(30)),cd=new DataView(new ArrayBuffer(46));
    lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint32(14,crc,true);lh.setUint32(18,data.length,true);lh.setUint32(22,data.length,true);lh.setUint16(26,nm.length,true);
    cd.setUint32(0,0x02014b50,true);cd.setUint16(4,20,true);cd.setUint16(6,20,true);cd.setUint32(16,crc,true);cd.setUint32(20,data.length,true);cd.setUint32(24,data.length,true);cd.setUint16(28,nm.length,true);cd.setUint32(42,off,true);
    parts.push(lh.buffer,nm,data);cds.push(cd.buffer,nm);off+=30+nm.length+data.length}
  const cdSize=cds.reduce((a,x)=>a+(x.byteLength||x.length),0),eo=new DataView(new ArrayBuffer(22));
  eo.setUint32(0,0x06054b50,true);eo.setUint16(8,files.length,true);eo.setUint16(10,files.length,true);eo.setUint32(12,cdSize,true);eo.setUint32(16,off,true);
  return new Blob([...parts,...cds,eo.buffer])}
