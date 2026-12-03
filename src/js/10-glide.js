/* ---------- the Glide page: a picture of one chord gliding into the next ----------
   It runs the same rules as the engine (start point, arrive shape, speeds, one by one) on a sample chord change. */
const GCOL=['--l1','--l2','--l3','--l4','--lead','--hot'];
function gSim(o){const bpm=P.bpm,sd=60/bpm/4,beat=60/bpm,bar=16*sd,arr0=o.arr??P.arr,pre=o.pre??P.pre,lm=o.lmove??P.lmove,spread=o.spread??P.spread,stag=o.stag??P.stag,glide=o.glide??P.glide;
  const A=[60,64,67,71,48,55],B={smooth:[62,65,69,72,50,57],par:[65,69,72,76,53,60],wide:[69,60,76,65,45,62]}[lm]||[62,65,69,72,50,57];
  const SPR=[.45,1,1.6,2.3,.8,1.3],srt=B.slice(0,4).sort((a,b)=>a-b),midM=(srt[1]+srt[2])/2,mid=midM,gs=.02+glide*glide*1.6;
  const p=pre===16?16:pre,t0=bar,start=p>0?t0-p*sd:t0,arrive=p>0?p*sd:0,arr=arr0==='mix'?'curve':arr0;
  const ev=A.map((a,i)=>{const k=i,old=a,c=B[i],e=[];const sp=(t,v,tc)=>e.push([t,v,tc]);const t=start;
    if(arr==='curve'){const W=arrive>0?arrive:Math.max(.25,gs*2),fr=[0,.14,.28,.42,.56,.68][k],st=t+W*fr,du=Math.max(.04,W*(1-fr));sp(st,old+(c-old)*.22,du*.3);sp(st+du*.5,c,du*.11);return e}
    if(arr==='sfan'){sp(t,mid,arrive>0?arrive/4:.04);sp(t+(arrive>0?arrive:.16),c,beat*4/4.5);return e}
    let g=arrive>0?arrive*(1-spread*.5*(1-SPR[k]/2.3)):gs*(1+spread*(SPR[k]-1));let tt=t+(arrive>0?0:stag*beat*.5*(k%4)/3);const tc=Math.max(.002,arrive>0?g/5:g/4);
    if(arr==='fan'){sp(tt,mid,.03);sp(tt+.1,c,tc);return e}if(arr==='coll'){sp(tt,c+(c>=midM?9:-9),.035);sp(tt+.1,c,tc);return e}
    if(arr==='fall'){sp(tt,c+7,.03);sp(tt+.09,c,tc);return e}if(arr==='rise'){sp(tt,c-7,.03);sp(tt+.09,c,tc);return e}
    if(arr==='late'&&k===0)tt+=arrive>0?arrive:beat;sp(tt,c,tc);return e});
  const T=bar*1.55,N=o.n||220,dt=T/N,out=ev.map((e,i)=>{let v=A[i],j=0,cur=null;const pts=[];e.sort((x,y)=>x[0]-y[0]);
    for(let q=0;q<=N;q++){const tm=q*dt;while(j<e.length&&e[j][0]<=tm)cur=e[j++];if(cur)v+=(cur[1]-v)*(1-Math.exp(-dt/cur[2]));pts.push(v)}return pts});
  return {lines:out,T,bar,start,sd}}
function gDraw(cv,o,big){const r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=r.width,h=r.height;if(!w||!h)return;cv.width=w*dpr;cv.height=h*dpr;
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);const S=gSim(o),cs=getComputedStyle(document.documentElement),lo=43,hi=78,pad=big?14:4,
    X=t=>pad+(w-2*pad)*t/S.T,Y=m=>h-(big?26:6)-(h-(big?44:12))*(m-lo)/(hi-lo);
  if(big){x.strokeStyle='rgba(255,255,255,.06)';x.lineWidth=1;for(let b=0;b<=6;b++){const tx=X(b*4*S.sd);x.beginPath();x.moveTo(tx,8);x.lineTo(tx,h-20);x.stroke()}
    x.setLineDash([4,4]);x.strokeStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(X(S.bar),8);x.lineTo(X(S.bar),h-20);x.stroke();x.setLineDash([]);
    x.fillStyle='rgba(201,205,240,.75)';x.font='600 11px system-ui,sans-serif';x.fillText('chord A',X(0)+4,18);x.fillText('chord B',X(S.bar)+6,18);x.fillText('new bar',X(S.bar)+6,h-8)}
  S.lines.forEach((pts,i)=>{x.strokeStyle=cs.getPropertyValue(GCOL[i]).trim()||'#fff';x.lineWidth=big?3:1.6;x.lineCap='round';x.beginPath();pts.forEach((m,q)=>{const tx=X(q*S.T/(pts.length-1)),ty=Y(m);q?x.lineTo(tx,ty):x.moveTo(tx,ty)});x.stroke()});
  if(big){const sx=X(S.start),sy=h-20;x.strokeStyle='rgba(255,179,71,.5)';x.lineWidth=1;x.beginPath();x.moveTo(sx,8);x.lineTo(sx,sy);x.stroke();
    x.fillStyle=cs.getPropertyValue('--hot').trim()||'#ffb347';x.beginPath();x.arc(sx,sy,9,0,7);x.fill();x.fillStyle='#10121f';x.font='700 10px system-ui,sans-serif';x.fillText('↔',sx-6,sy+4);
    x.fillStyle='rgba(255,179,71,.95)';x.font='600 11px system-ui,sans-serif';const lb=(CYC.pre[1].find(q=>q[0]===P.pre)||[0,''])[1];x.textAlign=sx>w*.6?'right':'left';x.fillText('glide starts: '+lb,sx+(sx>w*.6?-14:14),h-8);x.textAlign='left';
    x.fillStyle='rgba(201,205,240,.5)';x.font='500 10px system-ui,sans-serif';gGeo={X,S,w}}}
let gGeo=null;
function drawGlideAll(){if($('#pg-glide').hidden&&getComputedStyle($('#pg-glide')).display==='none')return;
  gDraw($('#gcv'),{},true);
  document.querySelectorAll('#garr button').forEach(b=>gDraw(b.querySelector('canvas'),{arr:b.dataset.v,n:90},false));
  document.querySelectorAll('#glm button').forEach(b=>gDraw(b.querySelector('canvas'),{lmove:b.dataset.v,arr:'glide',n:90},false))}
function gSet(k,v){snapAll('glide settings',true);P[k]=v;if(k==='lmove'&&playing){queued=cur;qAuto=false;qAt=-1;preStarted=false}save();UIR.forEach(f=>f());paint();gMark();drawGlideAll()}
function gMark(){document.querySelectorAll('#glinv button').forEach(x=>x.classList.toggle('on',x.dataset.v===P.lin));[['gqc','CHORD STARTS','quant'],['ggravc','PAD GLOW','grav'],['gpush','EARLY CHORDS','push']].forEach(([id,cap,k])=>{const b=document.getElementById(id);if(!b)return;const o=k==='grav'?[['on','On'],['off','Off']]:k==='push'?[['off','Off'],['on','1/8 early']]:CYC[k][1],c=o.find(q=>String(q[0])===String(P[k]))||o[0];b.innerHTML='<small>'+cap+'</small>'+c[1]+' ▾';b.classList.toggle('on',k==='grav'?P[k]==='on':String(c[0])!==String(o[0][0]))});document.querySelectorAll('#garr button').forEach(b=>b.classList.toggle('on',b.dataset.v===P.arr));document.querySelectorAll('#glm button').forEach(b=>b.classList.toggle('on',b.dataset.v===P.lmove));
  document.querySelectorAll('#gq button').forEach(b=>b.classList.toggle('on',b.dataset.v===P.quant));document.querySelectorAll('#glin button').forEach(b=>b.classList.toggle('on',b.dataset.v===P.lin));document.querySelectorAll('#ggrav button').forEach(b=>b.classList.toggle('on',b.dataset.v===P.grav))}
