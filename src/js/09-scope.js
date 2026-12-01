/* ---------- scope: every line drawn as a line ---------- */
const cv=$('#cv'),cx=cv.getContext('2d');let cw=0,chh=0,bendV=0;
function size(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cw=r.width;chh=r.height;cv.width=cw*d;cv.height=chh*d;cx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',size);
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const tl=$('#tl'),tx=tl.getContext('2d');tl.addEventListener('click',loopEditor);let tw=0,th=0;
/* loop editor: every block is half a bar; tap one, then tap a chord (or Keep) */
function loopEditor(){
  if(loopSt==='arm'||loopSt==='rec'){say('Wait until the loop has recorded.');return}
  /* no loop yet: start an empty one on the current chord, to write block by block */
  if(!loop||loopSt!=='play'){if(!ctx)init();const p=curPad>=0&&curPad<6?curPad:(cur>=0&&cur<6?cur:0);loop={start:playing?step-(step%16):0,len:P.lbars*16,ev:[{o:0,pad:p}],mv:[],im:[],au:{},brk:{},sr:{}};
    try{loop.snd=snapSnd()}catch(e){}lbank[lslot]=loop;loopSt='play';undoSt=[];odub=false;paint();say('New '+P.lbars+'-bar loop. Tap a block, then a chord.')}
  let sel=-1;const nC=loop.len/8,SRL=[['','as the song'],['8','8ths'],['off','offbeat'],['dot','dotted'],['16','16ths'],['4','quarters'],['skank','skank'],['clave','clave'],['gallop','gallop']];
  const draw=()=>{const ev=loop.ev.slice().sort((a,b)=>a.o-b.o);let last=ev.length?ev[ev.length-1].pad:cur;
    const cells=[];for(let c=0;c<nC;c++){const inC=ev.filter(e=>e.o>=c*8&&e.o<c*8+8);const fe=inC.length?inC[inC.length-1].f:undefined;if(inC.length)last=inC[inC.length-1].pad;cells.push({f:fe,set:inC.length>0,pad:last,odd:inC.some(e=>e.o%8),brk:!!(loop.brk&&loop.brk[c])})}
    $('#ledg').innerHTML=cells.map((x,c)=>`<button data-c="${c}" class="lc ${x.set?'set':''} ${c===sel?'sel':''} ${c%2?'':'bar'} ${x.brk?'brk':''}">${c%2?'':`<i>${c/2+1}</i>`}<b>${x.set?(x.pad+1)+(x.f>0?'▲':x.f<0?'▼':''):'·'}</b><small>${chordName(x.pad)}</small></button>`).join('');
    $('#lpads').innerHTML=[0,1,2,3,4,5].map(i=>`<button class="chip" data-p="${i}" ${sel<0?'disabled':''}>${i+1} · ${chordName(i)}</button>`).join('')+`<button class="chip" data-p="-1" ${sel<=0?'disabled':''}>Keep last</button><button class="chip ${sel>=0&&loop.brk&&loop.brk[sel]?'on':''}" data-p="-2" ${sel<0?'disabled':''}>Break</button>`+
      (()=>{const own=sel>=0&&cells[sel].set,f=own?cells[sel].f:undefined;return [[-1,'▼ Darker'],[0,'Normal'],[1,'▲ Brighter']].map(([v,n])=>`<button class="chip ${own&&(f===v||(v===0&&f==null))?'on':''}" data-v="${v}" ${own?'':'disabled'}>${n}</button>`).join('')})();
    /* what plays in the chosen block: tap to switch a layer on or off there */
    const LK=PUNCH.map(x=>x[0]);
    if(sel<0)$('#llay').innerHTML='<div class="lhint">Tap a block to see and change what plays in it.</div>';
    else{const st=k=>{let n=0;for(let o=sel*8;o<sel*8+8;o++)if(loop.mv[o]&&loop.mv[o][k])n++;return n===8?'on':n?'part':''};
      let ld=false;for(let o=sel*8;o<sel*8+8;o++)if(loop.im[o]&&loop.im[o].rb!=null)ld=true;
      $('#llay').innerHTML=`<div class="lhint">In block ${sel+1}:</div>`+LK.map(k=>`<button data-l="${k}" class="${st(k)}">${PUNCH.find(x=>x[0]===k)[1]}</button>`).join('')+
        `<button data-l="lead" class="${ld?'on':''}" ${ld?'':'disabled'}>${ld?'LEAD ✕':'NO LEAD'}</button>`+
        `<button data-l="sr" class="wide ${loop.sr&&loop.sr[sel]?'on':''}">STAB STYLE HERE: ${(SRL.find(x=>x[0]===((loop.sr&&loop.sr[sel])||''))||SRL[0])[1].toUpperCase()} ▸</button>`}
    const hasLead=loop.im.some(x=>x&&x.rb!=null),hasAu=loop.au&&Object.keys(loop.au).length;
    $('#ltools').innerHTML=`<button class="chip" data-t="lead" ${hasLead?'':'disabled'}>Clear lead</button><button class="chip" data-t="moves" ${hasAu?'':'disabled'}>Clear moves</button><button class="chip" data-t="dbl" ${loop.len>=256?'disabled':''}>Double loop</button>`};
  $('#pbox').innerHTML='<h2>Edit loop<button class="chip" id="lplay" style="margin-left:auto;margin-right:6px">▶ Listen</button><button class="chip" id="pclose">Done</button></h2><div class="opt"><div>▶ Listen plays the loop. Each block is half a bar: tap one, then its chord (▼ ▲ pick a variation, Keep last lets the chord before ring on, Break mutes its last beat). Layers and moves: switch anything on or off in that block, with its own stab style. Undo is in the loop menu.</div></div><div class="ledg" id="ledg"></div><div class="shsec" id="etabs"><button class="chip on" data-e="c">Chords</button><button class="chip" data-e="l">Layers and moves</button></div><div class="lpads" id="lpads"></div><div class="llay" id="llay" hidden></div><div class="ltools" id="ltools"></div>';
  $('#etabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.e==='c';$('#lpads').hidden=!c;$('#llay').hidden=c;document.querySelectorAll('#etabs button').forEach(x=>x.classList.toggle('on',x===b))});
  $('#pick').classList.add('open');draw();
  const tm=setInterval(()=>{if(!$('#pick').classList.contains('open')||!loop){clearInterval(tm);return}const o=((visStep-loop.start)%loop.len+loop.len)%loop.len,c=Math.floor(o/8);
    document.querySelectorAll('#ledg .lc').forEach((b,i)=>b.classList.toggle('lnow',i===c&&playing));const lp=$('#lplay');if(lp){const tx=playing?'■ Stop':'▶ Listen';if(lp.textContent!==tx){lp.textContent=tx;lp.classList.toggle('on',playing)}}},90);
  $('#lplay').addEventListener('click',()=>{if(playing)stop();else start()});
  $('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
  $('#ledg').addEventListener('click',e=>{const b=e.target.closest('.lc');if(!b)return;sel=+b.dataset.c;draw()});
  $('#llay').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||sel<0||!loop)return;const k=b.dataset.l;snapLoop();
    if(k==='sr'){if(!loop.sr)loop.sr={};const i=SRL.findIndex(x=>x[0]===(loop.sr[sel]||''));const v=SRL[(i+1)%SRL.length][0];if(v)loop.sr[sel]=v;else delete loop.sr[sel];draw();return}
    if(k==='lead'){for(let o=sel*8;o<sel*8+8;o++)if(loop.im[o])loop.im[o]={bs:loop.im[o].bs||[0,0,0,0],rb:null}}
    else{const turnOn=!b.classList.contains('on');for(let o=sel*8;o<sel*8+8;o++){const m=Object.assign({},loop.mv[o]||{});if(turnOn)m[k]=1;else delete m[k];loop.mv[o]=m}delete latched[k]}
    draw();paint()});
  $('#ltools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||!loop)return;const t=b.dataset.t;snapLoop();
    if(t==='lead'){loop.im=loop.im.map(x=>x?{bs:x.bs||[0,0,0,0],rb:null}:x);say('Lead cleared from the loop.')}
    if(t==='moves'){loop.au={};say('Knob moves cleared. The knobs are free again.')}
    if(t==='dbl'){const L=loop.len,cp=a=>{const r=[];for(let o=0;o<L;o++)r[o]=a[o];for(let o=0;o<L;o++)r[o+L]=a[o]?JSON.parse(JSON.stringify(a[o])):a[o];return r};
      loop.ev=loop.ev.concat(loop.ev.map(x=>({o:x.o+L,pad:x.pad})));loop.mv=cp(loop.mv);loop.im=cp(loop.im);
      Object.keys(loop.au||{}).forEach(k=>loop.au[k]=loop.au[k].concat(loop.au[k]));const nb={};Object.keys(loop.brk||{}).forEach(c=>{nb[c]=true;nb[+c+L/8]=true});loop.brk=nb;{const ns={};Object.keys(loop.sr||{}).forEach(c=>{ns[c]=loop.sr[c];ns[+c+L/8]=loop.sr[c]});loop.sr=ns}
      loop.len=L*2;say('The loop is now '+loop.len/16+' bars: change the second half in the editor.');$('#pick').classList.remove('open');setTimeout(loopEditor,30);return}
    draw();paint()});
  $('#lpads').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||sel<0||!loop)return;if(b.dataset.v!==undefined){const o=sel*8,v=+b.dataset.v;snapLoop();loop.ev.filter(x=>x.o>=o&&x.o<o+8).forEach(x=>{if(v)x.f=v;else delete x.f});draw();return}
    const p=+b.dataset.p,o=sel*8;if(p===-2){snapLoop();if(!loop.brk)loop.brk={};if(loop.brk[sel])delete loop.brk[sel];else loop.brk[sel]=true;draw();return}
    const rest=loop.ev.filter(x=>x.o<o||x.o>=o+8);if(p<0&&!rest.length){say('A loop needs at least one chord.');return}
    snapLoop();loop.ev=p<0?rest:rest.concat([{o,pad:p}]);
    /* the next chord change follows the edit */
    if(playing&&qUser===false){queued=-1;qAt=-1;preStarted=false}
    if(sel<nC-1)sel++;draw();paint()});
}
function drawTL(){
  const r=tl.getBoundingClientRect();if(!r.width)return;if(r.width!==tw){const d=Math.min(2,devicePixelRatio||1);tw=r.width;th=r.height;tl.width=tw*d;tl.height=th*d;tx.setTransform(d,0,0,d,0,0)}
  const hot=css('--hot'),rail=css('--rail'),mute=css('--mute'),ink=css('--ink'),red=css('--l1');
  tx.clearRect(0,0,tw,th);tx.font='600 10px IBM Plex Mono, monospace';tx.textBaseline='middle';
  if(rec){const sec=Math.floor(rec.n/ctx.sampleRate),lab=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');if($('#rec').textContent!==lab)$('#rec').textContent=lab}
  if(tlMsg&&performance.now()<tlMsgT){tx.fillStyle=css('--text');tx.fillText(tlMsg,10,th/2);return}
  const cells=(n,cur,frac,labels)=>{const w=(tw-8)/n;for(let i=0;i<n;i++){const x=4+i*w;tx.fillStyle='#20244a';tx.fillRect(x+1,6,w-2,th-12);
      if(i===cur){tx.fillStyle=hot;tx.fillRect(x+1,6,(w-2)*Math.max(.06,frac),th-12)}
      if(labels){tx.fillStyle=i===cur?ink:mute;tx.fillText(labels[i],x+6,th/2+.5)}}};
  if(!playing){tx.fillStyle=mute;tx.fillText('tap a chord or Start',10,th/2);return}
  if(loopSt==='arm'){tx.fillStyle=red;tx.globalAlpha=.5+.5*Math.sin(performance.now()/120);tx.fillText('● recording starts on the next bar',10,th/2);tx.globalAlpha=1;return}
  if(loop&&loopSt!=='off'){
    const n=loop.len,pos=Math.max(0,visStep-loop.start)%n,w=tw-8,bars=n/16;
    for(let i=0;i<bars;i++){tx.fillStyle=rail;tx.fillRect(4+i*w/bars+1,5,w/bars-2,th-10)}
    if(loopSt==='rec'){tx.fillStyle=red;tx.fillRect(5,5,(w-2)*(pos+1)/n,th-10)}
    loop.ev.forEach(e=>{const x=4+w*e.o/n;tx.fillStyle=loopSt==='rec'?ink:hot;tx.fillRect(x+1,5,3,th-10);tx.fillStyle=loopSt==='rec'?ink:css('--text');tx.fillText(String(e.pad+1),x+8,th/2+.5)});
    if(loopSt==='play'){tx.fillStyle=css('--text');tx.fillRect(4+w*pos/n,2,2,th-4)}
    tx.fillStyle=loopSt==='rec'?ink:mute;tx.textAlign='right';tx.fillText(loopSt==='rec'?'● REC':'LOOP',tw-10,th/2+.5);tx.textAlign='left';return}
  cells(4,(visStep%16)>>2,1,null);
  if(queued>=0){tx.fillStyle=css('--text');tx.textAlign='right';tx.fillText('next: '+chordName(queued),tw-10,th/2+.5);tx.textAlign='left'}
}
let lastDraw=0,lastTL=0,xyKey='',uiDirty=false,lastUI=0;
function padFill(){const pd=queued>=0&&queued<6?document.querySelector(`.pad[data-i="${queued}"]`):null;if(!pd||!playing)return;
  const q={bar:16,'2bar':32,beat:4,now:1}[P.quant]||16,len=qAt>=0?Math.max(1,qAt-(pd._q0??visStep)):q,target=qAt>=0?qAt:(Math.floor(visStep/q)+1)*q;
  if(pd._qi!==queued+'|'+qAt){pd._qi=queued+'|'+qAt;pd._q0=visStep}
  pd.style.setProperty('--qf',Math.max(0,Math.min(1,1-(target-visStep)/len)).toFixed(3))}
function draw(){
  requestAnimationFrame(draw);const pn=performance.now();if(pn-lastDraw<(QOS>=3?160:QOS>=1?62:31))return;lastDraw=pn;
  if(pn-lastTL>60){lastTL=pn;drawTL()}
  padFill();
  if(uiDirty&&pn-lastUI>120){uiDirty=false;lastUI=pn;UIR.forEach(f=>f())}
  {const k=P.filt+'|'+P.res+'|'+xyDown+'|'+xyp.clientWidth+'|'+xyp.clientHeight;if(k!==xyKey){xyKey=k;drawXY()}}
  if(!cw)size();
  const live=ctx&&playing,now=ctx?ctx.currentTime:performance.now()/1000,WIN=5,X=t=>cw-(now-t)*cw/WIN-14,Y=m=>chh-6-(Math.min(100,m)-26)/(100-26)*(chh-12);
  while(uiQ.length&&uiQ[0].t<=now)uiQ.shift().f();
  cx.clearRect(0,0,cw,chh);
  cx.strokeStyle='rgba(141,146,186,.08)';cx.lineWidth=1;for(let m=36;m<=96;m+=12){const y=Y(m);cx.beginPath();cx.moveTo(0,y);cx.lineTo(cw,y);cx.stroke()}
  cx.strokeStyle=css('--rail');cx.lineWidth=1;barV.forEach(t=>{const x=X(t);if(x>0){cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,chh);cx.stroke()}});
  const cols=['--l1','--l2','--l3','--l4','--l5','--l6'].map(css);
  const track=(tr,col,w,show,off)=>{
    trAdv(tr,now);const v=show?trVal(tr,now)+off:NaN;tr.hist.push([now,v]);while(tr.hist.length&&tr.hist[0][0]<now-WIN-.2)tr.hist.shift();
    cx.lineJoin='round';cx.lineCap='round';cx.beginPath();let pen=false;
    for(const [t,m] of tr.hist){if(m!==m){pen=false;continue}const x=X(t),y=Y(m);pen?cx.lineTo(x,y):cx.moveTo(x,y);pen=true}
    cx.strokeStyle=col;cx.globalAlpha=.16;cx.lineWidth=w+6;cx.stroke();cx.globalAlpha=1;cx.lineWidth=w;cx.stroke();if(v===v){cx.fillStyle=col;cx.globalAlpha=.25;cx.beginPath();cx.arc(X(now),Y(v),w+6,0,7);cx.fill();cx.globalAlpha=1;cx.beginPath();cx.arc(X(now),Y(v),w+1.5,0,7);cx.fill()}
  };
  if(!live&&!TR.l[0].hist.length){const v=voicing(chordAt(cur)).concat(lowNotes(chordAt(cur),0));TR.l.forEach((tr,i)=>{tr.v0=tr.tg=v[i]})}
  const wob=live?0:1;
  const mu=n=>n?n.gain.value:1;
  track(TR.bass,css('--l3'),4,live&&A.ba&&A.ba.gain.value>.04&&mu(A.muB)>.1,bendV);
  /* SWEEP (in tune): notes slide whole octaves apart, so it stays the same chord; the lowest note stays put. Let go and they slide back. */
  const swT=Math.max(bsT[0],bsL[0],on('oct')?1:0),stg=swT>=.6?2:swT>0?1:0;swS+=(swT-swS)*(swT>swS?.22:.04);if(!swT&&swS<.002)swS=0;
  const rk=IDX.slice().sort((x,y)=>LN[x].midi-LN[y].midi),SWC=[[0,0,0,0,0,0],[0,1200,0,1200,0,1200],[0,1200,1200,1200,1200,2400]][stg];
  rk.forEach((li,r)=>{const c=playing&&!stg&&swS>.5?SWC[r]+[0,1200,1200,1200,1200,2400][r]*swS:SWC[r];
    trl[li]+=(c-trl[li])*(stg?.14:.045);if(Math.abs(c-trl[li])<.5)trl[li]=c;
    const tot=trl[li];
    if(ctx&&Math.abs(tot-lbLast[li])>.4){A.lb[li].offset.setTargetAtTime(tot,ctx.currentTime,.02);lbLast[li]=tot}lbV[li]=tot/100});
  /* a chord line is only drawn while that note can be heard: not when stopped, and not while No chords, Low, Stab gaps or Stagger silence it */
  const chordGain=live&&ctx?A.gate.gain.value*A.cm.gain.value*mu(A.muC)*mu(A.dis)*mu(A.brDk):0,lean=ctx&&A.grv?(A.grv.offset.value+A.scC.offset.value)/100:0;
  TR.l.forEach((tr,i)=>{trAdv(TR.d[i],now);trAdv(TR.f[i],now);const n=LN[i].nodes,heard=live&&n&&chordGain*n.mg.gain.value*n.vg.gain.value>.06&&(!A.fr||A.fr.frequency.value>900),vb=live&&A.lvg?A.lvg[i].gain.value/100*Math.sin(now*6.283*A.lvo[i].frequency.value):0;track(tr,cols[i],i>=4?3.5:2.5,heard,bendV+lbV[i]+lean+vb+(live?trVal(TR.d[i],now)+trVal(TR.f[i],now):0)+wob*Math.sin(now*.7+i*1.7)*.35)});
  /* moves that play their own sound get drawn too */
  const path=(pts,col,w,a)=>{cx.beginPath();let pen=false;for(const [t,m] of pts){if(m!==m||t>now){pen=false;continue}const x=X(t),y=Y(m);pen?cx.lineTo(x,y):cx.moveTo(x,y);pen=true}cx.strokeStyle=col;cx.globalAlpha=a;cx.lineWidth=w;cx.stroke();cx.globalAlpha=1};
  if(live&&mu(A.muC)>.1){
    /* Echo: fading copies of the chord lines, a dotted eighth apart */
    const eg=A.thE?A.thE.gain.value:0;if(eg>.02||echoT>now){if(eg>.02)echoT=now+60/P.bpm*5;const dt=60/P.bpm*.75;
      TR.l.forEach((tr,i)=>{for(let k=1;k<=3;k++)path(tr.hist.map(([t,m])=>[t+dt*k,m]),cols[i],1.5,.32/k)})}
    /* Wash: a soft wide glow around the chord */
    const wg=A.thW?A.thW.gain.value:0;if(wg>.05)TR.l.forEach((tr,i)=>path(tr.hist,cols[i],14,.07*Math.min(1,wg)));
    /* Shimmer: the octave above the top two lines */
    if(on('shim')){const top=IDX.slice().sort((a,b)=>LN[b].midi-LN[a].midi).slice(0,2);top.forEach(i=>path(TR.l[i].hist.map(([t,m])=>[t,m+12]),cols[i],1.5,.45))}
    /* Spark (air): faint high lines above the top of the chord */
    if(air){air.vs.forEach(v=>{const tr=TR.l[v.i];if(tr)path(tr.hist.map(([t,m])=>[t,m+v.o]),'#e8f4ff',1,.28)})}
    /* Breathe: its own long notes spreading out or coming together */
    breV=breV.filter(b=>b.t+b.dur>now-WIN);breV.forEach(b=>b.from.forEach((m0,i)=>{const pts=[],E=b.ev[i];let v=m0,cur=null,j=0;const N=90,dt=b.dur/N;for(let k=0;k<=N;k++){const tt=b.t+dt*k;if(tt>now)break;while(j<E.length&&E[j][0]<=tt)cur=E[j++];if(cur)v+=(cur[1]-v)*(1-Math.exp(-dt/cur[2]));pts.push([tt,v])}path(pts,css('--lead'),2,.85)}));
  }
  /* Build: a rising band while you hold it */
  if(live&&bld.on){const p=Math.min(1,(now-(bld.t0||now))/(4*240/P.bpm)),h=chh*p;const gr=cx.createLinearGradient(0,chh,0,chh-h);gr.addColorStop(0,'rgba(255,179,71,.28)');gr.addColorStop(1,'rgba(255,179,71,0)');cx.fillStyle=gr;cx.fillRect(0,chh-h,cw,h)}
  track(TR.lead,css('--lead'),2,live&&on('counter')&&mu(A.muC)>.1,bendV);
  track(TR.ld,css('--hot'),2.5,live&&A.L&&A.L.a.gain.value>.03&&mu(A.muL)>.1,bendV+(A.stB?A.stB.offset.value/100:0));
  track(TR.rib,css('--text'),3,live&&ribSound,bendV);
  cx.fillStyle=css('--text');arpV=arpV.filter(a=>a.t>now-WIN);
  arpV.forEach(a=>{if(a.t<=now){cx.globalAlpha=.85;cx.fillRect(X(a.t)-1.5,Y(a.m)-1.5,3,3)}});cx.globalAlpha=1;
  /* jazz hands: each note a short bar */
  jzV=jzV.filter(a=>a.t+a.d>now-WIN);cx.fillStyle=css('--l1');jzV.forEach(a=>{if(a.t>now)return;const x0=X(a.t),x1=X(Math.min(now,a.t+a.d));cx.globalAlpha=.9;cx.fillRect(x0,Y(a.m)-1.5,Math.max(3,x1-x0),3)});cx.globalAlpha=1;
  /* drums along the bottom: kick, snare and clap, open hat, perc, hats */
  drumV=drumV.filter(d=>d.t>now-WIN);if(mu(A.muD)>.1)drumV.forEach(d=>{if(d.t>now)return;const x=X(d.t),a=Math.max(.15,1-(now-d.t)/WIN);cx.globalAlpha=a*.8;cx.fillStyle=d.k===0?css('--hot'):d.k===1?css('--l1'):d.k===2?css('--l2'):d.k===3?css('--l4'):css('--mute');const h=[7,5,4,4,2.5][d.k],w=d.k===0?4:2.5;cx.fillRect(x-w/2,chh-2-h,w,h)});cx.globalAlpha=1;
}
build();draw();
/* installed as an app (from GitHub Pages): work offline and pick up new versions by itself */
if('serviceWorker' in navigator&&/github\.io$|localhost/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
/* ---------- first-time tour: a few short cards that point at the parts of the screen ---------- */
const TOUR1=[
  ['Welcome to Gliss','Tap a chord pad to start; tap another and all the notes glide to it. Swipe a pad up or down for a brighter or darker version, left for its borrowed (darker, minor) chord, right to move the bass note.','#pads','jam'],
  ['The picture','Shows every note you hear. Touch it while playing: left-right adds vibrato, up-down tremolo. Vibe ▾ in its corner loads a complete starting point: chords, sounds, beat and bass.','.scoperow','jam'],
  ['Parts','＋ Part then a slot stores the whole jam. Tap a saved part and it takes over at the next bar (watch the 3-2-1). Hold one to name, morph, copy or clear it. The four parts are your song: SONG ▾ names it and saves or loads all of it.','.scnrow','jam'],
  ['Under the pads','Lift moves the key up (hold: down), 1 bar sets how long each chord lasts, Stab picks the stab style, ↶ Undo takes back your last bigger change.','.jrow','jam'],
  ['Moves','Tap to lock a move on, hold to use it only while held. Build: hold, let go to drop. Arp: left half Arp 1, right half Arp 2; hold it to melt the chord into the arp. Beat and bassline: tap Drums or Bass in MUTE. Pedal holds the bass note, Passing adds a passing chord before each change. More has the other moves.','#punchJ','jam'],
  ['Filter and mutes','The big button on the left steps through Filter, Mute and Energy. Filter: drag the pad for darker or brighter. MUTE: tap to mute a part, hold to solo it. ENERGY: one slider for intensity, from Hushed to Peak.','.xyrow','jam'],
  ['Loop your chords','Loop records your chords, moves, the filter pad, Energy and Mutes from the next bar. While it plays, Loop ▾ has overdub, undo, loop B, chain and edit.','#looprow','jam'],
  ['Play: lead and bass','Slide across a strip to play notes that always fit; higher on the strip sounds brighter and, for plucked notes, rings longer. Under each strip: follow the chords or stay in key, and Hits (hold a note, it repeats in rhythm). Rec counts you in with big numbers and ticks, then loops what you play (while stopped, it starts on your first note). Keys sets how many keys a strip has. Sound ▾ has 22 lead sounds; the bass has 16 ready-made presets, from Deep sub to 808 slide.','#pg-play','play'],
  ['Glide','How one chord flows into the next, as a picture. Drag the dot, pick a shape, tap to hear it. Early chords makes every chord land an 8th note early, for more drive.','#gview','glide'],
  ['Sound','Sound, Arp and Advanced settings, with presets like FM keys, Choir, Phonk and Afro dusk. Mix ▾ has Levels, EQ, Space (reverb, delay, texture) and Master (style, glue, tone, meter). If the sound stutters: Advanced › Timing › Steady.','#shsec','shape'],
  ['Beat','Eight kits (try Punchy and Breaks) and fills, a step grid with a second part B, a bass row and a row for your own sample (Sample ▾: record, trim, tune), ready-made patterns, tempo, swing and kick duck. The playing step lights up.','.dgw','drums'],
  ['Keep your music','SONG ▾ on the Jam tab (or Save here) keeps the whole song in four slots or as a file. Export records a WAV or saves a MIDI file of every part. Hold any button while stopped to read what it does.','#expbtn','shape']];


