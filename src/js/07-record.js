/* ---------- record a jam ---------- */
let rec=null,dl=null,tlMsg='',tlMsgT=0;
const say=m=>{tlMsg=m;tlMsgT=performance.now()+6000};
const plainDl={plain:true,save:({filename,data})=>{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));const a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return Promise.resolve({status:'saved'})}};
try{if(window.claude&&claude.use)claude.use('downloads').then(d=>{dl=d;if(d)$('#rec').hidden=false}).catch(()=>{});else{dl=plainDl;$('#rec').hidden=false}}catch(e){}
function encodeWav(r,sr){
  const n=r.n,buf=new ArrayBuffer(44+n*4),v=new DataView(buf),W=(o,str)=>{for(let i=0;i<str.length;i++)v.setUint8(o+i,str.charCodeAt(i))};
  W(0,'RIFF');v.setUint32(4,36+n*4,true);W(8,'WAVE');W(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);W(36,'data');v.setUint32(40,n*4,true);
  let o=44;for(let c=0;c<r.L.length;c++){const l=r.L[c],rr=r.R[c];for(let i=0;i<l.length;i++){v.setInt16(o,Math.round(Math.max(-1,Math.min(1,l[i]))*32766+Math.random()-Math.random()),true);v.setInt16(o+2,Math.round(Math.max(-1,Math.min(1,rr[i]))*32766+Math.random()-Math.random()),true);o+=4}}
  return new Uint8Array(buf);
}
/* the playing loop as a MIDI file: chords, low notes and the lead strip, each on its own track */
function loopMidi(){const hl=h=>(h.st==='play'||h.st==='dub')?h.len:0,lp=loop&&loop.ev&&loop.ev.length?loop:{len:Math.max(hl(hook),hl(hookB),64),ev:[{o:0,pad:cur}],im:[]};if(!loop&&!hl(hook)&&!hl(hookB)&&!on('beat'))return null;
  const T=24,ev=lp.ev.map(e=>P.push==='on'&&e.o%16===0?Object.assign({},e,{o:(e.o-2+lp.len)%lp.len}):e).sort((a,b)=>a.o-b.o),segs=[];
  if(ev[0].o>0)segs.push({o:0,pad:ev[ev.length-1].pad,f:ev[ev.length-1].f});ev.forEach(e=>segs.push(e));
  const chOf=(i,f0)=>{const c=(P.padE&&P.padE[P.set]&&P.padE[P.set][i])||SETS[P.set].c[i],f=f0!=null?f0:flav(i);return padX(i,f>0?[c[0],BRIGHT[c[1]]]:f<0?[c[0],DARK[c[1]]]:c)};
  const wf=wideFlip,tr=[[],[],[],[],[],[],[]],add=(k,tk,on,n,v)=>tr[k].push([tk,on,n,v]);let prev=null,pr=0;
  segs.forEach((sg,j)=>{const end=(j+1<segs.length?segs[j+1].o:lp.len)*T,st=sg.o*T,ch=chOf(sg.pad,sg.f);if(end<=st)return;
    let up,c0;try{c0=leadVoices(prev,ch)}catch(e){c0=voicing(ch)}prev=c0;up=flavShift(openV(c0),sg.pad);const lo=lowNotes(ch,pr);pr=lo[1];
    up.forEach(n=>{add(0,st,1,n,90);add(0,end,0,n,0)});lo.forEach(n=>{add(1,st,1,n,95);add(1,end,0,n,0)})});wideFlip=wf;
  let ln=null;const chordAtStep=o=>{let c=segs[0];segs.forEach(x=>{if(x.o<=o)c=x});return chOf(c.pad)};
  for(let o=0;o<=lp.len;o++){const im=o<lp.len?lp.im[o]:null,rb=im&&im.rb!=null?im.rb:null;let m=null;
    if(rb!==null){const ch=chordAtStep(o),root=(P.key+ch[0])%12,pcs=[0,...Q[ch[1]][1]].map(x=>(root+x)%12),l=[];for(let n=60;n<=93;n++)if(pcs.includes(n%12))l.push(n+(P.loct||0));m=l[Math.min(l.length-1,Math.floor(rb*l.length))]}
    if(m!==ln){if(ln!==null)add(2,o*T,0,ln,0);if(m!==null)add(2,o*T,1,m,100);ln=m}}
  /* lead and bass loops from the Play page, repeated over the length */
  const ladAt=(o,lo,hi,z)=>{const ch=chordAtStep(o),root=(P.key+ch[0])%12,pcs=[0,...Q[ch[1]][1]].map(x=>(root+x)%12),l=[];for(let n=lo;n<=hi;n++)if(pcs.includes(n%12))l.push(n);return zoomL(l,z)};
  const emitL=(H,k,lo,hi,z,oc)=>{if(!hl(H)||H.auto)return;let cur2=null;
    for(let o=0;o<=lp.len;o++){const rb=o<lp.len?H.rb[o%H.len]:null;let m=null;if(rb!=null){const l=ladAt(o,lo,hi,z);m=l[Math.min(l.length-1,Math.floor(rb*l.length))]+oc}
      if(m!==cur2){if(cur2!==null)add(k,o*T,0,cur2,0);if(m!==null)add(k,o*T,1,m,100);cur2=m}}};
  emitL(hook,3,60,93,hook.full?0:P.lzoom,P.loct||0);emitL(hookB,4,31,55,hookB.full?0:P.bzoom,0);
  /* the Beat tab: bassline row and drums, part B where it plays */
  if(on('beat')||(P.grid&&P.grid.b.some(v=>v))){const DN={k:36,s:38,h:42,o:46,c:39,p:37,m:60};
    for(let o=0;o<lp.len;o++){const bar=Math.floor(o/16)+1,G=(P.bvar!=='0'&&P.gridB&&bar%(+P.bvar)===0)?P.gridB:P.grid,b=o%16;if(!G)continue;
      if(on('beat'))for(const r in DN)if(G[r]&&G[r][b]){const lv=G[r][b],vel=lv===2?127:lv===3?(r==='h'?40:55):(r==='h'?80:105);add(6,o*T,1,DN[r],vel);add(6,o*T+12,0,DN[r],0)}
      const v=G.b&&G.b[b];if(v&&on('bass')&&hookB.auto&&P.bpat==='grid'){const ch=chordAtStep(o),root=(P.key+ch[0])%12,m=36+((root-0+12)%12)+[0,0,7,12][v];let n=1;while(n<4&&!G.b[(b+n)%16])n++;add(5,o*T,1,m,100);add(5,(o+n)*T-2,0,m,0)}}}
  /* the bassline when it plays a preset pattern (not your own bass row) */
  if(on('bass')&&hookB.auto&&P.bpat!=='grid'){const PT={hold:[0],pulse:[0,2,4,6,8,10,12,14],off:[2,6,10,14],gate:[...Array(16).keys()],gal:[0,2,3,4,6,7,8,10,11,12,14,15]}[P.bpat]||[0];
    for(let o=0;o<lp.len;o++){const b=o%16;let isNew=segs.some(x=>x.o===o);if(!PT.includes(b)&&!(P.bpat==='hold'&&isNew))continue;
      const ch=chordAtStep(o),m=36+((P.key+ch[0]+(ch[2]||0))%12);let n=1;while(n<16&&o+n<lp.len&&!PT.includes((o+n)%16)&&!segs.some(x=>x.o===o+n))n++;
      const len=P.bpat==='hold'?n:Math.min(n,P.bpat==='gate'?1:2);tr[5].push([o*T,1,m,100]);tr[5].push([(o+len)*T-2,0,m,0])}}
  /* Arp 1 and Arp 2, with their shape, speed and range, restarting on each chord like they do live */
  const tr8=[],tr9=[];
  [[on('arp'),tr8,P.apat||'up',P.arate||'16',+(P.aoct||1),0],[on('arp2'),tr9,P.a2pat||'updn',P.a2rate||'8',2,P.a2oct==='low'?-12:P.a2oct==='high'?12:0]].forEach(([want,dst,pat,rate,oct,sh])=>{if(!want)return;
    let idx=0,lastSeg=-1;const per=rate==='4'?4:rate==='8'||rate==='8t'?2:1,sub=rate==='32'?2:rate==='16t'||rate==='8t'?1.5:1;
    for(let o=0;o<lp.len;o+=per){let si=0;segs.forEach((x,j)=>{if(x.o<=o)si=j});if(si!==lastSeg){idx=0;lastSeg=si}
      const ch=chordAtStep(o),root=(P.key+ch[0])%12,pcs=[0,...Q[ch[1]][1]].map(x=>(root+x)%12),base=[];for(let n=60;n<72;n++)if(pcs.includes(n%12))base.push(n);
      const lad=[];for(let k=0;k<Math.max(1,oct);k++)base.forEach(n=>lad.push(n+12*k+sh));
      const cnt=Math.round(sub*(per>=2&&sub===1.5?2:1)),len=per*T/cnt;
      for(let q=0;q<cnt;q++){const m=lad[arpIdx(idx++,pat==='walk'||pat==='rand'?'chaos':pat,lad.length)],tk=Math.round(o*T+q*len);dst.push([tk,1,m,90]);dst.push([tk+Math.max(4,Math.round(len*.7)),0,m,0])}}});
  tr.push(tr8,tr9);
  /* the other lead / bass loop (A or B) as its own track */
  tr.push([],[]);[[hsL,9,60,93,P.lzoom,P.loct||0],[hsB,10,31,55,P.bzoom,0]].forEach(([S,k,...r])=>{const x=S.bank[1-S.slot];if(x)emitL({st:'play',len:x.len,rb:x.rb},k,...r)});
  const vlq=n=>{const b=[n&127];while(n>>=7)b.unshift((n&127)|128);return b},str=x=>[...x].map(c=>c.charCodeAt(0)&127);
  const chunk=(id,d)=>[...str(id),(d.length>>>24)&255,(d.length>>>16)&255,(d.length>>>8)&255,d.length&255,...d];
  /* loop automation in the file: recorded Mutes as channel volume (controller 7), recorded Energy as brightness (controller 74) on the chords */
  if(lp.mev){const MP={c:[0,1],l:[2,3,9],a:[7,8],b:[4,5,10],d:[6]};Object.keys(lp.mev).map(Number).sort((a,b)=>a-b).forEach(o=>{const x=lp.mev[o];
    for(const k in MP){const off=x.s?x.s!==k:!!x.m[k];MP[k].forEach(i=>{if(tr[i]&&tr[i].some(e=>e[1]===1))tr[i].push([o*T,2,7,off?0:100])})}})}
  if(lp.au&&lp.au.energy&&tr[0].length){let le=-1;lp.au.energy.forEach((v,o)=>{if(v==null)return;const c=Math.round(Math.max(0,Math.min(100,v))*1.27);if(c!==le){tr[0].push([o*T,2,74,c]);le=c}})}
  const trk=(name,evs,chn)=>{evs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const d=[0,255,3,...vlq(name.length),...str(name)];let last=0;
    evs.forEach(([tk,on,n,v])=>{d.push(...vlq(tk-last),(on===2?176:on?144:128)|chn,n&127,v);last=tk});d.push(0,255,47,0);return chunk('MTrk',d)};
  const us=Math.round(60e6/P.bpm),tempo=chunk('MTrk',[0,255,81,3,(us>>16)&255,(us>>8)&255,us&255,0,255,88,4,4,2,24,8,0,255,47,0]);
  const parts=[['Chords',0],['Low',1],['Lead',2],['Lead loop',3],['Bass loop',4],['Bassline',5],['Drums',9],['Arp 1',6],['Arp 2',7],['Lead loop '+'AB'[1-hsL.slot],10],['Bass loop '+'AB'[1-hsB.slot],11]].map(([n,ch],i)=>[n,tr[i],ch]).filter(([n,e])=>e.some(x=>x[1]===1));
  return new Uint8Array([...chunk('MThd',[0,1,0,parts.length+1,0,96]),...tempo,...parts.flatMap(([n,e,ch])=>[...trk(n,e,ch)])])}