$('#garr').innerHTML=CYC.arr[1].map(([v,n])=>`<button data-v="${v}" aria-label="Arrive: ${n}"><canvas></canvas><span>${n}</span></button>`).join('');
$('#glm').innerHTML=CYC.lmove[1].map(([v,n])=>`<button data-v="${v}" aria-label="Lines move: ${n}"><canvas></canvas><span>${n}</span></button>`).join('');
$('#gq').innerHTML=CYC.quant[1].map(([v,n])=>`<button data-v="${v}">${n}</button>`).join('');
$('#glin').innerHTML=CYC.lin[1].map(([v,n])=>`<button data-v="${v}">${n}</button>`).join('');
const LINSVG={"off": "<path d=\"M3 17H25M25 7H37\" /><path d=\"M25 3V21\" class=\"bar\"/>", "swell": "<path d=\"M5 12L24 5V19Z\" class=\"fill\"/><path d=\"M25 7H37\"/><path d=\"M25 3V21\" class=\"bar\"/>", "run": "<circle cx=\"7\" cy=\"19\" r=\"1.8\"/><circle cx=\"12\" cy=\"16\" r=\"1.8\"/><circle cx=\"17\" cy=\"13\" r=\"1.8\"/><circle cx=\"22\" cy=\"10\" r=\"1.8\"/><path d=\"M25 7H37\"/><path d=\"M25 3V21\" class=\"bar\"/>", "casc": "<path d=\"M3 18H11Q15 18 17 8H37\"/><path d=\"M3 18H15Q19 18 21 12H37\" opacity=\".7\"/><path d=\"M3 18H19Q23 18 25 16H37\" opacity=\".45\"/><path d=\"M25 3V21\" class=\"bar\"/>", "dip": "<path d=\"M3 10H13Q18 21 22 12T25 7H37\"/><path d=\"M25 3V21\" class=\"bar\"/>", "mix": "<circle cx=\"7\" cy=\"18\" r=\"1.6\"/><circle cx=\"12\" cy=\"15\" r=\"1.6\"/><path d=\"M14 9Q18 20 22 11T25 7H37\"/><path d=\"M25 3V21\" class=\"bar\"/>"};
$('#glinv').innerHTML=CYC.lin[1].map(([v,n])=>`<button data-v="${v}" aria-label="Before chord: ${n}"><svg viewBox="0 0 40 24" aria-hidden="true">${LINSVG[v]||''}</svg><span>${n}</span></button>`).join('');
$('#glinv').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;gSet('lin',b.dataset.v);document.querySelectorAll('#glinv button').forEach(x=>x.classList.toggle('on',x.dataset.v===P.lin))});
document.querySelectorAll('#glinv button').forEach(x=>x.classList.toggle('on',x.dataset.v===P.lin));
[['#gqc','quant'],['#ggravc','grav'],['#gpush','push']].forEach(([sel,k])=>$(sel).addEventListener('click',()=>{const o=k==='grav'?[['on'],['off']]:k==='push'?[['off'],['on']]:CYC[k][1],i=o.findIndex(q=>String(q[0])===String(P[k]));gSet(k,String(o[(i+1)%o.length][0]))}));
[['#garr','arr'],['#glm','lmove'],['#gq','quant'],['#glin','lin'],['#ggrav','grav']].forEach(([sel,k])=>$(sel).addEventListener('click',e=>{const b=e.target.closest('button');if(b)gSet(k,b.dataset.v)}));
{const gv=$('#gview');let down=null;const PRE=[16,8,4,2,1,0];
  const toPre=cx=>{if(!gGeo)return P.pre;const r=gv.getBoundingClientRect(),t=Math.max(0,Math.min(gGeo.S.bar,(cx-r.left-14)/(r.width-28)*gGeo.S.T)),st=(gGeo.S.bar-t)/gGeo.S.sd;
    return PRE.reduce((a,b)=>Math.abs(b-st)<Math.abs(a-st)?b:a)};
  gv.addEventListener('pointerdown',e=>{down={x:e.clientX,moved:false};try{gv.setPointerCapture(e.pointerId)}catch(x){}});
  gv.addEventListener('pointermove',e=>{if(!down)return;if(Math.abs(e.clientX-down.x)>8)down.moved=true;if(down.moved){const p=toPre(e.clientX);if(p!==P.pre){P.pre=p;preStarted=false;save();drawGlideAll()}}});
  const up=()=>{if(!down)return;const m=down.moved;down=null;if(m){UIR.forEach(f=>f());return}
    /* tap: hear it. Not playing yet: start. Playing: glide to another chord */
    if(!playing){start();return}tapPad(cur===0?3:0)};
  gv.addEventListener('pointerup',up);gv.addEventListener('pointercancel',()=>{down=null})}
addEventListener('resize',()=>requestAnimationFrame(drawGlideAll));
setInterval(()=>{[['#hook',hook],['#hookb',hookB]].forEach(([q,H])=>{const hb=$(q);if(!hb)return;const on=playing&&(H.st==='play'||H.st==='dub'||H.st==='rec');hb.style.setProperty('--hp',on&&H.st!=='rec'&&H.len?(((visStep-H.start)%H.len+H.len)%H.len+1)/H.len:on?((visStep-H.start)%16+1)/16:0)})},90);
setTimeout(()=>{gMark();drawGlideAll()},50);
{let st=0,held=false;const sc=$('#scn');
  sc.addEventListener('pointerdown',e=>{const x=e.target.closest('button');if(!x)return;held=false;clearTimeout(st);st=setTimeout(()=>{held=true;buzz(15);sceneMenu(+x.dataset.i)},550)});
  sc.addEventListener('pointerup',e=>{clearTimeout(st);const x=e.target.closest('button');if(!x||held)return;const i=+x.dataset.i;
    if(scSaveMode){scSaveMode=false;sceneSave(i);return}
    if(!SC[i]){say('Part '+'ABCD'[i]+' is empty. Tap ＋ Part, then this slot, to store the jam here.');return}snapAll('switching to part '+'ABCD'[i]);if(!playing){start();sceneApply(i,0,ctx.currentTime);return}pendScene=pendScene===i?-1:i;paint();if(pendScene>=0)say('Part '+'ABCD'[i]+' at the next bar.')});
  sc.addEventListener('pointercancel',()=>clearTimeout(st))}
/* the Sound panels on the Play page: lead shape, layer, slide, echo; bass sound and squelch */
{const BDEF={reese:[.35,.25,.55],sub:[.18,.05,.95],acid:[.28,.78,.4],pluck:[.3,.45,.5],wobble:[.45,.5,.55]};
  const mark=()=>document.querySelectorAll('.srow').forEach(r=>{const k=r.dataset.k;r.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===String(P[k])))});
  document.querySelectorAll('.spanel').forEach(p=>p.addEventListener('click',e=>{const b=e.target.closest('.srow button');if(!b)return;snapAll('sound settings',true);if(p.id==='bpan'&&b.closest('[data-k=bzoom],[data-k=bqz],[data-k=blsy]')===null)P.bpre='custom';const k=b.closest('.srow').dataset.k;P[k]=b.dataset.v;
    if(k==='bsnd'){const d=BDEF[P.bsnd];P.bcut=d[0];P.bres=d[1];P.bsub=d[2];UIR.forEach(f=>f())}save();mark();paint();if(k==='llay'||k==='lenv'||k==='lporta')applyLead();if((k==='creg'||k==='lcol')&&playing){if(k==='lcol')setChord(cur);queued=cur;qAuto=false;qAt=-1;preStarted=false}if(k==='lmode')applyLead();UIR.forEach(f=>f());applyLeadFx();applyBass();drawBxy()}));
  $('#lptab').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#lptab button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('#lpan .ptab').forEach(p=>p.hidden=p.dataset.t!==b.dataset.t)});
  const tog=(btn,pan,other,ob)=>$(btn).addEventListener('click',()=>{const o=$(pan).hidden;$(pan).hidden=!o;$(other).hidden=true;$(btn).classList.toggle('on',o);$(ob).classList.remove('on');
    const ribs=document.querySelectorAll('#pg-play .rib');ribs.forEach(r=>r.classList.toggle('fold',o&&!r.contains($(pan))));mark();drawBxy()});
  tog('#lsetb','#lpan','#bpan','#bsetb');tog('#bsetb','#bpan','#lpan','#lsetb');
  const cv=$('#bxy');let dn=false;const set=e=>{const r=cv.getBoundingClientRect();P.bcut=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));P.bres=Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height));P.bpre='custom';applyBass();drawBxy()};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}dn=true;set(e)});cv.addEventListener('pointermove',e=>{if(dn)set(e)});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>cv.addEventListener(ev,()=>{if(dn){dn=false;save()}}))}
function drawBxy(){const cv=$('#bxy');if(!cv)return;const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d;const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);
  x.fillStyle='rgba(141,146,186,.7)';x.font='600 8.5px system-ui,sans-serif';x.fillText('TONE →',5,11);x.fillText('↑ SQUELCH',5,r.height-5);
  const px=(P.bcut??.35)*r.width,py=(1-(P.bres??.25))*r.height;x.fillStyle='rgba(93,202,165,.3)';x.beginPath();x.arc(px,py,13,0,7);x.fill();x.fillStyle='#5dcaa5';x.beginPath();x.arc(px,py,5.5,0,7);x.fill()}
/* pinch a ribbon to zoom: fingers apart = fewer, wider notes; together = more notes */
[['#lead','lzoom'],['#bassr','bzoom']].forEach(([q,k])=>{const el=$(q);if(!el)return;const pts=new Map();let pin=null;const dist=()=>{const v=[...pts.values()];return Math.abs(v[0]-v[1])};
  el.addEventListener('pointerdown',e=>{pts.set(e.pointerId,e.clientX);if(pts.size===2){pin={d:Math.max(20,dist()),z:+P[k]||0};ribLive=null;bassLive=null;if(ctx){strumEnd(ctx.currentTime);if(bassSeg<0)bassStop(ctx.currentTime)}e.stopImmediatePropagation()}},true);
  el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e.clientX);if(!pin)return;e.stopImmediatePropagation();const r=dist()/pin.d,z=r>1.3?Math.min(2,pin.z+1):r<.75?Math.max(0,pin.z-1):pin.z;
    if(String(z)!==String(P[k])){P[k]=String(z);save();paint();document.querySelectorAll('.srow[data-k='+k+'] button').forEach(b=>b.classList.toggle('on',b.dataset.v===P[k]));say(['Wide range: every note.','Medium range.','Close range: fewer, wider notes.'][z])}},true);
  const up=e=>{pts.delete(e.pointerId);if(pin){e.stopImmediatePropagation();if(pts.size===0)pin=null}};el.addEventListener('pointerup',up,true);el.addEventListener('pointercancel',up,true)});
/* hold gestures: the first plain tap on such a button shows once what holding it does */
{const HH=[['.pb[data-k=beat]','beat','Tip: hold Beat for a drum fill into the next bar.'],['#hook','rec','Tip: hold Rec for copy, double, keep half or delete.'],['#hookb','rec','Tip: hold Rec for copy, double, keep half or delete.'],
   ['#scn button','scn','Tip: hold a part for its menu: name, morph, copy, clear.'],['#mgrid button','solo','Tip: hold a part to solo it.'],['#lift','lift','Tip: hold Key ↑ to go a step down instead.'],['#play','play','Tip: hold Play/Stop to switch every locked button off.'],['.pb[data-k=build]','build','Build works while you hold it: let go and it drops on the next bar.']];
  let seen={};try{seen=JSON.parse(localStorage.getItem('gliss-hh')||'{}')}catch(e){}
  document.addEventListener('click',e=>{for(const [q,k,txt] of HH){if(seen[k])continue;if(e.target.closest(q)){seen[k]=1;try{localStorage.setItem('gliss-hh',JSON.stringify(seen))}catch(x){}setTimeout(()=>say(txt),350);break}}},true)}
/* the filter pad can switch to five big mute buttons: tap to mute, hold to solo */
{const MG=[['c','Chords'],['l','Lead'],['a','Arp'],['b','Bass'],['d','Drums']];$('#mgrid').innerHTML=MG.map(([k,n])=>`<button data-m="${k}"><b>${n}</b><small>hold: solo</small></button>`).join('');
  const setV=v=>{P.xyv=v;$('#xyp').hidden=v!=='filter';$('#mgrid').hidden=v!=='mute';$('#egp').hidden=v!=='energy';if(v==='energy')setTimeout(()=>{try{egShow()}catch(e){}},0);document.querySelectorAll('#xyt button').forEach(x=>x.classList.toggle('on',x.dataset.v===v))};
  $('#xyt').addEventListener('click',()=>{const o=['filter','mute','energy'];setV(o[(o.indexOf(P.xyv)+1)%3]||'mute');save();buzz(8)});setV(['mute','energy'].includes(P.xyv)?P.xyv:'filter');
  let mt=0,mh=false;$('#mgrid').addEventListener('pointerdown',e=>{const x=e.target.closest('button');if(!x)return;e.preventDefault();if(e.target.closest('.mab')){clearTimeout(mt);mh=false;return}mh=false;clearTimeout(mt);mt=setTimeout(()=>{mh=true;const k=x.dataset.m;SOLO=SOLO===k?null:k;applyMute();paint();buzz(15);say(SOLO?'Solo: '+x.querySelector('b').textContent+'. Hold again to stop.':'Solo off.')},420)});
  $('#mgrid').addEventListener('pointerup',e=>{clearTimeout(mt);const x=e.target.closest('button');if(!x||mh)return;{const ab=e.target.closest('.mab');if(ab){buzz(10);hSlotTap(ab.dataset.h==='l'?hook:hookB);return}}const k=x.dataset.m;mTap=performance.now();if(SOLO){SOLO=null}else{const pk={d:'beat',b:'bass'}[k];if(pk&&!on(pk)){latched[pk]=true;MUTE[k]=0;punchChange(pk);if(pk==='beat')P.blite=false;if(!playing)start();save();say((k==='d'?'Beat':'Bassline')+' on.')}else MUTE[k]=MUTE[k]?0:1}applyMute();paint()});
  $('#mgrid').addEventListener('pointercancel',()=>clearTimeout(mt))}
/* the glide view is also a touch pad: left-right adds vibrato, up-down adds tremolo, while your finger is on it */
{const sc=document.querySelector('.scope');sc.style.touchAction='none';
  sc.insertAdjacentHTML('beforeend','<div class="vthint">touch: ↔ vibrato · ↕ tremolo</div><div class="vtdot" hidden></div><div class="vtlab" hidden></div>');
  const dot=sc.querySelector('.vtdot'),lab=sc.querySelector('.vtlab');
  const mv=e=>{const r=sc.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height));
    vtX={v:x,t:y};applyVT(.03);dot.style.left=x*100+'%';dot.style.top=(1-y)*100+'%';lab.textContent='vibrato '+Math.round(x*100)+'  ·  tremolo '+Math.round(y*100)};
  sc.addEventListener('pointerdown',e=>{if(!ctx||!playing)return;try{sc.setPointerCapture(e.pointerId)}catch(x){}dot.hidden=lab.hidden=false;sc.classList.add('vt');mv(e)});
  sc.addEventListener('pointermove',e=>{if(vtX)mv(e)});
  const up=()=>{if(!vtX)return;vtX=null;applyVT(.25);dot.hidden=lab.hidden=true;sc.classList.remove('vt')};sc.addEventListener('pointerup',up);sc.addEventListener('pointercancel',up)}
/* the longer tour: the same pointing cards, but one control at a time */
const TOUR2=[
  ['Chord pads','Tap a pad and every note glides to that chord on the next bar. Tap two pads quickly for two chords in one bar.','#pads','jam'],
  ['Four swipes','On a pad: swipe up for a brighter chord, down for darker, left for a borrowed chord (♭), right to move the bass note (C/E). The little arrows light up.','#pads','jam'],
  ['Your own chord','Long-press a pad to pick its root and chord type. Reset there brings the original back.','#pads','jam'],
  ['Chord set','Tap the name to pick another set of six chords, change the key, or edit your own sets.','#setbtn','jam'],
  ['The picture','Every note you hear, drawn live. Touch it: left-right is vibrato, up-down is tremolo. Vibe ▾ in the corner picks one of fourteen complete starting points.','.scoperow','jam'],
  ['Parts','＋ Part, then A, B, C or D stores the whole jam. Tap a part to switch on the next bar. Hold one to name it, morph into it, copy or clear it. The four parts are your song: SONG ▾ saves or loads all of it, also as a file.','.scnrow','jam'],
  ['Lift','Moves the whole key up a step at the next bar: the classic chorus lift. Hold it to go down.','#lift','jam'],
  ['Chord length','How long each chord lasts: 1 bar or 2 bars. Try 2 bars for a verse and 1 for a chorus.','#qbtn','jam'],
  ['Stab style','The rhythm the Stab move uses: 8ths, offbeats, clave, or filter styles like Pump and Gate.','#srbtn','jam'],
  ['Undo','Takes back your last bigger change: a vibe, a part, a loop edit. Tap again to go further back.','#gundo','jam'],
  ['Build','Hold it: tension rises. Let go: it drops on the next bar. While holding, tap a pad with another finger to choose the drop chord.','.pb[data-k="build"]','jam'],
  ['Echo','Hold Echo and the chords go into a long echo that rings on after you let go.','.pb[data-k="echo"]','jam'],
  ['Freeze and Breathe','Freeze keeps the current chord ringing under new ones. Breathe adds long notes that fan out and pull together.','.pb[data-k="frz"]','jam'],
  ['Pedal','The bass holds the note it has now while the chords move above it. Good for intros and builds.','.pb[data-k="pedal"]','jam'],
  ['Arp','Left half: Arp 1. Right half: Arp 2. Both can play. Hold it and the chord melts into the arp.','.pb[data-k="arp"]','jam'],
  ['Octave','The whole chord jumps an octave up: an instant lift for a chorus or a drop.','.pb[data-k="oct"]','jam'],
  ['Stab and Passing','Stab chops the chords in rhythm. Passing plays a quick passing chord one beat before every chord change.','.pb[data-k="turn"]','jam'],
  ['More','All other moves: Big reverb, Spark, Octave up, Slow glide, the Vary moves and the Song row (Riser, Sweep, Stop, End).','#moreb','jam'],
  ['Filter, Mute, Energy','Three views of this strip; tap the big button on the left to step to the next one. Filter: drag for darker or brighter. Mute: tap a part to mute, hold to solo; Drums and Bass also start the beat and bassline. Energy: one slider from Hushed to Peak.','.xyrow','jam'],
  ['Loop','Tap Loop: after a count-in it records your chords, moves, filter, Energy and Mutes. Tap it again while it plays for overdub, undo, loop B, chain and edit.','#looprow','jam'],
  ['Lead strip','Slide to play; the notes always fit the chord. Higher on the strip sounds brighter, and plucked notes ring longer up there and stop shorter lower down.','#lead','play'],
  ['Lead sound','Octave, then Sound ▾ with 22 lead sounds (four classic analog ones: Fat mono, Reso sweep, Solo saw, Soft triangle), pluck or glide, echo (or Off), tone and an LFO that can run in time with the music.','#lsetb','play'],
  ['Lead loops','Tap Rec: the strip counts in with big numbers and clear ticks (always at least three), turns red while it records and stops by itself. Without drums a soft click keeps the beat. While the music is stopped, Rec waits for your first note instead and starts the music with it. Hold Rec to set the length.','#hook','play'],
  ['Under the lead','Follow the chords or only the key, Hits (hold a note and it repeats), Ornament (scoop or jazz), a second Voice (also a jazz Answer), Strum, and Keys: many, medium or few (few keys are wide and easy to hit).','#lfolb','play'],
  ['Bass strip','The same idea, lower. Tap the preset name for 16 basslines, from Deep sub to 808 slide, or Off. Every fourth bar the bassline plays a small variation, like the drums.','#bassr','play'],
  ['Glide picture','One chord flowing into the next. Drag the dot to start the glide earlier; tap the picture to hear it.','#gview','glide'],
  ['Arrive and move','How the lines travel (Glide, Fan out, Rise…) and which note each line goes to.','#garr','glide'],
  ['Before chord','What plays just before a chord lands: nothing, a swell, a note run, a cascade or a dip.','#glinv','glide'],
  ['Chord starts, Gravity, Push','When a tapped chord lands; Pad glow (pads that follow well light up); and Early chords, which lands every chord an 8th note early for drive.','#gpush','glide'],
  ['Sound sections','Sound, Arp, Arp 2 and Advanced. The preset at the top sets everything at once.','#shsec','shape'],
  ['Chord sounds','Preset and chord sound (new: FM piano and Choir aah). On the Arp section: 14 arp sounds, shape, speed, gate and chance.','#cyc','shape'],
  ['Sliders','Space, detune, vibrato, tremolo, drive and volume. In the Advanced section: Timing, Fast or Steady (pick Steady if busy moments stutter), and MIDI clock: Follow, to run in time with other gear.','#fadersS','shape'],
  ['Save, Mix, Export, Help','Save keeps four whole songs. Mix has levels, EQ, reverb, delay and texture. Export makes a WAV or a MIDI file of every part. Help has both tours, the full guide and a performance meter.','.shfoot','shape'],
  ['Beat on and tempo','Switch the beat on or off and tap a tempo. Kit picks one of eight drum kits, Fills adds drum fills by themselves.','#beaton','drums'],
  ['Step grid','Tap a step to switch it on; tap again for an accent, again for a soft hit. The bottom row is your own bassline.','.dgw','drums'],
  ['Your own sample','Sample ▾: record 1.5 seconds from the microphone or load a file, trim the start and end, tune it. Then tap steps on the SMP row.','#smpb','drums'],
  ['Parts A and B','A second pattern that plays every 2, 4 or 8 bars. Pattern ▾ has ready-made beats. Sample ▾ records one short sound of your own for the SMP row; trim and tune it there.','#gab','drums'],
  ['That is everything','Hold any button while stopped to read what it does. Have fun.','#pads','jam']];