function saveMidi(){const d=loopMidi();if(!d){say('Record a loop or turn on the beat first.');return}if(!dl){say('Saving files is not available here.');return}
  if(dl.plain){dl.save({filename:'gliss-loop.mid',data:new Blob([d],{type:'audio/midi'})});say('Saved gliss-loop.mid.');return}
  dl.save({filename:'gliss-loop.zip',data:zipStore('gliss-loop.mid',d)}).then(()=>say('Saved gliss-loop.zip. The MIDI file is inside it.')).catch(()=>say('Could not save the file.'))}
function zipStore(name,data){
  const T=zipStore.t||(zipStore.t=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0}return t})());
  let crc=0xFFFFFFFF;for(let i=0;i<data.length;i++)crc=T[(crc^data[i])&255]^(crc>>>8);crc=(crc^0xFFFFFFFF)>>>0;
  const nm=new TextEncoder().encode(name),lh=new DataView(new ArrayBuffer(30)),cd=new DataView(new ArrayBuffer(46)),eo=new DataView(new ArrayBuffer(22));
  lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint32(14,crc,true);lh.setUint32(18,data.length,true);lh.setUint32(22,data.length,true);lh.setUint16(26,nm.length,true);
  cd.setUint32(0,0x02014b50,true);cd.setUint16(4,20,true);cd.setUint16(6,20,true);cd.setUint32(16,crc,true);cd.setUint32(20,data.length,true);cd.setUint32(24,data.length,true);cd.setUint16(28,nm.length,true);cd.setUint32(42,0,true);
  eo.setUint32(0,0x06054b50,true);eo.setUint16(8,1,true);eo.setUint16(10,1,true);eo.setUint32(12,46+nm.length,true);eo.setUint32(16,30+nm.length+data.length,true);
  return new Blob([lh.buffer,nm,data,cd.buffer,nm,eo.buffer]);
}
function recToggle(){
  if(stemRec){stemToggle();return}
  const b=$('#rec');
  if(!rec){
    if(!playing)start();
    const sp=ctx.createScriptProcessor(4096,2,2),mute=ctx.createGain();mute.gain.value=0;const r=rec={sp,mute,L:[],R:[],n:0,max:ctx.sampleRate*180};
    sp.onaudioprocess=e=>{if(r.n>=r.max)return;const l=e.inputBuffer.getChannelData(0);r.L.push(new Float32Array(l));r.R.push(new Float32Array(e.inputBuffer.getChannelData(1)));r.n+=l.length};
    A.safeOut.connect(sp);sp.connect(mute);mute.connect(ctx.destination);b.classList.add('on');say('Recording. Press Rec again to stop and save (3 minutes at most).');
  }else{
    const r=rec;rec=null;b.classList.remove('on');b.textContent='Rec';try{A.safeOut.disconnect(r.sp);r.sp.disconnect();r.mute.disconnect()}catch(e){}
    if(!r.n){say('Nothing was recorded.');return}
    if(!dl){say('Saving is not available here.');return}
    if(P.wtgt&&P.wtgt!=='played'&&!r.done){say('Levelling to '+(P.wtgt==='loud'?'−9':'−14')+' LUFS…');const sr=ctx.sampleRate;rec=null;
      setTimeout(()=>{wavTarget(r,sr,P.wtgt==='loud'?-9:-14);r.done=true;rec=r;recToggle()},60);return}
    const wav=encodeWav(r,ctx.sampleRate);
    if(dl.plain){dl.save({filename:'gliss-jam.wav',data:new Blob([wav],{type:'audio/wav'})});say('Saved gliss-jam.wav'+(r.lufs?' at '+r.lufs.after.toFixed(1)+' LUFS':'')+'.');return}
    dl.save({filename:'gliss-jam.zip',data:zipStore('gliss-jam.wav',wav)}).then(()=>say('Saved gliss-jam.zip. The WAV is inside it.'))
      .catch(e=>say(e&&e.code==='declined'?'Not saved.':e&&e.code==='host_unavailable'?'This app cannot save files. Open Gliss in a browser to save.':'Could not save the file here.'));
  }
}