var tourL=null;
function tour(i){const TOUR=tourL||TOUR1;
  const hole=$('#tourhole'),card=$('#tourcard');if(i>=TOUR.length||i<0){hole.hidden=card.hidden=true;try{localStorage.setItem('gliss-tour','1')}catch(e){};return}
  const [h,txt,sel,pg]=TOUR[i];const tb=document.querySelector(`.tabs [data-pg="${pg}"]`);if(tb&&getComputedStyle(document.querySelector('.tabs')).display!=='none')tb.click();
  const el=$(sel);requestAnimationFrame(()=>{const r=el.getBoundingClientRect();hole.hidden=false;Object.assign(hole.style,{left:r.left-5+'px',top:r.top-5+'px',width:r.width+10+'px',height:r.height+10+'px'});
    card.hidden=false;const below=r.top+r.height/2<innerHeight/2;card.style.top=below?Math.min(innerHeight-190,r.bottom+14)+'px':'';card.style.bottom=below?'':Math.max(10,innerHeight-r.top+14)+'px';
    card.innerHTML=`<h3>${h}</h3><p>${txt}</p><div class="tnav"><i>${i+1} of ${TOUR.length}</i><button class="chip" id="tskip">${i===TOUR.length-1?'Close':'Skip'}</button>`+(i<TOUR.length-1?'<button class="chip on" id="tnext">Next</button>':'')+'</div>'+(i===0?'<div class="by">Gliss by Superrated</div>':'');
    $('#tskip').onclick=()=>{tour(99);document.querySelector('.tabs [data-pg="jam"]').click()};if($('#tnext'))$('#tnext').onclick=()=>tour(i+1);
    /* keep the card on screen: if it would stick out (for example when a whole page is highlighted), pin it to the bottom */
    const cr=card.getBoundingClientRect();if(cr.top<8||cr.bottom>innerHeight-8||r.height>innerHeight*.5){card.style.top='';card.style.bottom='14px'}})}
window.startTour=long=>{$('#sheet').classList.remove('open');tourL=long?TOUR2:null;tour(0)};
if(matchMedia('(min-width:900px)').matches)document.querySelector('.tabs [data-pg="shape"]').click();
/* Start a jam: eight complete starting points. Each sets the chords, the sound, the playing feel, a matching beat (with part B and a bass row)
   and which layers are on. GD builds a step pattern: k kick, s snare, h hat, o open hat, c clap, p perc, b bass row (1 root, 2 fifth, 3 octave) */
const GD=o=>{const g={};for(const k of 'kshcop')g[k]=Array.from({length:16},(_,i)=>(o[k]||[]).includes(i)?1:0);g.b=Array.from({length:16},(_,i)=>(o.b||{})[i]||0);return g};
const H8=[0,2,4,6,8,10,12,14],OFF=[2,6,10,14];
const VIBE_BASE={llsy:'off',blsy:'off',drift:.3,quant:'bar',glide:.5,stag:.3,rvb:'hall',dlyt:'ping',tex:'off',texv:.4,llfs:.5,llfd:0,blfFor:null,agate:'normal',achance:'100',a2pat:'updn',a2rate:'8',a2oct:'low',a2snd:'soft',bpre:'custom',lfol:'chord',bfol:'chord',lrep:'off',brep:'off',lglon:'on',bglon:'on',aacc:'off',srhy:'8',kit:'classic',scoop:'off',resp:'off',creg:'high',vib:0,vibr:5,vdel:0,trem:0,tremr:'8',lenv:'own',llay:'off',lporta:'legato',ldt:'8d',ldly:0,ltone:1,luni:0,lglide:0,
  bsnd:'reese',bcut:.35,bres:.25,bglide:0,bsub:.55,bdrv:0,bsc:.55,bdive:'off',bpat:'hold',grav:'on',lin:'off',fill:'off',bvar:'0',blite:false,lqz:'16',bqz:'16',pump:.35,lcol:'dreamy',
  dhum:.25,dghost:'off',dkt:0,dkl:.5,dsl:'kit',dcr:.27,drm:.15,mst:'warm',mpr:0,exc:.15,vtrim:0,width:.45,lomono:'on',jzs:'smooth',eqCl:0,eqCb:0,eqLl:0,eqLb:0,eqAl:0,eqAb:0};
const VIBES=[
  ['Night drive','Dark chords, a rolling octave bass, echoing lead, late vibrato',{set:2,key:9,bpm:100,kit:'808',swing:.08},'juno',true,['bass'],
    {width:.6,dsl:'clap',pump:.35,rvb:'plate',dlyt:'ping',vtrim:0.3,dhum:.2,drm:.2,mst:'punchy',eqCb:.2,a2snd:'pluck',a2pat:'thumb',a2rate:'8',a2oct:'low',agate:'short',achance:'85',bpre:'roll',asnd:'wobble',apat:'up:5',arate:'16',aoct:2,aacc:'acc',lead:'fatmono',lenv:'own',scoop:'lead',ldt:'8d',ldly:.4,ltone:.7,vib:.18,vdel:.45,bsnd:'pluck',bpat:'grid',bcut:.3,bres:.5,bsc:.6,arr:'curve',pre:4,fill:'8',bvar:'4',
     grid:GD({k:[0,8],s:[4,12],h:OFF,p:[7,11],o:[14],b:{0:1,2:3,4:1,6:3,8:1,10:3,12:1,14:3}}),gridB:GD({k:[0,8,10],s:[4,12],h:OFF,p:[7,11,13],o:[6,14],b:{0:1,2:3,4:1,6:3,8:1,10:3,12:2,14:3}})}],
  ['Lo-fi','Dusty tape and vinyl, lazy swing, a wandering marimba, a lead that sways',{set:7,key:5,bpm:82,kit:'breaks',swing:.35},'lofi',true,['bass'],
    {width:.55,pump:.2,exc:0.3,vtrim:2.1,dhum:.6,dghost:'on',dsl:'rim',dcr:.45,drm:.25,eqCl:.15,a2snd:'marimba',a2pat:'walk',a2rate:'8',a2oct:'mid',agate:'long',achance:'65',bpre:'hum',asnd:'kalimba',lead:'flute',apat:'thumb',arate:'8',aoct:1,aacc:'off',lenv:'swell',scoop:'lead',ltone:.5,llfs:.22,llfd:.3,vib:.2,vdel:.5,trem:.25,tremr:'8t',lqz:'sw',bqz:'sw',bsnd:'sub',bpat:'grid',bsub:.85,bglide:.35,bsc:.4,srhy:'fbreath',lin:'swell',arr:'late',bvar:'4',rvb:'room',dlyt:'tape',tex:'vinyl',texv:.45,
     grid:GD({k:[0,7,10],s:[4,12],h:H8,p:[3,11],b:{0:1,7:1,10:2}}),gridB:GD({k:[0,7,9,10],s:[4,12],h:[0,2,4,6,8,10,11,12,14],p:[3,11,15],b:{0:1,7:1,9:3,10:2}})}],
  ['Festival','Big-room halftime: huge saws, a sweeping filter, brass lead, made for Build',{set:1,key:7,bpm:150,kit:'punch',swing:0,space:.75},'full',true,['arp','bass'],
    {width:.7,vtrim:-1.1,dhum:.08,dcr:.5,dsl:'clap',mst:'punchy',eqLb:.2,push:'on',a2snd:'bell',a2pat:'incl',a2rate:'8',a2oct:'high',agate:'normal',achance:'100',bpre:'pump',bpat:'off',asnd:'saw',apat:'spiral',arate:'16',aoct:2,aacc:'both',lead:'brass',luni:.8,llay:'oct',ldt:'4',ldly:.35,lglide:.2,scoop:'lead',bdrv:.3,srhy:'fsweep',lin:'run',fill:'4',bvar:'4',pump:.7,arr:'fan',pre:8,rvb:'hall',dlyt:'ping',
     grid:GD({k:[0,10],s:[8],c:[8],h:H8,o:[6,14]}),gridB:GD({k:[0,3,10],s:[8,13,14,15],c:[8],h:H8,o:[6,14]})}],
  ['Neo-soul','FM keys lean in early, a sliding whine lead, walking sub',{set:6,key:3,bpm:88,kit:'brush',swing:.3},'fmkeys',true,['bass'],
    {width:.55,exc:1,vtrim:-1.0,dhum:.5,dghost:'on',dsl:'rim',mpr:.6,jzs:'smooth',eqCb:.35,eqAb:.3,push:'on',a2snd:'soft',a2pat:'incl',a2rate:'8t',a2oct:'low',agate:'legato',achance:'85',bpre:'walk',asnd:'gpluck',lead:'whine',apat:'updn',arate:'8sw',aoct:1,aacc:'off',scoop:'all',resp:'counter',creg:'low',vib:.12,vdel:.5,lenv:'swell',ldt:'4',ldly:.2,bsnd:'sub',bpat:'grid',bsub:.55,bglide:.45,bsc:.5,arr:'late',bvar:'4',
     grid:GD({k:[0,10,11],s:[4,12],h:H8,p:[2,7,13],b:{0:1,3:1,6:2,10:3,12:1}}),gridB:GD({k:[0,10],s:[4,12,15],h:H8,p:[2,7,13],b:{0:1,3:2,6:3,10:2,12:1,14:3}})}],
  ['Monolith','Maximum-impact cinema: a wall of saws that slides and swirls into every chord, shimmer, bells and air on top, earth-shaking sub',{set:1,key:2,bpm:70,kit:'808',swing:0,space:1},'full',true,['bass','shim','spark','smear','arp2'],
    {width:.75,vtrim:-0.9,dcr:.4,drm:.3,mst:'punchy',quant:'2bar',glide:1,spread:.9,stag:.5,lmove:'wide',arr:'mix',pre:16,lin:'casc',scoop:'all',drift:.85,det:.8,bloom:.8,mot:.7,trem:.2,tremr:'8t',vce:'open',ens:'deep',drv:.4,chd:.95,filt:1,
     a2snd:'bell',a2pat:'conv',a2rate:'4',a2oct:'high',agate:'long',achance:'65',bpre:'dub',bpat:'hold',asnd:'ssaw',apat:'spiral',arate:'16',aoct:3,aacc:'off',lead:'voice',llsy:'on',llfs:.15,llfd:.3,llay:'oct',luni:.8,lenv:'pad',lglide:.5,ldt:'4',ldly:.55,vib:.3,vdel:.5,bsub:.95,bdrv:.3,bsc:.3,srhy:'fsweep',fill:'off',bvar:'4',pump:.3,rvb:'hall',dlyt:'ping',tex:'air',texv:.4,
     grid:GD({k:[0],p:[10]}),gridB:null}],
  ['Floating','No drums: a breathing choir, shimmering tremolo, airy shimmer',{set:0,key:0,bpm:84,space:.85},'choir',false,['spark','bass'],
    {width:.7,vtrim:0.8,mst:'clean',eqCb:.2,a2snd:'bell',a2pat:'conv',a2rate:'4',a2oct:'high',agate:'long',achance:'65',bpre:'sub',asnd:'bell',lead:'glassl',apat:'spiral',arate:'16t',aoct:3,aacc:'off',srhy:'fbreath',trem:.3,tremr:'8t',vib:.25,vdel:.6,llay:'oct',ldt:'4',ldly:.5,bsnd:'sub',bpat:'hold',bsub:.9,bglide:.6,bdive:'on',bsc:0,arr:'sfan',pre:16,bvar:'4'}],
  ['Afro dusk','Warm afro house: FM piano, kalimba, a soft plucked tune, a deep offbeat bass, rolling percussion',{set:4,key:9,bpm:118,kit:'house',swing:.1,space:.6},'afro',true,['bass','arp'],
    {width:.55,exc:0.55,vtrim:2.3,dhum:.45,dghost:'on',dsl:'rim',mpr:.6,eqCb:.35,eqAb:.3,a2snd:'marimba',a2pat:'thumb',a2rate:'8t',a2oct:'mid',agate:'normal',achance:'85',bpre:'sub',bpat:'grid',asnd:'kalimba',apat:'conv',arate:'16',aoct:1,aacc:'acc',lead:'softp',lenv:'own',ldt:'8d',ldly:.45,ltone:.85,vib:.1,vdel:.4,srhy:'tres',arr:'curve',lin:'swell',pre:8,fill:'off',bvar:'4',pump:.45,rvb:'plate',dlyt:'ping',tex:'off',
     grid:GD({k:[0,4,8,12],c:[4,12],h:OFF,o:[6,14],p:[3,6,10,13],b:{2:1,6:1,10:1,14:1}}),gridB:GD({k:[0,4,8,12],c:[4,12],s:[15],h:OFF,o:[6,14],p:[1,3,6,9,10,13],b:{2:1,6:1,10:1,13:1,14:1}})}],
  ['Deep dub','Offbeat stabs, dub echoes, a driven Reese you hear on any speaker',{set:SETS.length-1,key:1,bpm:123,kit:'classic',swing:.05},'deep',true,['bass'],
    {width:.6,exc:0.6,filt:.62,vtrim:2.1,dhum:.3,drm:.5,dsl:'rim',mpr:.6,eqCb:.3,eqAb:.25,a2snd:'marimba',a2pat:'pat',a2rate:'8',a2oct:'low',agate:'short',achance:'65',bpre:'slowr',blsy:'on',asnd:'wobble',lead:'softp',apat:'up:3',arate:'16',aoct:1,aacc:'rat',srhy:'fdub',ldt:'8d',ldly:.5,vib:.15,vdel:.4,bsub:.65,bdrv:.35,bsc:.75,lin:'dip',fill:'var',bvar:'4',rvb:'plate',dlyt:'dub',tex:'tape',texv:.2,
     grid:GD({k:[0,4,8,12],h:OFF,o:[6,14],p:[3,7,11,15]}),gridB:GD({k:[0,4,8,12],h:OFF,o:[6,14],p:[3,7,11,13,15]})}],
  ['Trance lift','Euphoric 4/4, gated chords, rolling arps, sync lead',{set:8,key:4,bpm:136,kit:'punch',swing:0,space:.7},'lift',true,['bass','arp'],
    {width:.75,vtrim:-0.4,dhum:.05,dsl:'clap',dcr:.35,mst:'punchy',a2snd:'bell',a2pat:'incl',a2rate:'8',a2oct:'high',agate:'short',achance:'100',bpre:'pump',asnd:'ssaw',apat:'pat',arate:'16',aoct:2,aacc:'acc',lead:'sync',llsy:'on',llfs:.65,llfd:.3,lenv:'own',ldt:'8d',ldly:.35,ltone:.85,srhy:'fgate',vib:.1,arr:'rise',lin:'run',pre:8,fill:'8',bvar:'4',pump:.6,rvb:'hall',dlyt:'ping',tex:'off',
     grid:GD({k:[0,4,8,12],s:[4,12],h:OFF,o:[2,6,10,14],c:[4,12],p:[15]}),gridB:GD({k:[0,4,8,12],s:[4,12],h:[1,2,3,5,6,7,9,10,11,13,14,15],o:[2,6,10,14],c:[4,12],p:[7,15]})}],
  ['Liquid rain','Fast breaks in the rain, slow Reese, flute lead',{set:5,key:7,bpm:172,kit:'breaks',swing:0,space:.75},'dusk',true,['bass'],
    {width:.6,drm:.3,vtrim:1.9,dhum:.3,dghost:'on',mst:'clean',a2snd:'marimba',a2pat:'walk',a2rate:'8',a2oct:'mid',agate:'long',achance:'85',bpre:'slowr',asnd:'gpluck',apat:'updn',arate:'16',aoct:2,aacc:'off',lead:'flute',lenv:'swell',ldt:'4',ldly:.3,ltone:.8,vib:.15,vdel:.4,trem:.15,tremr:'8t',srhy:'fswell',arr:'sfan',lin:'casc',pre:8,fill:'var',bvar:'4',pump:.4,rvb:'plate',dlyt:'tape',tex:'rain',texv:.28,
     grid:GD({k:[0,10],s:[4,12],h:H8,p:[7,15]}),gridB:GD({k:[0,6,10],s:[4,12,14],h:[0,2,3,4,6,8,10,11,12,14],p:[7,9,15]})}],
  ['Midnight jazz','Brushes, jazz turns, walking bass, singing lead',{set:11,key:5,bpm:78,kit:'brush',swing:.38,space:.6},'wurli',true,['bass','turn','arp'],
    {width:.5,exc:0.5,vtrim:3.0,dhum:.55,dghost:'on',jzs:'bebop',mpr:.6,mst:'clean',eqCl:.3,eqCb:.35,a2snd:'soft',a2pat:'thumb',a2rate:'4',a2oct:'mid',agate:'normal',achance:'100',bpre:'walk',asnd:'bell',apat:'incl',arate:'8sw',aoct:2,aacc:'acc',lead:'voice',lenv:'swell',ldt:'4',ldly:.25,scoop:'jazz',resp:'answer',bsub:.4,vib:.14,vdel:.5,trem:.2,tremr:'8t',srhy:'skank',arr:'late',lin:'dip',pre:4,fill:'off',bvar:'4',pump:.15,rvb:'room',dlyt:'tape',tex:'vinyl',texv:.3,
     grid:GD({k:[0,10],s:[4,12],h:[0,3,4,6,7,8,11,12,14,15],p:[2,10]}),gridB:GD({k:[0,7,10],s:[4,12,15],h:[0,3,4,6,7,8,11,12,14,15],p:[2,6,10]})}],
  ['8-bit quest','Retro game adventure: square-wave hero tune, fast chip arps, bouncy bass',{set:8,key:0,bpm:144,kit:'808',swing:0,space:.35},'juno',true,['bass','arp'],
    {width:.4,vtrim:-0.4,dhum:0,dcr:.5,mst:'punchy',a2snd:'chip',a2pat:'updn',a2rate:'8',a2oct:'low',agate:'short',achance:'100',bpre:'gal',bpat:'gal',asnd:'chip',apat:'up',arate:'32',aoct:2,aacc:'off',lead:'square',lenv:'pluck',lporta:'always',lglide:.1,ldt:'8',ldly:.2,ltone:.9,vib:.12,vibr:6.5,vdel:.3,llfs:.5,llfd:0,srhy:'16',arr:'rise',lin:'run',pre:2,fill:'8',bvar:'4',pump:.2,rvb:'room',dlyt:'slap',tex:'off',
     grid:GD({k:[0,8,10],s:[4,12],h:H8,p:[14]}),gridB:GD({k:[0,3,8,10],s:[4,12,14,15],h:[0,2,4,6,8,10,12,13,14],p:[6]})}],
  ['Neon funk','Electro funk: chopped poly stabs, a talking lead, popping funk bass, claps and cowbell',{set:10,key:9,bpm:112,kit:'punch',swing:.12,space:.45},'juno',true,['bass','stab'],
    {width:.6,vtrim:-0.1,dhum:.35,dghost:'on',dsl:'clap',mst:'punchy',eqCb:.2,glide:.25,pre:2,arr:'curve',lin:'run',a2snd:'chip',a2pat:'pat',a2rate:'16',a2oct:'high',agate:'short',achance:'85',bpre:'funk',bpat:'grid',asnd:'pluck',apat:'thumb',arate:'16',aoct:1,aacc:'acc',
     lead:'voice',lenv:'own',lporta:'always',lglide:.3,scoop:'lead',ldt:'8',ldly:.2,ltone:.9,vib:.12,vdel:.35,srhy:'dot',slen:.3,drv:.3,fill:'8',bvar:'4',pump:.4,rvb:'plate',dlyt:'slap',tex:'off',
     grid:GD({k:[0,7,10],s:[4,12],c:[4,12],h:H8,o:[14],p:[2,6,11],b:{0:1,3:1,6:3,8:1,11:1,14:3}}),gridB:GD({k:[0,7,10,15],s:[4,12],c:[4,12],h:H8,o:[6,14],p:[2,6,9,11],b:{0:1,3:1,6:3,8:1,10:3,11:1,14:3}})}],
  ['Eerie 84','Slow analog arpeggio over dark pads, a pulsing bass, a heartbeat kick, tape hiss',{set:3,key:4,bpm:84,kit:'808',swing:0,space:.7},'juno',true,['bass','arp'],
    {width:.65,vtrim:1.2,drm:.35,eqCb:.15,a2snd:'soft',a2pat:'conv',a2rate:'4',a2oct:'high',agate:'long',achance:'85',bpre:'roll',bpat:'pulse',asnd:'saw',apat:'updn',arate:'16',aoct:2,aacc:'off',lead:'solosaw',llsy:'on',llfs:.3,llfd:.25,lenv:'swell',lglide:.35,ldt:'8d',ldly:.45,ltone:.6,vib:.2,vdel:.6,bcut:.3,bres:.3,bsc:.4,srhy:'fbreath',arr:'sfan',lin:'swell',pre:16,fill:'off',bvar:'4',pump:.25,rvb:'hall',dlyt:'tape',tex:'tape',texv:.35,
     grid:GD({k:[0,8],p:[12],h:[4,12]}),gridB:GD({k:[0,8,10],p:[6,12],h:[4,12],o:[14]})}]
];
/* install as an app: Android/desktop Chrome offers a real install prompt; iPhone needs Share > Add to Home Screen */
let instEv=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;if($('#pick').classList.contains('open')&&$('#pbox .vibes'))quickStart()});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const iosHint=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)&&/github\.io$/.test(location.hostname);
const canInstall=()=>!standalone()&&(!!instEv||iosHint());
function doInstall(){if(instEv){instEv.prompt();instEv.userChoice.finally(()=>{instEv=null;$('#pick').classList.remove('open')})}
  else if(iosHint()){$('#pbox').innerHTML='<h2>Install Gliss<button class="chip" id="pclose">OK</button></h2><div class="opt"><div style="font-size:15px;line-height:1.5">1. Tap the <b>Share</b> button in Safari (the square with the arrow up).<br>2. Scroll down and tap <b>Add to Home Screen</b>.<br>3. Tap <b>Add</b>. Gliss then opens full screen from its own icon and works offline.</div></div>';$('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'))}}
window.doInstall=doInstall;
function quickStart(){$('#pbox').innerHTML='<h2>Start a jam<button class="chip" id="pclose">Just play</button></h2>'+(canInstall()?'<button class="chip on" id="inst" style="height:48px;font-size:15px">⬇ Install Gliss as an app<small style="display:block;font-size:10px;font-weight:500;opacity:.8">Full screen, its own icon, works offline</small></button>':'')+'<div class="vibes">'+VIBES.map((v,i)=>`<button data-i="${i}"><b>${v[0]}</b><small>${v[1]}</small></button>`).join('')+'</div>';
  $('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));if($('#inst'))$('#inst').addEventListener('click',doInstall);
  $('#pbox .vibes').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;const [n,,set,pre,beat,extra,fx]=VIBES[+x.dataset.i];snapAll('the vibe change');
    Object.assign(P,VIBE_BASE,set);P.push='off';P.padx={};Object.keys(FLV).forEach(k=>delete FLV[k]);pedalPc=null;pedalLo=null;if(!ctx)init();P.preset=pre;applySnd(PRESETS[pre][1]);P.mxL=PLV[pre]??.5;if(PRESETS[pre][2])Object.assign(P,PRESETS[pre][2]);
    if(fx){const f=Object.assign({},fx);if(f.grid)f.grid=JSON.parse(JSON.stringify(f.grid));f.gridB=f.gridB?JSON.parse(JSON.stringify(f.gridB)):null;if(f.lead&&f.lead!==P.lead)P.lead=f.lead;Object.assign(P,f);P.gedit='A';if(f.padx)P.padx=JSON.parse(JSON.stringify(f.padx));if(f.bpre)applyBpre(f.bpre,true)}
    applyMotion();applyDetune();Object.keys(latched).forEach(k=>delete latched[k]);if(beat)latched.beat=true;(extra||[]).forEach(k=>latched[k]=true);
    applyLead();applyLeadFx();applyBass();applyArpSnd();if(window.redrawGrid)redrawGrid();setChord(cur);
    applyMacros();try{applyFx();applyTex();lfoApply()}catch(e){}momentsApply();UIR.forEach(f=>f());save();$('#pick').classList.remove('open');if(!playing){cur=0;start()}else{queued=0;qAt=-1;preStarted=false}paint();say(n+'. Tap the pads to play.')})}
window.quickStart=quickStart;
try{if(!localStorage.getItem('gliss-tour'))setTimeout(()=>tour(0),400);else setTimeout(quickStart,300)}catch(e){}
['pointerup','touchend','click'].forEach(ev=>addEventListener(ev,()=>{if(ctx&&ctx.state!=='running')ctx.resume()},true));
/* iPhone stops web audio in the background: fade out instead of a hard cut, and come back in smoothly */
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
/* switching apps: Gliss fades out and pauses its sound engine while you are away (a phone throttles apps in the background,
   which makes the sound crunchy and warbly), then picks up exactly where it was and fades back in */
let awayT=0,awayPaused=false,awayAt=0,rebuilding=false;
/* after a real stay in another app, a phone can hand back a sound engine that crackles and warbles. The cure is a fresh one:
   Gliss keeps the whole jam, builds a new sound engine and carries on (from the top of the loop). */
async function audioRebuild(){if(!ctx||rebuilding)return;rebuilding=true;try{const m=window.songData(),old=ctx;
    stop();ctx=null;try{await old.close()}catch(e){}for(const k in A)delete A[k];SMP.buf=null;
    window.songLoad(m,'');
    setTimeout(()=>{if(ctx&&ctx.state!=='running'){say('Tap anywhere to continue.')}},400)}catch(e){}rebuilding=false}
function recOn(){try{return !!rec}catch(e){return false}}
document.addEventListener('visibilitychange',()=>{if(!ctx)return;const t=ctx.currentTime;
  if(document.hidden){awayAt=performance.now();if(!playing||recOn())return;hold(A.vol.gain,t);A.vol.gain.setTargetAtTime(0,t,.04);clearTimeout(awayT);
    awayT=setTimeout(()=>{if(document.hidden&&playing){awayPaused=true;try{ctx.suspend()}catch(e){}}},220)}
  else{clearTimeout(awayT);if(playing&&!recOn()&&awayAt&&performance.now()-awayAt>1200){awayPaused=false;audioRebuild();return}
    const back=()=>{const n=ctx.currentTime;if(playing){nextT=Math.max(nextT,n+.06);while(uiQ.length&&uiQ[0].t<=n)uiQ.shift().f()}
      if(!fading){hold(A.vol.gain,n);A.vol.gain.setValueAtTime(0,n);A.vol.gain.setTargetAtTime(P.vol,n+.03,.12)}awayPaused=false};
    if(ctx.state!=='running')ctx.resume().then(back,back);else back()}});
window.addEventListener('pagehide',()=>{if(ctx&&playing&&!recOn()){try{ctx.suspend()}catch(e){}awayPaused=true}});
window.addEventListener('pageshow',()=>{if(ctx&&awayPaused&&!document.hidden){ctx.resume();awayPaused=false;if(!fading){const n=ctx.currentTime;hold(A.vol.gain,n);A.vol.gain.setTargetAtTime(P.vol,n,.12)}}});

/* the Play page picture: the last few seconds of lead (top) and bass (bottom) notes, scrolling left */
(function pvLoop(){requestAnimationFrame(pvLoop);const cv=document.getElementById('pviz'),pg=document.getElementById('pg-play');if(!cv||!pg||pg.hidden||!cv.offsetHeight)return;
  const dpr=devicePixelRatio||1,w=cv.offsetWidth,h=cv.offsetHeight;if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);const now=ctx?ctx.currentTime:0,span=4,hh=h/2;
  c.strokeStyle='rgba(141,146,186,.18)';c.lineWidth=1;c.beginPath();c.moveTo(0,hh+.5);c.lineTo(w,hh+.5);c.stroke();
  c.font='700 10px ui-monospace,monospace';c.fillStyle='rgba(255,170,80,.6)';c.fillText('LEAD',8,14);c.fillStyle='rgba(120,230,190,.6)';c.fillText('BASS',8,hh+14);
  const nm=$('#now')?$('#now').textContent:'';c.font='800 15px system-ui,sans-serif';c.fillStyle='rgba(223,226,255,.75)';c.textAlign='right';c.fillText(nm,w-8,18);c.textAlign='left';
  const lane=(k,lo,hi,y0,col)=>{const ev=pvN.filter(e=>e.k===k);for(let i=0;i<ev.length;i++){const e=ev[i];if(e.m==null||e.t>now)continue;const nx=ev[i+1],t1=Math.min(now,nx?nx.t:now,e.t+(k==='l'&&!(A.L&&A.L.on)?.45:9));if(now-t1>span)continue;
      const x0=w-(now-e.t)/span*w,x1=w-(now-t1)/span*w,y=y0+hh-8-Math.max(0,Math.min(1,(e.m-lo)/(hi-lo)))*(hh-22);c.fillStyle=col;c.globalAlpha=Math.max(.15,1-(now-t1)/span);c.beginPath();c.roundRect(Math.max(0,x0),y-3,Math.max(5,x1-Math.max(0,x0)),6,3);c.fill()}c.globalAlpha=1};
  lane('l',55,100,0,'#ffaa50');lane('b',26,58,hh,'#78e6be')})();
/* the full guide: chapters of short pages, opened from Help */
const GUIDE=[
 ['Your first jam',[
  ['Start','<p>Press <b>▶</b> or pick one of fourteen vibes with <b>Vibe ▾</b> on the picture. A vibe sets chords, sound, beat, bass, arps, reverb and texture in one tap.</p><p>Then tap any of the six <b>chord pads</b>. Every note glides to the new chord on the next bar.</p>'],
  ['Playing chords','<ul><li><b>Tap</b> a pad: it waits and lands on the next bar (a tap just after the bar still counts).</li><li><b>Two pads</b> quickly: two chords in one bar, the second marked ½.</li><li><b>Swipe up</b> on a pad for a brighter version, <b>down</b> for a darker one.</li><li><b>Swipe left</b>: its borrowed chord from the minor key (♭ on the pad). <b>Right</b>: the bass moves to the 3rd, then the 5th (C/E).</li><li><b>Long-press</b> a pad to pick its root and chord type yourself.</li></ul>'],
  ['Stop and start','<ul><li><b>▶ / ■</b> starts and fades out.</li><li><b>Hold</b> it to switch every locked move off at once.</li><li>Your loops survive Stop and Play.</li></ul>'],
  ['Button language','<ul><li><b>Tap</b> a move: locks on or off.</li><li><b>Hold</b> a move: on only while you hold.</li><li>Filled = on, outlined = the loop plays it, white ring = you are holding it.</li><li>A small dot = holding does something extra.</li><li>Blue = the option that is chosen. Orange = on.</li><li><b>Swipe left or right</b> to change tab (not on pads, strips or sliders).</li></ul>']]],
 ['The picture and parts',[
  ['The picture','<p>The top picture shows every note you hear: chord lines, lead, bass, arp, drums ticks, Breathe, Spark and more.</p><p><b>Touch it while playing</b>: left-right adds vibrato, up-down tremolo. Let go and it returns.</p><p><b>Vibe ▾</b> in its corner: pick another vibe at any time.</p>'],
  ['Parts A B C D','<ul><li><b>＋ Part</b>, then tap A, B, C or D: stores the whole jam there (moves, loops, sound, mutes).</li><li><b>Tap a saved part</b>: it takes over at the next bar; a 3-2-1 badge counts the beats.</li><li><b>Hold a part</b> for its menu: save over it, give it a name (Intro, Verse, Chorus, Break, Drop, Outro), jump or <b>morph</b> into it over a bar, copy it to another slot, or clear it.</li><li><b>SONG ▾</b>: name the song, save it in one of four slots or as a file, and load it again.</li></ul><p>Use them as verse, chorus, break and drop.</p>']]],
 ['Moves',[
  ['The big moves','<ul><li><b>Build</b>: hold to build tension, let go and it drops on the next bar. Keep holding and tap a pad with another finger to choose the drop chord (or tap it right after you let go).</li><li><b>Echo</b>: while held, the chords go into a long echo that rings on.</li><li><b>Freeze</b>: the current chord keeps ringing as a drone under new chords.</li><li><b>Breathe</b>: long notes fan out onto the chord, next push they pull together.</li></ul>'],
  ['The big moves (2)','<ul><li><b>Pedal</b>: the bass holds its note while the chords move. <b>Passing</b>: a passing chord one beat before each change.</li><li><b>Arp</b>: the chord notes one by one. Tap the <b>left half</b> for Arp 1, the <b>right half</b> for Arp 2; both can play. Hold it for <b>Dissolve</b>: the chord melts into the arp.</li><li><b>Octave</b>: the whole chord jumps an octave up, for an instant lift.</li><li><b>Stab</b>: chops the chords in rhythm. The style is the Stab button under the pads.</li><li><b>More</b>: all other moves. A number shows how many are on.</li></ul>'],
  ['Jazz','<ul><li>Play › Lead <b>Sound ▾</b> › <b>Play</b>:</li><li><b>Ornament › Jazz</b>: you play, Gliss adds quick notes that circle the note you go to, little runs over big jumps and a turn on a held note.</li><li><b>Voice › Answer</b>: pause your lead and a soft piano answers with a lick that lands on the next chord. Play again and it waits for your next pause.</li><li><b>Jazz style</b>: Smooth, Bebop or Blues, for both.</li></ul>'],
  ['More moves','<ul><li><b>Beat and bassline</b>: switch them with the <b>Mute</b> buttons next to the filter pad (Drums, Bass). Tap to switch on or off; the beat style, kit and fills are on the Beat tab.</li><li><b>Spark</b>: a shimmering air layer high above.</li><li><b>Big reverb</b> (hold: a big reverb that rings on), <b>Slow glide</b> (long slow glides), <b>Softer</b>, <b>No chords</b>.</li></ul>'],
  ['Song row','<p>The last row in More, for shaping a song:</p><ul><li><b>Riser</b>: a rising sweep into the next bar.</li><li><b>Sweep</b>: the filter closes and snaps open on the next bar.</li><li><b>Stop</b>: everything cuts out for the last beat, then lands on the bar.</li><li><b>Vary</b>: changes one thing (arp shape, stab style, beat part B, glide shape). Undo brings it back.</li><li><b>End</b>: a final hit on the next 4-bar line, then everything rings out and stops.</li></ul>'],
  ['Vary moves','<ul><li><b>Low only</b>: just the low notes.</li><li><b>Swell</b>: two notes swell up and down.</li><li><b>Pulse top</b>: the top notes pulse in rhythm.</li><li><b>One by one</b>: notes come in after each change.</li><li><b>Shimmer</b>: an octave above the top notes.</li></ul>']]],
 ['Under the pads',[
  ['The small row','<ul><li><b>Lift</b>: the key goes up a step at the next bar. Hold: down.</li><li><b>1 bar / 2 bars</b>: how long each chord lasts.</li><li><b>Stab …</b>: the stab style: plucks, filter pump, gate, sweep, wobble, breath, dub, line arp and more.</li><li><b>↶ Undo</b>: takes back the last bigger change. Tap again to go further back.</li></ul>'],
  ['Filter and mutes','<ul><li><b>Filter pad</b>: left-right darker or brighter, up-down resonance.</li><li>Switch to <b>MUTE</b>: five big buttons (Chords, Lead, Arp, Bass, Drums). Tap to switch a part off or on (Drums and Bass also start the beat and bassline), hold to solo it.</li><li>Switch to <b>ENERGY</b>: one slider for intensity, from Hushed (dark, soft, thin drums) through Normal to Peak (bright, driven, rolling hats, harder kick duck). It never switches parts on or off; pushing up a stage with the beat on adds a drum fill.</li></ul>']]],
 ['Loops',[
  ['Record a chord loop','<ol><li>Set the length with the <b>bars</b> chip (2–16).</li><li>Tap <b>Loop</b>. You hear a click on each beat until recording starts on the next bar; your phone buzzes while recording.</li><li>Play chords and moves. When the bars are full, it plays back.</li></ol><p>While it plays, tap a pad to swap that chord.</p>'],
  ['The loop menu','<p>Tap <b>Loop ▾</b> while it plays:</p><ul><li><b>Overdub</b>: add moves on top. The loop also records the filter pad, Energy and Mutes; in Overdub, touch them to replace what was recorded.</li><li><b>Undo</b>, <b>Loop B</b> (a second loop), <b>Chain</b> (A A B A …).</li><li><b>Edit</b>, <b>Save as MIDI</b>, <b>Clear</b>.</li></ul><p>Tap the loop bar to edit: chords per half bar, versions, breaks, and any layer, move or stab style per block.</p>']]],
 ['Play: lead and bass',[
  ['The strips','<ul><li><b>Slide across</b> to play. Every note fits the chord.</li><li><b>Higher on the strip</b> = brighter, lower = darker.</li><li>The root glows warm; note names sit at the bottom.</li><li><b>Pinch</b> a strip for fewer, wider notes.</li><li>The picture on top shows what you played.</li></ul>'],
  ['Under the lead strip','<ul><li><b>Notes</b>: follow the chords, or key only (the same notes all song).</li><li><b>Hits</b>: hold a note and it repeats: 8ths, 16ths, gallop, offbeat.</li><li><b>Ornament</b>: Scoop (notes slide in) or Jazz (quick notes around yours).</li><li><b>Voice</b>: counter, echo, mirror, harmony, or Answer (a jazz lick when you pause).</li><li><b>Strum</b>: each new chord gets a quick strum.</li></ul>'],
  ['Under the bass strip','<ul><li><b>Notes</b> and <b>Hits</b>, like the lead.</li><li><b>Dive</b>: the bass dips into each chord.</li><li><b>Bass preset ▾</b>: Off, Deep sub, Rolling, Acid line, Offbeat pump, Wobble, Gallop, Dub, Walking, Slow Reese, Funk pluck, Tempo wobble, Warm hum. Picking one switches the bassline on.</li></ul>'],
  ['Rec: lead and bass loops','<ol><li>Tap <b>Rec</b>: the strip counts in with big numbers and ticks (at least three), turns red and records. It stops by itself after the set length. Tap again to stop early.</li><li><b>While stopped</b>: Rec shows PLAY TO START; your first note starts the music and the recording on beat one.</li><li>Tap again to overdub.</li><li><b>Hold Rec</b>: length (1, 2, 4, 8 bars or Free), copy, double, keep half or delete.</li><li><b>Keys</b> under a strip: many, medium or few keys. A loop keeps its notes when you change it.</li></ol>'],
  ['Newer sounds','<ul><li><b>Leads</b>: Cowbell, Hyper, Whine, Soft pluck.</li><li><b>Bass presets</b>: 808 slide, Donk, Rubber, Fuzz sub.</li><li><b>Arp sounds</b> (both arps): Supersaw pluck, Kalimba, Glass pluck, Vocal blip.</li><li><b>Chord sounds</b>: FM piano, Choir aah.</li><li><b>Kits</b>: Punchy, Breaks.</li><li><b>Presets</b> that combine them: FM keys, Choir, Phonk, Hyper pop, Afro dusk, West coast.</li></ul>'],
  ['Sound ▾ panels','<p><b>Lead</b>: Sound tab (plays, shape, layer, echo or Off, tone, unison) and Play tab (timing: instant or snap to beat, glide on/off, slide, range, loop feel, sustain, colour).</p><p><b>Bass</b>: glide, range, loop feel, sound, pattern, a squelch pad, sub, drive, duck under kick and an <b>LFO</b> (speed and depth). The lead has its own LFO too. Both can run <b>In time</b>: the speed slider then picks 4 bars … 1/16.</p>']]],
 ['Glide',[
  ['How chords flow','<ul><li>The picture shows one chord flowing into the next. <b>Tap it</b> to hear it.</li><li><b>Drag the dot</b> to start gliding earlier.</li><li><b>Arrive</b>: the shape of the lines. <b>Lines move</b>: which note each line goes to.</li><li><b>Timing</b>: Motion (the chord pulses), Bloom (pulses open wider), glide time, uneven speed, one by one.</li><li><b>Before chord</b>: what plays just before a chord lands. The note run uses your arp sound.</li><li><b>Chord starts</b>, <b>Pad glow</b> and <b>Early chords</b> (chords land an 8th note early): tap to change.</li></ul>']]],
 ['Sound and mix',[
  ['Sound tab','<ul><li><b>Sound</b>: preset (sets everything), chord sound (FM piano and Choir aah among them), tremolo, plus space, detune, vibrato, drive, volume.</li><li><b>Arp</b>: sound, shape (Up, Down, Inclusive, Converge, Thumb, Pattern, Walk, Random…), speed, range, accents, gate and chance.</li><li><b>Arp 2</b>: a second arp with its own shape, speed, place (below, in or above the chord) and sound. Every preset and vibe sets both arps.</li><li><b>Advanced</b>: filter type, ensemble, tape, voicing, unison, eco mode, <b>Timing</b> (Steady stops stutter), <b>MIDI clock</b> (follow another device, with an offset).</li></ul>'],
  ['Mix ▾','<ul><li><b>Levels</b> per part.</li><li><b>EQ</b>: low and high for chords, lead and arp.</li><li><b>Space</b>: reverb, delay, texture.</li><li><b>Master</b>: style (Clean, Warm, Punchy, Loud), glue, tone, width. <b>Meter</b>: loudness (LUFS), peak, stereo and the balance of lows to highs next to commercial tracks.</li><li>When the phone struggles, an <b>overload guard</b> lightens the picture, then the sound, and restores them later.</li></ul>']]],
 ['Beat',[
  ['The Beat tab','<ul><li><b>Beat is on/off</b> and <b>Tap tempo</b>.</li><li><b>Kit</b> (Classic, 808, 909, House, Lo-fi, Brush, Punchy, Breaks) and <b>fills</b>.</li><li>Toolbar: <b>A / B</b> part, how often B plays, <b>Pattern ▾</b>, <b>Sample ▾</b>.</li><li>Grid rows: kick, snare, hat, open hat, clap, perc, <b>SMP</b> (your sample), <b>bass</b>. Tap a drum step again for <b>accent</b> (!), again for <b>soft</b>, again to clear. Bass steps: root, fifth, octave. This row fills the bass loop on Play; record a bass loop and yours replaces it.</li><li>Tempo, swing, kick duck below. <b>Drum feel ▾</b>: human feel, ghost notes, kick, snare layer, crunch, room.</li></ul>'],
  ['Your own sample','<ol><li>Stop the music (or use headphones). Tap <b>Sample ▾</b> on the Beat tab.</li><li><b>● Record</b>: make your sound; it records 1.5 seconds. Or <b>Load file</b>.</li><li>Drag <b>Start</b> and <b>End</b> to trim; the bright part of the picture is what plays.</li><li><b>Tune</b> it up or down, up to 12 semitones. <b>▶ Play</b> to check.</li><li>Tap steps on the <b>SMP</b> row.</li></ol><p>One sample, kept on this device: mono, low quality on purpose. It is in the WAV export.</p>']]],
 ['Keep your music',[
  ['Save, export, undo','<ul><li><b>SONG ▾</b> (Jam) or <b>Save</b> (Sound): the whole song with its four parts, in four slots or as a file.</li><li><b>Export ▾</b>: a WAV (as played, Streaming −14 or Loud −9 LUFS), stems (each part as its own WAV), a MIDI file of every part with Mutes and Energy, or a song file with everything.</li><li><b>↶</b> (loop row) undoes.</li><li>Help › <b>Install as app</b> for a full-screen app.</li><li>Help › <b>Screen: True black</b> saves battery on OLED phones.</li></ul>']]],
 ['Recipes',[
  ['Dreamy intro','<ol><li>Vibe <b>Floating</b>.</li><li>Lock <b>Freeze</b> on a chord, change chords on top.</li><li>Push <b>Breathe</b>, then add <b>Spark</b>.</li></ol>'],
  ['Build and drop','<ol><li>Run a beat and a bassline.</li><li><b>Hold Build</b> for a bar or two, tap the drop chord while holding.</li><li>Let go: everything lands together.</li></ol>'],
  ['Song in four parts','<ol><li>Verse: chords + soft beat → save part <b>A</b>.</li><li>Chorus: add Arp and bass → <b>B</b>.</li><li>Break: No chords + Spark → <b>C</b>.</li><li>Drop: Stab + full beat → <b>D</b>. Switch parts live.</li></ol>'],
  ['Two arps','<ol><li>Vibe <b>Trance lift</b> or <b>Neo-soul</b>.</li><li>Tap both halves of <b>Arp</b> so 1 and 2 light up.</li><li>On Sound › Arp 2, set Place to <b>below</b> and Speed to <b>1/4</b> for a slow low line under the fast one.</li></ol>'],
  ['Hook on the lead','<ol><li>Play page, <b>Notes: key only</b>.</li><li>Tap <b>Rec</b>, play a short phrase, tap to close.</li><li>Turn on <b>Voice: harmony</b> for a second part.</li></ol>']]]];
function guide(c,p){const sh=$('#gsheet'),bx=$('#gbox');sh.classList.add('open');
  if(c==null){bx.innerHTML='<h2>Full guide<button class="chip" id="gdone">Done</button></h2><div class="gidx">'+GUIDE.map(([t,pg],i)=>`<button class="chip" data-c="${i}"><b>${i+1}</b> ${t}<small>${pg.length} page${pg.length>1?'s':''}</small></button>`).join('')+'</div>';
    bx.querySelectorAll('.gidx button').forEach(b=>b.onclick=()=>guide(+b.dataset.c,0))}
  else{const [ct,pg]=GUIDE[c],[t,h]=pg[p],last=c===GUIDE.length-1&&p===pg.length-1;
    bx.innerHTML=`<h2><span><small class="gch">${c+1}. ${ct}${pg.length>1?' · '+(p+1)+'/'+pg.length:''}</small>${t}</span><button class="chip" id="gdone">Done</button></h2><div class="gtxt">${h}</div><div class="gnav"><button class="chip" id="gback">‹ Back</button><button class="chip" id="gidx">Contents</button><button class="chip on" id="gnext"${last?' disabled':''}>Next ›</button></div>`;
    $('#gback').onclick=()=>p>0?guide(c,p-1):c>0?guide(c-1,GUIDE[c-1][1].length-1):guide();
    $('#gidx').onclick=()=>guide();$('#gnext').onclick=()=>p<pg.length-1?guide(c,p+1):c<GUIDE.length-1?guide(c+1,0):0}
  $('#gdone').onclick=()=>sh.classList.remove('open')}

/* swipe left or right on an empty part of a page to go to the next or previous tab (phones only) */
{const ORDER=['jam','play','glide','shape','drums'];let sx=null,sy=0,st=0,ok=false;
  const busy=el=>el.closest('.pb,.pad,.bs,.bends,canvas,input,#dg,#mini,.scn,#lift,.recb,#mgrid,.morep,.spanel,.sheet,#tourcard,.faders,.fd,.gview,.scope,#xyp,#play,.tabs');let swT=0;
  document.addEventListener('click',e=>{if(performance.now()-swT<450){e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener('touchstart',e=>{const tb=document.querySelector('.tabs');if(e.touches.length!==1||!tb||getComputedStyle(tb).display==='none'||busy(e.target)||!e.target.closest('.pages,.pg')){sx=null;return}sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=performance.now()},{passive:true});
  let lx=0,ly=0;document.addEventListener('touchmove',e=>{if(sx!=null){lx=e.touches[0].clientX;ly=e.touches[0].clientY}},{passive:true});
  document.addEventListener('touchend',e=>{if(sx==null)return;const t=e.changedTouches&&e.changedTouches[0],ex=t?t.clientX:lx,ey=t?t.clientY:ly,dx=(lx||ex)-sx,dy=(ly||ey)-sy;lx=ly=0;sx=null;if(Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.6||performance.now()-st>700)return;
    const cur=document.querySelector('.tabs .chip.on[data-pg]');const i=ORDER.indexOf(cur?cur.dataset.pg:'jam'),n=i+(dx<0?1:-1);if(n<0||n>=ORDER.length)return;const b=document.querySelector('.tabs [data-pg="'+ORDER[n]+'"]');if(b){b.click();buzz(6);swT=performance.now()}},{passive:true})}

/* pad editor: long-press a chord pad to change its root and chord type (only for this pad in this set) */
function padEdit(i){const own=P.padE&&P.padE[P.set]&&P.padE[P.set][i],c=chordAt(i),base=SETS[P.set].c[i];
  const QK=Object.keys(Q);
  $('#pbox').innerHTML=`<h2>Pad ${i+1}: ${chordName(i)}<button class="chip" id="pclose">Done</button></h2>
    <div class="opt"><div>Root</div><div class="seg" id="peR">${NOTE.map((n,j)=>`<button data-v="${j}" class="${(P.key+c[0])%12===j?'on':''}">${n}</button>`).join('')}</div></div>
    <div class="opt"><div>Chord type</div><div class="seg" id="peQ">${QK.map(k=>`<button data-v="${k}" class="${c[1]===k?'on':''}">${Q[k][0]}</button>`).join('')}</div></div>
    <div class="opt"><div class="seg"><button id="pePlay">▶ Play it</button><button id="peReset" ${own?'':'disabled'}>Back to ${NOTE[(P.key+base[0])%12]+Q[base[1]][0]}</button></div><div style="font-size:12px;color:#8d92ba">Only this pad in the ${SETS[P.set].n} set changes. Undo works too.</div></div>`;
  $('#pick').classList.add('open');
  const setC=(r,q)=>{snapAll('pad '+(i+1));P.padE=P.padE||{};const a=P.padE[P.set]||(P.padE[P.set]=[null,null,null,null,null,null]);a[i]=[r,q];save();
    if(playing&&cur===i){queued=-1;qAt=-1;preStarted=false;commit(ctx.currentTime+.02,cur,0)}paint();padEdit(i)};
  $('#peR').onclick=e=>{const b=e.target.closest('button');if(!b)return;setC(((+b.dataset.v-P.key)%12+12)%12,c[1])};
  $('#peQ').onclick=e=>{const b=e.target.closest('button');if(!b)return;setC(c[0],b.dataset.v)};
  $('#pePlay').onclick=()=>tapPad(i);
  $('#peReset').onclick=()=>{snapAll('pad '+(i+1));P.padE[P.set][i]=null;if(P.padx&&P.padx[P.set])P.padx[P.set][i]=null;save();if(playing&&cur===i){queued=-1;qAt=-1;preStarted=false;commit(ctx.currentTime+.02,cur,0)}paint();padEdit(i)};
  $('#pclose').onclick=()=>$('#pick').classList.remove('open')}

