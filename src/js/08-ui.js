/* ---------- interface ---------- */
/* which pads would sound good next: root moves by a fourth, a step, or simply the next pad in the set */
function suggest(){if(cur>5)return [];const c=SETS[P.set].c,r0=c[cur][0],sc=[];
  for(let i=0;i<6;i++){if(i===cur)continue;const d=((c[i][0]-r0)%12+12)%12;let v={5:3,7:1.5,10:2,2:2,1:1.5,11:1.5,9:1.2,3:1.2,8:1,4:1,0:.8,6:.5}[d]||0;if(i===(cur+1)%6)v+=1.2;sc.push([v,i])}
  sc.sort((a,b)=>b[0]-a[0]);return [sc[0][1],sc[1][1]]}
let lastGlow='',lastBGlow='',echoT=0;
function paint(){const sgs=playing?suggest():[];
  document.querySelectorAll('.pad').forEach((p,i)=>{p.classList.toggle('cur',i===(cur<6?cur:curPad));p.classList.toggle('queued',i===queued);p.classList.toggle('queued2',i===queue2);p.classList.toggle('sug',sgs.includes(i));p.querySelector('b').textContent=chordName(i);{const x=pdx(i);p.classList.toggle('brw',!!(x&&x.b));p.classList.toggle('sls',!!(x&&x.s))}p.classList.toggle('fup',flav(i)>0);p.classList.toggle('fdn',flav(i)<0)});
  $('#now').textContent=chordName(cur);$('#next').textContent=queued>=0?'next: '+chordName(queued):'';
  $('#setbtn').textContent=SETS[P.set].n+' ▾';{const nar=innerWidth<440;$('#lbars').textContent=loop&&loopSt!=='off'?(odub?'● '+(nar?'Dub':'Overdub'):(nar?'Dub':'Overdub')):P.lbars+' bars'}$('#lbars').classList.toggle('on',!!(loop&&odub));$('#loop').textContent=loopSt==='off'?'Loop':loopSt==='play'?(odub?'● ':'')+(chain?chain:'Loop '+'AB'[lslot])+(pendSlot>=0?' → '+'AB'[pendSlot]:'')+' ▾':(clearArm?'Sure?':'Cancel');$('#loop').classList.toggle('odub',!!(odub&&loopSt==='play'));$('#loop').classList.toggle('arm',!!clearArm);{const lab=$('#lab');lab.hidden=true;lab.innerHTML=chain?chain.split('').map((n,i)=>`<span class="${i===ci?'cur':''} ${pendSlot>=0&&i===(ci+1)%chain.length?'pend':''}">${n}</span>`).join(''):['A','B'].map((n,i)=>`<span class="${i===lslot?'cur':''} ${i===pendSlot?'pend':''}">${n}</span>`).join('')}$('#undo').hidden=true;$('#lbars').hidden=!!(loop&&loopSt!=='off');$('#loop').classList.toggle('on',loopSt!=='off');
  {const l=leadLad(),root=poolRoot,tri=poolTri,
    key=l.join()+'|'+root+'|'+tri.join();$('#lead').style.setProperty('--n',l.length);
    /* chord-tone glow: the root of the chord that's playing glows warm, its 3rd and 5th softly, so you can see where to land */
    if(key!==lastGlow){lastGlow=key;$('#lglow').innerHTML=l.map(m=>`<i class="${m%12===root?'r':tri.includes(m%12)?'t':''}"><em>${NOTE[m%12]}</em></i>`).join('')}}
  $('#beaton').textContent=on('beat')?'Beat is on':'Beat is off';$('#beaton').classList.toggle('on',on('beat'));
  const pl=playing&&!fading;$('#play').textContent=innerWidth<400?(pl?'■':'▶'):(pl?'■ Stop':'▶ Play');$('#play').setAttribute('aria-label',pl?'Stop':'Play');if($('#rec'))$('#rec').textContent=rec?'● REC':'Rec';$('#play').setAttribute('aria-label',pl?'Stop':'Play');$('#play').classList.toggle('on',!pl);$('#play').classList.toggle('stop',pl);
  $('#arrbtn').textContent=(ARR.find(a=>a[0]===P.arr)||ARR[0])[1]+'  ▾';{const o=CYC.srhy[1].find(x=>x[0]===P.srhy)||CYC.srhy[1][0];recLabels();
  document.querySelectorAll('#mini button').forEach((x,i)=>{x.textContent=chordName(i);x.classList.toggle('cur',i===cur&&playing);x.classList.toggle('queued',i===queued)});
  {const nm=(k,p)=>(CYC[k][1].find(q=>String(q[0])===String(P[k]))||CYC[k][1][0])[1];{const b=$('#bpreb');if(b)b.textContent=(P.bpre==='off'||!on('bass')?'Bass off':BPRE[P.bpre]?BPRE[P.bpre][0]:'Preset')+' ▾'}const lb=(id,cap,val,on)=>{const b=$('#'+id);if(!b)return;b.innerHTML='<small>'+cap+'</small>'+val;b.classList.toggle('on',!!on)};['lfol','bfol'].forEach(k=>lb(k+'b','NOTES',P[k]==='key'?'key only':'chords',P[k]==='key'));['lrep','brep'].forEach(k=>lb(k+'b','REPEAT',nm(k),P[k]!=='off'));lb('scoopb','ORNAMENT',{off:'off',lead:'scoop',all:'scoop all',jazz:'jazz'}[P.scoop]||'off',P.scoop!=='off');
    lb('respb','VOICE',{off:'off',counter:'counter',echo:'echo',mirror:'mirror',harm:'harmony',answer:'answer'}[P.resp]||'off',P.resp!=='off');
    lb('strum2','STRUM',P.astrum==='on'?'on':'off',P.astrum==='on');
    lb('bdiveb','DIVE',P.bdive==='on'?'on':'off',P.bdive==='on');lb('lkeysb','KEYS',['many','medium','few'][+P.lzoom||0],false);lb('bkeysb','KEYS',['many','medium','few'][+P.bzoom||0],false);$('#lsndb').textContent=(LEADS[P.lead]||['Lead'])[0]+' ▾';{const lp=document.getElementById('lsndp');if(lp)lp.textContent=(LEADS[P.lead]||['Lead'])[0]+' ›'}
    const bl=bassLadZ(),ch=chordAt(cur),br=(P.key+ch[0])%12,bt=Q[ch[1]][1].filter(x=>x>=3&&x<=8).map(x=>(br+x)%12),bk=bl.join()+'|'+br;$('#bassr').style.setProperty('--n',bl.length);
    if(bk!==lastBGlow){lastBGlow=bk;$('#bglow').innerHTML=bl.map(m=>`<i class="${m%12===br?'r':bt.includes(m%12)?'t':''}"><em>${NOTE[m%12]}</em></i>`).join('')}}$('#lift').textContent=liftPend>0?'Key ↑…':liftPend<0?'Key ↓…':'Key ↑';$('#lift').classList.toggle('on',!!liftPend);$('#qbtn').textContent=({bar:'1 bar','2bar':'2 bars',beat:'Beat',now:'Now'}[P.quant]||'1 bar')+' ▾';$('#srbtn').textContent='Stab '+({'8':'8ths',off:'Offbt',dot:'Sync','16':'16ths','4':'4ths',tres:'3-3-2',skank:'Skank',larp:'Line arp',lrnd:'Line rnd',fpump:'Pump',fwob:'Wobble',fgate:'Gate',fsweep:'Sweep',dbl:'Doubles',ffade:'Fade',fswell:'Swell',fbreath:'Breath',fdub:'Dub',fstep:'Steps',fdbl:'Dbl filt'}[P.srhy]||o[1].split(' ')[0])+' ▾';0}
  document.querySelectorAll('.pb').forEach(b=>{const k=b.dataset.k;b.classList.toggle('on',!!latched[k]||!!held[k]||!!shots[k]);b.classList.toggle('lock',!!latched[k]);b.classList.toggle('lp',!!loopOn[k]&&!latched[k]&&!held[k]);b.classList.toggle('hold',!!held[k])});
  {const bu=document.querySelector('.pb[data-k=build]');if(bu){bu.classList.toggle('on',bld.on||bld.rel);bu.classList.toggle('hold',bld.on)}document.querySelectorAll('.pad').forEach((p,i)=>{if(bld.pad===i)p.classList.add('queued')})}
  {const ab=document.querySelector('.pb[data-k=arp]');if(ab){const a1=on('arp'),a2=on('arp2');(ab.querySelector('b')||ab).textContent='ARP';let pl=ab.querySelector('.a12');if(!pl){pl=document.createElement('span');pl.className='a12';pl.innerHTML='<i>1</i><i>2</i>';ab.appendChild(pl)}pl.children[0].classList.toggle('on',a1);pl.children[1].classList.toggle('on',a2);ab.classList.toggle('on',a1||a2)}}
  {const bb=document.querySelector('.pb[data-k=beat]');if(bb)(bb.querySelector('b')||bb).textContent=on('beat')&&P.blite?'LIGHT':'BEAT'}
  document.querySelectorAll('#mgrid button').forEach(x=>{const k=x.dataset.m,pk={d:'beat',b:'bass'}[k],idle=!!pk&&!on(pk);x.classList.toggle('mute',(!!MUTE[k]||idle)&&!SOLO);x.classList.toggle('solo',SOLO===k);x.classList.toggle('off',!!SOLO&&SOLO!==k);x.querySelector('small').textContent=SOLO===k?'solo · hold: off':idle&&!SOLO?'off · tap: on':MUTE[k]&&!SOLO?'muted':'hold: solo'});
  {const mb=document.querySelector('#xyt [data-v=mute]');if(mb)mb.parentElement.classList.toggle('dot',Object.values(MUTE).some(Boolean)||!!SOLO)}
  document.querySelectorAll('.mrow .mb').forEach(x=>{const k=x.dataset.m;x.classList.toggle('mute',!!MUTE[k]&&!SOLO);x.classList.toggle('solo',SOLO===k)});
  document.querySelectorAll('#scn button').forEach(x=>{const i=+x.dataset.i;x.classList.toggle('has',!!SC[i]);x.classList.toggle('cur',curScene===i);x.classList.toggle('pend',pendScene===i)});scnLabels();
  document.querySelectorAll('.pad').forEach((p,i)=>p.style.setProperty('--pull',P.grav!=='off'&&playing?pullOf(cur,i).toFixed(2):0));
  {const ub=$('#gundo');if(ub){ub.classList.toggle('empty',!UNDO.length);ub.textContent=innerWidth<400?'↶':'↶ Undo'}}
  {const mb=$('#moreb');if(mb){const n=PUNCH.filter(x=>!MAINP.includes(x[0])&&!['arp2','beat','bass'].includes(x[0])&&on(x[0])).length+Object.values(MUTE).filter(Boolean).length+(SOLO?1:0);mb.querySelector('b').textContent=n?'MORE · '+n:'MORE';mb.classList.toggle('lit',n>0)}}
  document.querySelectorAll('.hvt button').forEach(t=>{const g=+t.dataset.t;t.classList.toggle('lit',PUNCH.some(x=>x[3]===g&&on(x[0])))});
}
function tapPad(i){
  if(!playing){cur=i;start();return}
  if(bld.on||bld.rel){bld.pad=bld.pad===i?-1:i;say(bld.pad>=0?'Drops on '+chordName(i)+'.':'Drops on the chord that plays.');paint();return}
  /* two chords in one bar: tap a second pad while one is waiting; the first lands on the bar, the second half a bar later.
     Tap a waiting pad again to take it back. */
  if(queued>=0&&qUser&&i===queue2){queue2=-1;paint();return}
  if(queued>=0&&qUser&&i===queued&&i!==cur){if(queue2>=0){queued=queue2;queue2=-1}else{queued=preStarted?cur:-1;if(queued<0)qUser=false}qAt=-1;preStarted=false;paint();return}
  if(queued>=0&&qUser&&i!==queued){queue2=i;
    if(odub&&loop&&loopSt==='play'&&loop.ev.length){const rel=((step-loop.start)%loop.len+loop.len)%loop.len,o=(Math.floor(rel/16)*16+8)%loop.len;snapLoop();loop.ev=loop.ev.filter(x=>x.o!==o);loop.ev.push({o,pad:i})}
    paint();return}
  qUser=true;queue2=-1;qF=null;
  const late=(P.quant==='bar'&&(visStep%16)<2||P.quant==='2bar'&&(visStep%32)<2)&&!first&&i!==cur;
  /* while a loop plays, a tapped chord queues like always and lands on the next bar; only in Overdub does it also
     replace the chord in the current slot of the loop */
  if(loop&&loopSt==='play'&&loop.ev.length&&!odub&&!window._lpHint){window._lpHint=1;say('Your chord lands on the next bar; the loop carries on after it. To change the loop itself: Loop ▾ › Overdub.')}
  if(odub&&loop&&loopSt==='play'&&loop.ev.length){const rel=((step-loop.start)%loop.len+loop.len)%loop.len;
    snapLoop();let e=loop.ev.filter(x=>x.o<=rel).sort((a,b)=>b.o-a.o)[0]||loop.ev.slice().sort((a,b)=>b.o-a.o)[0];e.pad=i;delete e.f}
  if(i===cur&&queued>=0){queued=preStarted?cur:-1;qAt=-1;preStarted=false}
  else{queued=i;qAuto=false;qAt=late?step:-1;preStarted=false;
    /* gravity: the lines already lean towards the chord you chose, more when it is a strong next chord */
    if(P.grav!=='off'&&A.grv&&ctx){const a=chordAt(cur),b=chordAt(i),iv=((P.key+b[0])-(P.key+a[0])+24)%12,dir=iv===0?0:iv<=6?1:-1,pl=pullOf(cur,i),t=ctx.currentTime;hold(A.grv.offset,t);A.grv.offset.setTargetAtTime(dir*(14+pl*30),t,.35)}}
  paint();
}
function punchChange(k){
  if(!ctx)return;const t=ctx.currentTime;
  /* pedal: the bass holds the note it has now while the chords move on above it */
  if(k==='pedal'){const pOn=on('pedal');if(pOn&&pedalLo==null){const ch=chordAt(cur);pedalPc=(P.key+ch[0])%12;pedalLo=LN[5].midi}else if(!pOn){pedalPc=null;pedalLo=null}
    if(playing&&queued<0){queued=cur;qAt=step;preStarted=false}}if(k==='borrow'&&playing&&queued<0){queued=cur;qAuto=false;qAt=Math.ceil((step+1)/4)*4;preStarted=false;linDone=true}if(k==='bass')lowBusSet(t);
  if(k==='smear'||k==='close'||k==='low'||k==='shim'||k==='nochd'||k==='soft')momentsApply();
  if(k==='frz')freezeSync(t);
}
function build(){
  const lc=['--l1','--l2','--l3','--l4','--lead','--hot'];
  $('#pads').innerHTML=SETS[0].c.map((_,i)=>`<button class="pad" data-i="${i}" style="--c:var(${lc[i]})"><span>${i+1}</span><b></b><em class="up">▲</em><em class="dn">▼</em><em class="lt">◀</em><em class="rt">▶</em><i class="pl"></i></button>`).join('');
  /* tap = change chord on the bar; hold = passing chord; swipe up/down = brighter/darker; slide onto another pad = glide by hand */
  document.querySelectorAll('.pad').forEach(p=>{
    let g=null;
    p.addEventListener('pointerdown',e=>{e.preventDefault();buzz(8);try{p.setPointerCapture(e.pointerId)}catch(x){}
      const i=+p.dataset.i;clearTimeout(p._h);
      /* long-press: edit this pad's chord */
      p._h=setTimeout(()=>{if(g)g.mode='none';buzz(20);padEdit(i)},600);
      if(!playing){tapPad(i);return}
      g={i,x:e.clientX,y:e.clientY,mode:'tap'};
      });
    p.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
      g.dx=dx;g.dy=dy;
      if(Math.hypot(dx,dy)>12)clearTimeout(p._h);
      /* live hint while swiping: the arrow you are heading for lights up */
      const vert=Math.abs(dy)>26&&Math.abs(dy)>Math.abs(dx)*1.3&&g.mode==='tap';p.classList.toggle('pvup',vert&&dy<0);p.classList.toggle('pvdn',vert&&dy>0);const hor=Math.abs(dx)>26&&Math.abs(dx)>Math.abs(dy)*1.3&&g.mode==='tap';p.classList.toggle('pvl',hor&&dx<0);p.classList.toggle('pvr',hor&&dx>0);
      });
    const up=e=>{clearTimeout(p._h);if(!g)return;let m=g.mode;
      /* a swipe is decided when the finger lifts: mostly up or down, and still on the same pad */
      p.classList.remove('pvup','pvdn','pvl','pvr');
      /* a swipe: mostly up or down. It sets the brighter or darker chord and plays it */
      const pu=padUnder(e);
      /* sideways on the same pad: left = borrowed chord on/off, right = bass note root → 3rd → 5th */
      if(m==='tap'&&Math.abs(g.dx||0)>26&&Math.abs(g.dx)>Math.abs(g.dy||0)*1.3){
        snapAll('pad '+(g.i+1),true);P.padx=P.padx||{};const a=P.padx[P.set]||(P.padx[P.set]=[null,null,null,null,null,null]),x=a[g.i]||(a[g.i]={b:0,s:0});
        if(g.dx<0){x.b=x.b?0:1;say((x.b?'Borrowed: ':'Back to normal: ')+chordName(g.i))}else{x.s=(x.s+1)%3;say(['Bass on the root: ','Bass on the 3rd: ','Bass on the 5th: '][x.s]+chordName(g.i))}
        if(!x.b&&!x.s)a[g.i]=null;save();buzz(12);
        if(g.i===cur&&playing){queued=-1;qAt=-1;preStarted=false;commit(ctx.currentTime+.02,cur,0)}
        paint();g=null;return}
      if(m==='tap'&&Math.abs(g.dy||0)>26&&Math.abs(g.dy)>Math.abs(g.dx||0)*1.3){
        const a=FLV[P.set]||(FLV[P.set]=[0,0,0,0,0,0]);a[g.i]=Math.max(-1,Math.min(1,a[g.i]+(g.dy<0?1:-1)));
        if(g.i===cur&&playing){queued=-1;qAt=-1;preStarted=false;commit(ctx.currentTime+.02,cur,0)}
        paint();g=null;return}
      if(m==='tap'&&padUnder(e)!==g.i&&padUnder(e)>=0&&g.i!==cur)m='none';
      if(m==='tap')tapPad(g.i);else if(m==='pass'&&playing){queued=g.ret;qAt=step;preStarted=false;paint()}g=null};
    p.addEventListener('pointerup',up);p.addEventListener('pointercancel',up);
  });
  const useSet=i=>{P.set=i;save();if(playing){queued=cur;qAuto=false;qAt=-1;preStarted=false}paint()};
  /* chord set picker: one tap on the set name above the pads */
  const setName=c=>c.map(([r,q])=>NOTE[(P.key+r)%12]+Q[q][0]).join(' · ');
  const openSets=()=>{
    $('#pbox').innerHTML='<h2>Chord set<button class="chip" id="pclose">Done</button></h2><div class="setl cmp">'+SETS.map((st,i)=>`<button data-i="${i}" class="${i===P.set?'on':''}"><b>${st.n}</b><small>${setName(st.c)}</small></button>`).join('')+
      '</div><div class="opt"><div>Edit your own sets</div><div class="seg" id="myed">'+[0,1,2,3].map(k=>`<button data-k="${k}">✎ My set ${k+1}</button>`).join('')+'</div></div><div class="opt"><div>Key</div><div class="seg" id="pkey">'+NOTE.map((n,i)=>`<button data-v="${i}" class="${i===P.key?'on':''}">${n}</button>`).join('')+'</div></div>';
    $('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
    $('#pbox .setl').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;useSet(+x.dataset.i);$('#pick').classList.remove('open')});
    $('#pkey').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;P.key=+x.dataset.v;save();if(playing){queued=cur;qAt=-1;preStarted=false}UIR.forEach(f=>f());openSets();paint()});
    $('#myed').addEventListener('click',e=>{const x=e.target.closest('button');if(x)editSet(+x.dataset.k)});
  };
  /* edit one of your own sets: a note and a chord type for each pad; ▶ plays that pad */
  const editSet=k=>{const si=MYSET0+k,st=SETS[si];useSet(si);
    const opts=(arr,v)=>arr.map(([val,lab])=>`<option value="${val}" ${val==v?'selected':''}>${lab}</option>`).join('');
    const QL=Object.keys(Q).map(q=>[q,Q[q][0]]);
    $('#pbox').innerHTML='<h2>'+st.n+'<button class="chip" id="pclose">Done</button></h2><div class="opt"><div>Pick a note and a chord type for each pad. ▶ plays it.</div></div><div class="erows">'+
      st.c.map(([r,q],i)=>`<div class="erow"><b>${i+1}</b><select data-i="${i}" data-f="r">${opts(NOTE.map((n,j)=>[j,n]),(P.key+r)%12)}</select><select data-i="${i}" data-f="q">${opts(QL,q)}</select><button class="chip" data-play="${i}">▶</button></div>`).join('')+
      '</div><div class="opt"><div>Fill with a ready-made set, then change what you like</div><div class="seg" id="efill">'+FILLS.map((f,i)=>`<button data-f="${i}">${f[0]}</button>`).join('')+'</div><select id="ecopy" style="margin-top:6px"><option value="">…or copy a built-in set</option>'+SETS.slice(0,MYSET0).map((x,i)=>`<option value="${i}">${x.n}</option>`).join('')+'</select></div>';
    $('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
    const changed=i=>{saveMySets();if(playing&&(i===undefined||i===cur)){queued=cur;qAuto=false;qAt=-1;preStarted=false}UIR.forEach(f=>f());paint()};
    $('#pbox .erows').addEventListener('change',e=>{const x=e.target;if(x.tagName!=='SELECT')return;const i=+x.dataset.i;
      if(x.dataset.f==='r')st.c[i]=[(+x.value-P.key+12)%12,st.c[i][1]];else st.c[i]=[st.c[i][0],x.value];changed(i)});
    $('#pbox .erows').addEventListener('click',e=>{const x=e.target.closest('[data-play]');if(x){if(!playing)start();tapPad(+x.dataset.play)}});
    $('#efill').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.c=FILLS[+b.dataset.f][1].map(x=>x.slice());changed();editSet(k);say('Filled with '+FILLS[+b.dataset.f][0]+'.')});
    $('#ecopy').addEventListener('change',e=>{if(e.target.value==='')return;st.c=SETS[+e.target.value].c.map(x=>x.slice());changed();editSet(k)});
  };
  $('#setbtn').addEventListener('click',openSets);
  const prow=(lab,gi)=>`<div class="mgrp"><div class="mgl" style="color:var(${['--l3','--l4','--l2'][gi]})">${lab}</div><div class="mgg">`+PUNCH.filter(x=>x[3]===gi&&!MAINP.includes(x[0])&&!['arp2','beat','bass'].includes(x[0])).map(([k,n,c])=>`<button class="pb" data-k="${k}" style="--c:var(${c})">${n}</button>`).join('')+'</div></div>';
  /* the Jam page shows the eight moves you use most; the rest live under More */
  const IC=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`,
    ICON={oct:'<path d="M12 20V5M6 11l6-6 6 6M5 20h14"/>',pedal:'<path d="M4 18h16M7 18V9M12 18V6M17 18v-5"/>',borrow:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',turn:'<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/>',build:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',echo:'<path d="M5 9v6M10 6v12M15 8v8M20 10v4"/>',frz:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
      bloomb:'<path d="M12 3v7M12 14v7M8.5 6.5L12 3l3.5 3.5M8.5 17.5L12 21l3.5-3.5"/>',arp:'<path d="M4 18h4v-4h4v-4h4V6h4"/>',beat:'<circle cx="6" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="18" cy="12" r="2.2"/>',
      stab:'<path d="M4 12h3M10.5 12h3M17 12h3" stroke-width="4"/>',wash:'<path d="M3 15c3-4 6 4 9 0s6 4 9 0M3 9c3-4 6 4 9 0s6 4 9 0"/>',jazz:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',more:'<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3.5"/>'};
  $('#punchJ').innerHTML='<div class="pgrid">'+MAINP.map(k=>{const x=PUNCH.find(q=>q[0]===k);return `<button class="pb big" data-k="${k}" style="--c:var(${x[2]})">${IC(ICON[k])}<b>${{turn:'PASSING',oct:'OCTAVE'}[k]||x[1]}</b></button>`}).join('')+
    `<button class="pb big more" id="moreb" style="--c:var(--l2)">${IC(ICON.more)}<b>MORE</b></button></div>`;
  $('#morep').innerHTML='<div class="mhd"><span>More moves <small>tap to lock, hold to use while held</small></span><button class="chip" id="morex">Done</button></div>'+prow('ADD',0)+prow('HOLD',1)+prow('VARY',2)+'<div class="mgrp"><div class="mgl" style="color:var(--hot)">SONG <small>one shot, lands on the next bar</small></div><div class="mgg">'+[['riser','RISER'],['sweep','SWEEP'],['stopb','STOP'],['varyb','VARY'],['endb','END']].map(([k,n])=>`<button class="pb tb" data-tr="${k}" style="--c:var(--hot)">${n}</button>`).join('')+'</div></div>';
  {let mt=0,mh=false;$('#morep').addEventListener('pointerdown',e=>{const x=e.target.closest('.mb');if(!x)return;mh=false;clearTimeout(mt);mt=setTimeout(()=>{mh=true;const k=x.dataset.m;SOLO=SOLO===k?null:k;applyMute();paint();buzz(15);say(SOLO?'Solo '+x.textContent.toLowerCase()+'.':'Solo off.')},420)});
    $('#morep').addEventListener('pointerup',e=>{clearTimeout(mt);const x=e.target.closest('.mb');if(!x||mh)return;const k=x.dataset.m;mTap=performance.now();MUTE[k]=MUTE[k]?0:1;applyMute();paint()})}
  const moreOpen=o=>{const m=$('#morep');m.hidden=!o;if(o){const ph=m.parentElement.clientHeight,h=m.offsetHeight;m.style.top=Math.max(0,Math.min($('#punchJ').offsetTop-8,ph-h-4))+'px'}$('#moreb').classList.toggle('on',o)};
  $('#moreb').addEventListener('click',()=>moreOpen($('#morep').hidden));$('#morex').addEventListener('click',()=>moreOpen(false));
  /* clear feedback: a button flashes when pressed, pulses while held, and Echo / Wash show their tail fading out */
  const pr=e=>{const b=e.target.closest('.pb');if(b)b.classList.add('press')},rl=()=>document.querySelectorAll('.pb.press').forEach(b=>b.classList.remove('press'));
  ['#punchJ','#morep'].forEach(q=>$(q).addEventListener('pointerdown',pr));addEventListener('pointerup',rl);addEventListener('pointercancel',rl);

  document.querySelectorAll('.pb').forEach(b=>{
    const k=b.dataset.k;let t0=0;if(!k)return;
    if(k==='echo'||k==='wash'){let t0=0;const open=e=>{e.preventDefault();if(!ctx||!playing)return;const t=ctx.currentTime,G=k==='echo'?A.thE.gain:A.thW.gain;t0=t;b.classList.add('on','hold');b.classList.remove('tail');
        if(k==='echo'){const dt=60/P.bpm*.75;A.thEL.delayTime.setTargetAtTime(dt,t,.01);A.thER.delayTime.setTargetAtTime(dt,t,.01)}hold(G,t);G.setTargetAtTime(k==='echo'?.9:1.3,t,.015)};
      const close=()=>{if(!b.classList.contains('hold'))return;b.classList.remove('on','hold');b.style.setProperty('--tl',(k==='echo'?60/P.bpm*5:3.2)+'s');void b.offsetWidth;b.classList.add('tail');clearTimeout(b._tl);b._tl=setTimeout(()=>b.classList.remove('tail'),(k==='echo'?60/P.bpm*5:3.2)*1000);if(!ctx)return;const G=k==='echo'?A.thE.gain:A.thW.gain,tc=Math.max(ctx.currentTime,t0+60/P.bpm);hold(G,ctx.currentTime);G.setTargetAtTime(0,tc,.04)};
      b.addEventListener('pointerdown',open);b.addEventListener('pointerup',close);b.addEventListener('pointercancel',close);return}
    if(k==='build'){b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}buildStart()});const up=()=>buildEnd();b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);return}
    if(k==='arp'){let dt=0;b.addEventListener('pointerdown',e=>{const r=b.getBoundingClientRect();arpSide=e.clientX>r.left+r.width/2?2:1;clearTimeout(dt);dt=setTimeout(()=>{if(!ctx||!playing)return;dissolve=true;const t=ctx.currentTime;hold(A.dis.gain,t);A.dis.gain.setTargetAtTime(0,t,.12);b.classList.add('hold');say('Dissolve: the chord melts into its arp. Let go to bring it back.')},320)});
      ['pointerup','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>{clearTimeout(dt);if(dissolve){dissolve=false;b.classList.remove('hold');if(ctx){const t=ctx.currentTime;hold(A.dis.gain,t);A.dis.gain.setTargetAtTime(1,t,.3)}}}))}
    if(k==='beat'){let ft=0;b.addEventListener('pointerdown',()=>{clearTimeout(ft);ft=setTimeout(()=>{fillGo();b.classList.add('hold');say('Fill into the next bar.')},380)});['pointerup','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>{clearTimeout(ft);b.classList.remove('hold')}))}
    if(k==='bloomb'){let nx='div';b.addEventListener('pointerdown',e=>{e.preventDefault();bloomShot(nx);nx=nx==='div'?'conv':'div'});return}
    b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}if(odub&&loop&&loopSt==='play'&&!(k in odState)){odState[k]=on(k);delete latched[k]}held[k]=true;t0=performance.now();punchChange(k);paint()});
    const up=()=>{if(!held[k])return;held[k]=false;if(performance.now()-t0<230){if(odub&&loop&&loopSt==='play'&&k in odState)odState[k]=!odState[k];
      else if(k==='arp'){const kk=arpSide===2?'arp2':'arp';if(latched[kk])delete latched[kk];else latched[kk]=true;punchChange('arp');punchChange('arp2');save();say((latched.arp&&latched.arp2?'Arp 1 + Arp 2':latched.arp2?'Arp 2':latched.arp?'Arp 1':'Arp off')+'. Left half: Arp 1, right half: Arp 2.')}
      else if(k==='beat'){if(!on('beat')){latched.beat=true;P.blite=false}else if(!P.blite){P.blite=true;if(!latched.beat&&loopOn.beat){}else latched.beat=true}else{P.blite=false;delete latched.beat}save();say(on('beat')?(P.blite?'Light beat.':'Full beat.'):'Beat off.')}
      else latched[k]=!latched[k]}punchChange(k);paint()};
    b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
  });
  $('#bends').innerHTML='<div style="display:flex;gap:6px"><div class="bs" id="lead" style="--c:var(--text);flex:1;min-width:0"><div class="glow" id="lglow"></div><span>LEAD: slide to play · up = brighter, longer</span></div></div>';
  [['#hook',()=>hook],['#hookb',()=>hookB]].forEach(([q,gH])=>{const hb=$(q);let ht=0,lg=false;
    hb.addEventListener('pointerdown',()=>{lg=false;ht=setTimeout(()=>{lg=true;buzz(20);recMenu(gH())},500)});
    ['pointerup','pointercancel','pointerleave'].forEach(ev=>hb.addEventListener(ev,()=>clearTimeout(ht)));
    hb.addEventListener('click',()=>{if(lg){lg=false;return}hookTap(gH())})});
  const showOct=()=>{const o=P.loct||0;$('#loct').textContent='Oct '+(o>0?'+1':o<0?'−1':'0');$('#loct').classList.toggle('on',!!o)};
  $('#loct').addEventListener('click',()=>{P.loct={0:12,12:-12,'-12':0}[P.loct||0];save();showOct();paint()});showOct();
  const DRUMK=['kit','fill'];$('#cyc').innerHTML=Object.keys(CYC).filter(k=>!DRUMK.includes(k)).map(k=>`<button id="cy-${k}"></button>`).join('');$('#cycD').innerHTML=DRUMK.map(k=>`<button id="cy-${k}"></button>`).join('');
  /* Shape options in three sections, one shown at a time */
  const SEC={sound:['Sound',['preset','snd']],arp:['Arp',['asnd','apat','arate','aoct','aacc','agate','achance']],arp2:['Arp 2',['a2snd','a2pat','a2rate','a2oct']],adv:['Advanced',['ftype','ens','tape','vce','uni','eco','lat','msync','msoff']]};
  const showSec=()=>{$('#shsec').innerHTML=Object.keys(SEC).map(k=>`<button class="chip ${P.shsec===k?'on':''}" data-s="${k}">${SEC[k][0]}</button>`).join('');
    Object.keys(CYC).forEach(k=>{const el=$('#cy-'+k);if(el&&!['kit','fill'].includes(k))el.hidden=!SEC[P.shsec][1].includes(k)})};
  {const oc=()=>{const c=$('#cyc');if(c)c.classList.toggle('one',[...c.children].filter(b=>!b.hidden).length<=3)};setInterval(oc,400);setTimeout(oc,50)}
  $('#shsec').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;P.shsec=x.dataset.s;save();showSec()});
  setTimeout(showSec,0);
  Object.keys(CYC).forEach(k=>{const el=$('#cy-'+k),[lab,opts]=CYC[k],show=()=>{const o=opts.find(x=>String(x[0])===String(P[k]))||opts[0];el.innerHTML='<small>'+lab+'</small>'+o[1]};
    el.addEventListener('click',()=>{
      $('#pbox').innerHTML='<h2>'+lab[0]+lab.slice(1).toLowerCase()+'<button class="chip" id="pclose">Close</button></h2><div class="seg">'+opts.map(([v,n])=>`<button data-v="${v}" class="${String(P[k])===String(v)?'on':''}">${n}</button>`).join('')+'</div>';
      if(k==='srhy'){$('#pbox').insertAdjacentHTML('beforeend',`<div class="opt"><label for="sl2"><span>Stab length (plucked styles)</span> <output id="sl2o">${Math.round((P.slen??.35)*100)}</output></label><input type="range" id="sl2" min="0" max="1" step=".01" value="${P.slen??.35}"></div>`);$('#sl2').addEventListener('input',e=>{P.slen=+e.target.value;$('#sl2o').textContent=Math.round(P.slen*100);save()})}
      if(k==='preset'){$('#pbox').insertAdjacentHTML('beforeend','<div class="opt"><div>Save the sound you have now as your own preset</div><div class="seg" id="mysv">'+[1,2,3,4].map(i=>`<button data-i="${i}">${MYP[i-1]?'Save over My ':'Save as My '}${i}</button>`).join('')+'</div></div>');
        $('#mysv').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;const i=+x.dataset.i,ex={};MYX.forEach(q=>ex[q]=P[q]);MYP[i-1]={snd:snapSnd(),ex,lv:P.mxL};
          try{localStorage.setItem('gliss-mypre',JSON.stringify(MYP))}catch(er){}myPresetsIn();PLV['my'+i]=P.mxL;const L=CYC.preset[1];if(!L.find(o=>o[0]==='my'+i))L.push(['my'+i,'My preset '+i]);
          P.preset='my'+i;save();UIR.forEach(f=>f());$('#pick').classList.remove('open');say('Saved as My preset '+i+'.')})}
      $('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
      $('#pbox .seg').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;snapAll(lab.toLowerCase());P[k]=typeof P[k]==='number'?+x.dataset.v:x.dataset.v==='true'?true:x.dataset.v==='false'?false:x.dataset.v;show();if(k==='bpre'){applyBpre(P.bpre);UIR.forEach(f=>f());paint()}
        if(k==='preset'){const pr=PRESETS[P.preset];if(pr){applySnd(pr[1]);P.mxL=PLV[P.preset]??.5;applyMacros();if(pr[2]){Object.assign(P,pr[2]);if(pr[3]){Object.keys(latched).forEach(x=>delete latched[x]);pr[3].forEach(x=>latched[x]=true);if(latched.counter){delete latched.counter;P.resp='counter'}}applyMotion();applyMacros();applyDetune();momentsApply()}setTimeout(()=>UIR.forEach(f=>f()),0);if(loop&&loopSt==='play')loop.snd=snapSnd()}}else if(SK.includes(k)){P.preset='custom';UIR.forEach(f=>f())}
        if(k==='gridp')P.grid=mkGrid(P.gridp);if(k==='ens'||k==='tape'||k==='ftype')applyFx();if(k==='msync')midiSync();if(k==='lat'){save();try{sessionStorage.setItem('gliss-carry',JSON.stringify({play:playing,d:window.songData()}))}catch(e){}say('Switching timing… your jam comes back.');setTimeout(()=>location.reload(),350)}if(k==='eco'){applyFx();buildLines();say(ecoOn()?'Eco mode is on: lighter on the phone.':'Full quality.')}if(loop&&loopSt==='play'&&SK.includes(k))loop.snd=snapSnd();if(k==='asnd')applyArpSnd();if(k==='vce'&&playing){queued=cur;qAuto=false;qAt=-1;preStarted=false}if(k==='uni')buildLines();if(k==='snd')applySound();if(k==='lead')applyLead();if(k==='tremr')applyVT();if(k==='lcol'&&ctx){setChord(cur);paint()}if(['key','aoct','creg','lmove'].includes(k)&&playing){queued=cur;qAuto=false;qAt=-1;preStarted=false}
        save();paint();$('#pick').classList.remove('open')});
    });show();UIR.push(show)});
  $('#pick').addEventListener('click',e=>{if(e.target.id==='pick')$('#pick').classList.remove('open')});
  {const el=$('#lead');let last=-1;
    let rc=null,y0=0;const bassM_=()=>false;const go=e=>{const r=rc;if(!r||r.width<4)return;const x=Math.max(0,Math.min(.999,(e.clientX-r.left)/r.width)),bm=bassM_(),l=bm?bassLad():leadLad(),sg=Math.floor(x*l.length);
      if(bm){bassLive=x;if(sg!==last){el.style.setProperty('--b',(sg+1)/l.length);bassPlay(l[sg],gridT(),last>=0);last=sg}return}
      ribYv=Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height));ribLive=x;if(sg!==last){el.style.setProperty('--b',(sg+1)/l.length);repLN=l[sg];ribDownT=gridT();strumNote(l[sg],ribDownT,last>=0);last=sg;holdVib()}
      /* up and down = tone: top is the full sound, lower down gets darker */
      if(ctx&&A.ltone){const y=Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height)),base=500*Math.pow(32,P.ltone??1);A.ltone.frequency.setTargetAtTime(Math.max(250,base*Math.pow(40,Math.min(0,y-.8)/.8)),ctx.currentTime,.02);el.style.setProperty('--y',y.toFixed(3));el.style.setProperty('--yo',.35)}};
    /* keep your finger still on a note and a gentle vibrato fades in, like a singer */
    let vt=0;const holdVib=()=>{clearTimeout(vt);vt=setTimeout(()=>{if(ribLive===null||!ctx)return;const t=ctx.currentTime;
      if(P.lead==='bell'||P.lead==='harp'){if(A.svVib)A.svVib.gain.setTargetAtTime(16,t,.35)}
      else{const d=LEADS[P.lead][1];if(d)A.L.vg.gain.setTargetAtTime(Math.max(d.vib,24),t,.35)}},380)};
    el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(x){}if(!ctx)init();if(ctx.state!=='running')ctx.resume();rc=el.getBoundingClientRect();y0=e.clientY;go(e);if(hook.wait&&!playing)recFirstGo(hook)});
    el.addEventListener('pointermove',e=>{if(ribLive!==null||bassLive!==null)go(e)});
    const up=()=>{clearTimeout(vt);const wasB=bassLive!==null;ribLive=null;bassLive=null;last=-1;el.style.setProperty('--b',0);if(ctx){if(wasB){if(bassSeg<0)bassStop(ctx.currentTime)}else strumEnd(ctx.currentTime);applyLeadFx()}el.style.setProperty('--yo',0)};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}
  /* the bass ribbon: the bassline plays your notes, chord tones only; slide up while holding to bend */
  {const el=$('#bassr');let last=-1,rc=null;const go=e=>{if(!rc||rc.width<4)return;const x=Math.max(0,Math.min(.999,(e.clientX-rc.left)/rc.width)),l=bassLadZ(),sg=Math.floor(x*l.length);bassLive=x;
      /* up and down = tone: the middle is your normal sound, up is brighter, down is darker */
      {const y=Math.max(0,Math.min(1,1-(e.clientY-rc.top)/rc.height));bYm=Math.pow(4,(y-.5)*2);el.style.setProperty('--y',y.toFixed(3));el.style.setProperty('--yo',.35);if(ctx&&A.bf)A.bf.frequency.setTargetAtTime(bCut(),ctx.currentTime,.02)}
      if(sg!==last){el.style.setProperty('--b',(sg+1)/l.length);bassNote=l[sg];bassDownT=gridT();bassPlay(l[sg],bassDownT,last>=0);last=sg}};
    el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(x){}if(!ctx)init();if(ctx.state!=='running')ctx.resume();rc=el.getBoundingClientRect();go(e);if(hookB.wait&&!playing)recFirstGo(hookB)});
    el.addEventListener('pointermove',e=>{if(bassLive!==null)go(e)});
    const up=()=>{bassLive=null;last=-1;el.style.setProperty('--b',0);bYm=1;el.style.setProperty('--yo',0);if(ctx){applyBass();if(bassSeg<0)bassStop(ctx.currentTime)}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
  /* the chords on the Play page: one tap, same as the big pads */
  $('#mini').innerHTML=IDX.map(i=>`<button data-i="${i}"></button>`).join('');
  $('#mini').addEventListener('pointerdown',e=>{const x=e.target.closest('button');if(!x)return;e.preventDefault();buzz(8);tapPad(+x.dataset.i)});
  const cy=(k,el,lab)=>{const o=CYC[k][1],i=o.findIndex(q=>String(q[0])===String(P[k]));P[k]=o[(i+1)%o.length][0];save();UIR.forEach(f=>f());paint()};
  $('#scoopb').addEventListener('click',()=>cy('scoop'));['lfol','bfol','lrep','brep'].forEach(k=>$('#'+k+'b').addEventListener('click',()=>{snapAll('play options',true);cy(k)}));$('#respb').addEventListener('click',()=>cy('resp'));$('#bdiveb').addEventListener('click',()=>cy('bdive'));$('#bpreb').addEventListener('click',()=>$('#cy-bpre').click());
  $('#strum2').addEventListener('click',()=>strumToggle());$('#lsndb').addEventListener('click',()=>$('#cy-lead').click());$('#lsndp').addEventListener('click',e=>{e.stopPropagation();$('#cy-lead').click()});
  $('#loop').addEventListener('click',()=>{if(loopSt==='play'){loopMenu();return}if(loopSt!=='off'){if(!clearArm){clearArm=setTimeout(()=>{clearArm=0;paint()},2500);paint();return}clearTimeout(clearArm);clearArm=0;snapAll('clearing the loop');clearLoop();lbank[lslot]=null;undoSt=[]}else{if(!playing)start();loopSt='arm'}paint()});
  {const lb=$('#lab');let ht=0;lb._long=false;
    lb.addEventListener('pointerdown',()=>{lb._long=false;ht=setTimeout(()=>{lb._long=true;buzz(15);openChain()},550)});
    ['pointerup','pointercancel','pointerleave'].forEach(ev=>lb.addEventListener(ev,()=>clearTimeout(ht)))}
  const openChain=()=>{const CH=[['','Off: switch by hand'],['AABA','A A B A'],['ABAB','A B A B'],['AAAB','A A A B'],['AABB','A A B B'],['ABBB','A B B B']];
    $('#pbox').innerHTML='<h2>Loop chain<button class="chip" id="pclose">Close</button></h2><div class="opt"><div>The loops play in this order by themselves, one full loop per letter. Record both A and B first.</div></div><div class="seg">'+
      CH.map(([v,n])=>`<button data-v="${v}" class="${chain===v?'on':''}">${n}</button>`).join('')+'</div>';
    $('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
    $('#pbox .seg').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;chain=x.dataset.v;ci=Math.max(0,chain.indexOf('AB'[lslot]));pendSlot=-1;
      $('#pick').classList.remove('open');say(chain?'Chain '+chain.split('').join(' ')+(lbank[1-lslot]||!loop?'.':' – record loop '+'AB'[1-lslot]+' too.'):'Chain off.');paint()})};
  $('#lab').addEventListener('click',()=>{if($('#lab')._long){$('#lab')._long=false;return}if(loopSt==='rec'||loopSt==='arm'){say('Wait until the loop has recorded.');return}
    pendSlot=pendSlot>=0?-1:1-lslot;if(pendSlot>=0){if(!playing)start();say(lbank[pendSlot]?'Loop '+'AB'[pendSlot]+' at the next bar.':'Loop '+'AB'[pendSlot]+' is empty: it records from the next bar.')}paint()});
  /* the loop menu: everything for the playing loop in one place */
  const loopMenu=()=>{let clr=false;const other='AB'[1-lslot];
    const draw=()=>{$('#pbox').innerHTML=`<h2>Loop ${'AB'[lslot]}${chain?' · chain '+chain:''}<button class="chip" id="pclose">Done</button></h2><div class="lmenu">`+
      `<button class="chip ${odub?'on':''}" data-a="odub">${odub?'● Overdub is on':'Overdub'}<small>Add buttons, lead and knob moves</small></button>`+
      `<button class="chip" data-a="undo" ${undoSt.length?'':'disabled'}>↶ Undo<small>Take back the last change</small></button>`+
      `<button class="chip ${pendSlot>=0?'on':''}" data-a="ab">${lbank[1-lslot]?'Go to loop '+other:'Record loop '+other}<small>${pendSlot>=0?'Waiting for the next bar · tap to cancel':'Switches at the next bar'}</small></button>`+
      `<button class="chip ${chain?'on':''}" data-a="chain">Chain ${chain?chain.split('').join(' '):'…'}<small>Play A and B in an order by itself</small></button>`+
      `<button class="chip" data-a="edit">Edit loop<small>Chords, variations, layers, breaks</small></button>`+`<button class="chip ${P.lvar!==false?'on':''}" data-a="lvar">Repeats: ${P.lvar!==false?'vary a little':'stay the same'}<small>Vary: small changes every few passes</small></button>`+
      
      `<button class="chip danger ${clr?'on':''}" data-a="clear">${clr?'Tap again to clear':'Clear loop '+'AB'[lslot]}<small>Removes this loop</small></button></div>`;
      $('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'))};
    draw();$('#pick').classList.add('open');
    $('#pbox').onclick=e=>{const b=e.target.closest('.lmenu button');if(!b||b.disabled)return;const a=b.dataset.a,close=()=>{$('#pick').classList.remove('open');$('#pbox').onclick=null};
      if(a==='lvar'){P.lvar=P.lvar===false;save();draw();return}
      if(a==='odub'){odub=!odub;odState={};if(odub)snapLoop();close()}
      else if(a==='undo'){const u=undoSt.pop();if(u&&loop){loop.ev=u.ev;loop.mv=u.mv;loop.im=u.im;loop.au=u.au;loop.brk=u.brk;loop.sr=u.sr||{};if(u.len)loop.len=u.len;say('Undone.')}draw()}
      else if(a==='ab'){pendSlot=pendSlot>=0?-1:1-lslot;if(pendSlot>=0)say(lbank[pendSlot]?'Loop '+other+' at the next bar.':'Loop '+other+' records from the next bar.');close()}
      else if(a==='chain'){close();openChain()}
      else if(a==='edit'){close();loopEditor()}
      else if(a==='midi'){saveMidi();close()}
      else if(a==='clear'){if(!clr){clr=true;draw();return}snapAll('clearing the loop');clearLoop();lbank[lslot]=null;undoSt=[];if(chain&&!lbank[1-lslot])chain='';close()}
      paint()}};
  $('#undo').addEventListener('click',()=>{const u=undoSt.pop();if(u&&loop){loop.ev=u.ev;loop.mv=u.mv;loop.im=u.im;loop.au=u.au;loop.brk=u.brk;loop.sr=u.sr||{};if(u.len)loop.len=u.len;say('Undone.')}paint()});
  const TRX=['4','8','8t','16'];
  const fd=pg=>FADERS.filter(x=>x[2]===pg).map(([k,n,,mn=0,mx=1,st=.01])=>`<div class="fd"><label for="f-${k}">${n}</label><input type="range" id="f-${k}" min="${mn}" max="${mx}" step="${st}" value="${P[k]}"><output id="o-${k}"></output></div>`).join('');
  $('#fadersS').innerHTML=fd('S');$('#fadersD').innerHTML=fd('D');$('#fadersG').innerHTML=fd('G');$('#fadersLp').innerHTML=fd('LP');$('#fadersLq').innerHTML=fd('LQ');$('#fadersBp').innerHTML=fd('BP');
  /* Bloom only works on Motion's pulse: dimmed while Motion is Still */
  window.bloomDim=()=>{const f=$('#f-bloom');if(!f)return;const d=f.closest('.fd');d.style.opacity=P.mot<.12?.45:1;const o=$('#o-bloom');if(o)o.textContent=P.mot<.12?'needs Motion':P.bloom<.08?'Off':P.bloom<.35?'Subtle':P.bloom<.7?'Wide':'Huge'};
  FADERS.forEach(([k,,,mn=0,mx=1])=>{const el=$('#f-'+k);if(!el)return;const show=()=>{if(k==='tremx')P.tremx=Math.max(0,TRX.indexOf(P.tremr||'8'));el.value=P[k];el.style.setProperty('--p',(P[k]-mn)/(mx-mn)*100+'%');const f=90*Math.pow(200,P.filt);
      $('#o-'+k).textContent=k==='tremx'?['1/4','1/8','1/8 trip','1/16'][P.tremx]:k==='vibr'?P.vibr.toFixed(1)+' Hz':k==='blfs'||k==='llfs'?lfoLabel(k):k==='glide'?glideSec().toFixed(2)+' s':k==='mot'?(P.mot<.12?'Still':P.mot<.5?'Gentle':P.mot<.8?'Flow':'Wild'):k==='bloom'?(P.mot<.12?'needs Motion':P.bloom<.08?'Off':P.bloom<.35?'Subtle':P.bloom<.7?'Wide':'Huge'):k==='bpm'?P.bpm+' bpm':k==='filt'?(f<1000?Math.round(f)+'Hz':(f/1000).toFixed(1)+'k'):Math.round(P[k]*100)};
    el.addEventListener('input',()=>{P[k]=+el.value;if(k==='tremx'){P.tremr=TRX[P.tremx];applyVT()}fTouch[k]=performance.now();if(k==='drv'&&loop&&loopSt==='play')loop.snd=snapSnd();if(k==='mot'){applyMotion();bloomDim()}if(['blfs','blfd','llfs','llfd'].includes(k))lfoApply();show();applyMacros();save();if(FADERS.find(x=>x[0]===k)[2]==='G')drawGlideAll()});show();UIR.push(show)});bloomDim();UIR.push(bloomDim);
  document.querySelectorAll('.tabs .chip').forEach(tb=>tb.addEventListener('click',()=>{document.querySelectorAll('.tabs .chip').forEach(x=>x.classList.toggle('on',x===tb));
    ['jam','play','glide','shape','drums'].forEach(n=>$('#pg-'+n).hidden=tb.dataset.pg!==n);cw=0;tw=0;if(tb.dataset.pg==='glide')requestAnimationFrame(drawGlideAll)}));
  $('#rec').addEventListener('click',recToggle);
  $('#beaton').addEventListener('click',()=>{latched.beat=!latched.beat;if(!playing&&latched.beat)start();paint()});
  $('#lbars').addEventListener('click',()=>{if(loop&&loopSt!=='off'){odub=!odub;odState={};if(odub)snapLoop()}else{P.lbars={2:4,4:8,8:16,16:2}[P.lbars]||4;save()}paint()});
  $('#srbtn').addEventListener('click',()=>$('#cy-srhy').click());$('#gundo').addEventListener('click',undoAll);
  window.strumToggle=(()=>{P.astrum=P.astrum==='on'?'off':'on';save();if(loop&&loopSt==='play')loop.snd=snapSnd();UIR.forEach(f=>f());paint();say(P.astrum==='on'?'Strum on: a harp run on every chord change.':'Strum off.')});
  {const lb=$('#lift');let ht=0,longDone=false;
    lb.addEventListener('pointerdown',()=>{longDone=false;ht=setTimeout(()=>{longDone=true;liftPend=liftPend<0?0:-2;if(!playing)start();buzz(15);say(liftPend?'Down a step at the next bar.':'Cancelled.');paint()},550)});
    ['pointerup','pointercancel','pointerleave'].forEach(ev=>lb.addEventListener(ev,()=>clearTimeout(ht)));
    lb.addEventListener('click',()=>{if(longDone){longDone=false;return}liftPend=liftPend>0?0:2;if(!playing)start();say(liftPend?'Up a step to '+NOTE[(P.key+2)%12]+' at the next bar.':'Cancelled.');paint()})}
  $('#arrbtn').addEventListener('click',()=>{
    $('#pbox').innerHTML='<h2>Arrive<button class="chip" id="pclose">Close</button></h2><div class="opt"><div>How the notes travel to each new chord</div></div><div class="seg">'+ARR.map(([v,n])=>`<button data-v="${v}" class="${P.arr===v?'on':''}">${n}</button>`).join('')+'</div>';
    $('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
    $('#pbox .seg').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;P.arr=x.dataset.v;save();paint();$('#pick').classList.remove('open')})});
  $('#box').innerHTML='<h2>Help<button class="chip" id="close">Done</button></h2><div class="opt"><button class="chip" id="qstart">Start a jam…</button><button class="chip on" id="instH" hidden>⬇ Install as app</button><button class="chip" id="retour" style="justify-self:start">Short tour (12 steps)</button><button class="chip" id="retour2" style="justify-self:start">Long tour (38 steps)</button></div><div class="opt"><div>Performance <button class="chip" id="perfr" style="height:24px;padding:0 8px;font-size:10px;margin-left:6px">Reset</button></div><div id="perf" style="font-size:11.5px;line-height:1.5;color:var(--mute)"></div></div><div class="opt"><button class="chip on" id="fguide">📖 Full guide</button><div>Everything Gliss can do, chapter by chapter, with a few recipes to try.</div></div><div class="opt"><div>Screen</div><div class="seg" id="oledseg"><button data-v="off">Normal</button><button data-v="on">True black (saves battery on OLED screens)</button></div></div><div class="opt"><div>Quick: tap a move to lock it, hold it to use it only while held. Hold any button while stopped to read what it does.</div></div><div class="opt"><div style="color:var(--mute);font-size:11px">Gliss © 2026 Superrated · free for noncommercial use under the PolyForm Noncommercial License 1.0.0 (polyformproject.org/licenses/noncommercial/1.0.0).</div></div>'+TUNE.map(([lab,k,type,a,b2,c])=>type==='grid'?`<div class="opt"><div>${lab}</div><div class="seg" id="gpre"><button data-v="four">4 on the floor</button><button data-v="break">Break</button><button data-v="half">Half-time</button><button data-v="clear">Clear</button></div><div class="dg" id="dg"></div></div>`:type==='range'
    ?`<div class="opt"><label for="t-${k}"><span>${lab}</span><output id="to-${k}"></output></label><input type="range" id="t-${k}" min="${a}" max="${b2}" step="${c}" value="${P[k]}"></div>`
    :`<div class="opt"><div>${lab}</div><div class="seg" data-k="${k}">${a.map(([v,n])=>`<button data-v="${v}">${n}</button>`).join('')}</div></div>`).join('');
  TUNE.forEach(([lab,k,type,a,b2])=>{
    if(type==='grid')return;
    if(type==='range'){const el=$('#t-'+k),show=()=>{el.style.setProperty('--p',(P[k]-a)/(b2-a)*100+'%');$('#to-'+k).textContent=k==='bpm'?P[k]+' bpm':Math.round(P[k]*100)};
      el.addEventListener('input',()=>{P[k]=+el.value;show();applyMacros();save()});show()}
    else{const seg=document.querySelector(`.seg[data-k="${k}"]`),show=()=>seg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.v===String(P[k])));
      seg.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;P[k]=typeof P[k]==='number'?+x.dataset.v:x.dataset.v==='true'?true:x.dataset.v==='false'?false:x.dataset.v;show();save();
        if(k==='wave'||k==='uni')buildLines();
        if((k==='key'||k==='aoct'||k==='creg'||k==='lead')&&playing){queued=cur;qAuto=false;qAt=-1;preStarted=false}
        paint()});show()}
  });
  const EG=()=>{if(P.gedit==='B'){if(!P.gridB)P.gridB=fixGrid(JSON.parse(JSON.stringify(P.grid)));return P.gridB}return P.grid};
  window.redrawGrid=()=>drawGrid();let gHalf=0;const drawGrid=()=>{const G=EG(),nar=false,IX=nar?[0,1,2,3,4,5,6,7].map(i=>i+gHalf*8):[...Array(16).keys()];$('#dg').classList.toggle('half',nar);$('#ghalf').textContent=gHalf?'9–16 ▸':'1–8 ▸';$('#dg').innerHTML=[['k','KICK','Kick'],['s','SNARE','Snare'],['h','HAT','Hat'],['o','OPEN','Open hat'],['c','CLAP','Clap'],['p','PERC','Perc'],['m','SMP','Your sample'],['b','BASS','Bass']].map(([r,n,nm])=>`<b class="dgl${r==='b'?' dgb':''}" title="${nm}">${n}</b>`+IX.map(i=>[(G[r]||[])[i]||0,i]).map(([v,i])=>`<button data-r="${r}" data-i="${i}" class="${v?'on':''}${r==='b'&&v?' bv'+v:''}${r!=='b'&&v>1?' dv'+v:''}${i%4===0?' q':''}" aria-label="${nm} step ${i+1}${r!=='b'&&v?', '+['','normal','accent','soft'][v]:''}">${r==='b'&&v?['','R','5','8'][v]:r!=='b'&&v===2?'!':''}</button>`).join('')).join('');
    $('#gpreb').textContent='Pattern '+(P.gedit==='B'?'B':'A')+' ▾';document.querySelectorAll('#gab button').forEach(x=>x.classList.toggle('on',x.dataset.v===P.gedit));$('#bvarb').textContent={'0':'B: off','4':'B: 4th bar','2':'B: 2nd bar'}[P.bvar]};
  $('#gab').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;P.gedit=x.dataset.v;if(P.gedit==='B'&&P.bvar==='0')P.bvar='4';save();drawGrid()});
  $('#gpreb').addEventListener('click',()=>{const r=$('#gprer');r.hidden=!r.hidden;$('#gpreb').classList.toggle('on',!r.hidden)});$('#gpre').addEventListener('click',()=>{$('#gprer').hidden=true;$('#gpreb').classList.remove('on')});
  $('#ghalf').addEventListener('click',()=>{gHalf=1-gHalf;drawGrid()});addEventListener('resize',()=>drawGrid());
  $('#bvarb').addEventListener('click',()=>{P.bvar={'0':'4','4':'2','2':'0'}[P.bvar];save();drawGrid()});
  $('#dg').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;snapAll('beat edits',true);const r=x.dataset.r,i=+x.dataset.i,G=fixGrid(EG());G[r][i]=(G[r][i]+1)%4;if(r==='m'&&!SMP.raw&&G.m[i]===1)say('No sample yet: tap Sample ▾ to record one.');if(r==='b'&&G.b.some(v=>v)&&P.bpat!=='grid'){P.bpat='grid';UIR.forEach(f=>f());say('Bassline now plays your bass row.')}save();drawGrid()});
  $('#gpre').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;snapAll('the beat pattern');const ng=mkGrid(x.dataset.v),G=EG();ng.b=G.b.slice();if(P.gedit==='B')P.gridB=ng;else P.grid=ng;drawGrid();save()});
  drawGrid();
  $('#close').addEventListener('click',()=>$('#sheet').classList.remove('open'));
  $('#retour').addEventListener('click',()=>window.startTour());$('#retour2').addEventListener('click',()=>window.startTour(true));
  setTimeout(()=>{if(canInstall())$('#instH').hidden=false},0);window.addEventListener('beforeinstallprompt',()=>setTimeout(()=>{$('#instH').hidden=!canInstall()},0));$('#instH').addEventListener('click',()=>{$('#sheet').classList.remove('open');window.doInstall()});
  $('#qstart').addEventListener('click',()=>{$('#sheet').classList.remove('open');quickStart()});
  $('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')$('#sheet').classList.remove('open')});
  /* drum feel: a few controls that make the kit sound played */
  $('#dfeel').addEventListener('click',()=>{const pc=v=>Math.round(v*100),st=v=>(v>0?'+':'')+(v*5).toFixed(1)+' st',FM={dhum:pc,dkt:st,dkl:pc,dcr:pc,drm:pc};
    const sl=(k,n,mn=0,mx=1,s=.01)=>`<label class="mx"><span>${n}</span><input type="range" min="${mn}" max="${mx}" step="${s}" value="${P[k]??0}" data-k="${k}"><output>${FM[k](P[k]??0)}</output></label>`;
    const seg=(k,n,o)=>`<div class="mxs"><span>${n}</span><div class="seg" data-k="${k}">`+o.map(([v,l])=>`<button data-v="${v}" class="${String(P[k])===v?'on':''}">${l}</button>`).join('')+'</div></div>';
    $('#pbox').innerHTML='<h2>Drum feel<button class="chip" id="pclose">Done</button></h2><div class="mixl">'+sl('dhum','Human feel')+seg('dghost','Ghost notes',[['off','Off'],['on','On']])+sl('dkt','Kick tune',-1,1,.02)+sl('dkl','Kick length')+seg('dsl','Snare layer',[['kit','Kit'],['off','None'],['clap','Clap'],['rim','Rim']])+sl('dcr','Crunch')+sl('drm','Room')+'</div><div class="opt"><div>Human feel loosens timing and loudness. Ghost notes add quiet snare taps. Crunch drives the drums harder; Room puts snare and clap in a small space.</div></div>';
    $('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
    $('#pbox').oninput=e=>{const x=e.target,k=x.dataset&&x.dataset.k;if(!FM[k])return;P[k]=+x.value;x.nextElementSibling.textContent=FM[k](P[k]);applyDrum();save()};
    $('#pbox').querySelectorAll('.mxs .seg').forEach(sg=>sg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;P[sg.dataset.k]=b.dataset.v;sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));save()}));
    $('#pick').classList.add('open')});
  /* mixer: one level per layer */
  $('#mixbtn').addEventListener('click',()=>{const CH=[['vol','Volume (all)'],['chd','Chords'],['mxA','Arps'],['mxL','Lead'],['mxR','Bass'],['mxC','Second voice'],['mxS','Sparkle'],['mxJ','Jazz answer'],['dvol','Drums']];
    const sl=(k,n,mn=0,mx=1,st=.01,fmt=v=>Math.round(v*100))=>`<label class="mx"><span>${n}</span><input type="range" min="${mn}" max="${mx}" step="${st}" value="${P[k]??0}" data-k="${k}" data-f="${fmt===undefined?'':''}"><output>${fmt(P[k]??0)}</output></label>`;
    const seg=(k,n,o)=>`<div class="mxs"><span>${n}</span><div class="seg" data-k="${k}">`+o.map(([v,l])=>`<button data-v="${v}" class="${String(P[k])===v?'on':''}">${l}</button>`).join('')+'</div></div>';
    const cut=v=>Math.round(20*Math.pow(20,v))+' Hz',br=v=>(v>0?'+':'')+Math.round(v*9)+' dB',tdb=v=>(v>0?'+':'')+Math.round(v*6)+' dB';
    const T={lv:'<div class="opt"><div>50 is the normal level for each layer.</div></div><div class="mixl">'+CH.map(([k,n])=>sl(k,n)).join('')+'</div>',
      eq:'<div class="opt"><div>Low cut removes rumble and mud under a part; Bright lifts or softens its top.</div></div><div class="mixl">'+[['C','Chords'],['L','Lead'],['A','Arp']].map(([k,n])=>sl('eq'+k+'l',n+' low cut',0,1,.01,cut)+sl('eq'+k+'b',n+' bright',-1,1,.05,br)).join('')+'</div>',
      sp:seg('rvb','Reverb',[['room','Room'],['hall','Hall'],['plate','Plate'],['cath','Cathedral']])+seg('dlyt','Delay',[['ping','Ping-pong'],['tape','Tape'],['dub','Dub'],['slap','Slap']])+seg('tex','Texture',[['off','Off'],['vinyl','Vinyl'],['tape','Tape hiss'],['rain','Rain'],['air','Air']])+'<div class="mixl">'+sl('texv','Texture level')+sl('space','Chord reverb (Space)')+'</div>',
      ms:seg('mst','Master style',[['clean','Clean'],['warm','Warm'],['punchy','Punchy'],['loud','Loud']])+'<div class="mixl">'+sl('glue','Glue')+sl('mlo','Tone: low',-1,1,.05,tdb)+sl('mhi','Tone: high',-1,1,.05,tdb)+sl('width','Chord width')+'</div>'+seg('lomono','Low end',[['on','Mono (tight)'],['off','Stereo']])+'<div class="opt"><div id="mmeter" style="font-size:11.5px;line-height:1.35;color:var(--mute)">Press Play to see the levels.</div></div>',
      mt:'<div class="opt"><div>How your mix measures up. Integrated loudness counts from when you open this tab (or Reset). <a id="pmrst" style="color:var(--hot);cursor:pointer">Reset</a></div></div><div id="pmeter" class="pmeter">Press Play to measure.</div>'};
    const draw=tab=>{$('#pbox').innerHTML='<h2>Mixer & master<button class="chip" id="pclose">Done</button></h2><div class="seg mxt">'+[['lv','Levels'],['eq','EQ'],['sp','Space'],['ms','Master'],['mt','Meter']].map(([k,n])=>`<button data-t="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')+'</div>'+T[tab];
      if(tab==='mt')pmReset();$('#pclose').addEventListener('click',()=>{$('#pick').classList.remove('open');UIR.forEach(f=>f())});
      $('#pbox .mxt').addEventListener('click',e=>{const b=e.target.closest('button');if(b){Object.assign(T,{});draw(b.dataset.t)}});
      $('#pbox').oninput=e=>{const x=e.target;if(!x.dataset||!x.dataset.k)return;const k=x.dataset.k;P[k]=+x.value;const o=x.nextElementSibling;o.textContent=k.startsWith('eq')&&k.endsWith('l')?cut(P[k]):k.startsWith('eq')?br(P[k]):k==='mlo'||k==='mhi'?tdb(P[k]):Math.round(P[k]*100);fTouch[k]=performance.now();applyMacros();if(k==='mlo'||k==='mhi')applyFx();save()};
      $('#pbox').querySelectorAll('.mxs .seg').forEach(sg=>sg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;snapAll('mix settings',true);const k=sg.dataset.k;P[k]=b.dataset.v;sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));applyFx();applyMacros();save()}))};
    draw('lv');$('#pick').classList.add('open')});
  /* export: WAV recording, the loop as MIDI, and the whole song as a .gliss file to keep or open on another device */
  $('#qbtn').addEventListener('click',()=>{P.quant=P.quant==='2bar'?'bar':'2bar';save();UIR.forEach(f=>f());paint();say(P.quant==='2bar'?'Chords change every 2 bars.':'Chords change every bar.')});
  $('#expbtn').addEventListener('click',()=>{
    $('#pbox').innerHTML='<h2>Export<button class="chip" id="pclose">Done</button></h2><div class="lmenu">'+
      `<button class="chip" data-a="wav">${$('#rec').classList.contains('on')?'■ Stop recording':'● Record WAV'}<small>Records what you hear; tap again to stop and save</small></button>`+
      `<button class="chip" data-a="stems">${stemRec?'■ Stop stems':'● Record stems'}<small>Drums, bass, chords, lead, arps, effects and the mix, each as its own WAV in one zip (60 s max)</small></button>`+
      `<button class="chip" data-a="midi">MIDI file<small>Chords, low notes, lead, lead and bass loops, bassline and drums, each on its own track</small></button>`+
      `<button class="chip" data-a="save">Save song file<small>The whole song as a .gliss file</small></button>`+
      `<button class="chip" data-a="open">Open song file<small>Load a .gliss file</small></button></div><div class="mxs"><span>WAV loudness</span><div class="seg" id="wtgt">${[['played','As played'],['stream','Streaming −14'],['loud','Loud −9']].map(([v,n])=>`<button data-v="${v}" class="${(P.wtgt||'played')===v?'on':''}">${n}</button>`).join('')}</div></div><input type="file" id="gfile" accept=".gliss,.json,application/json" hidden>`;
    $('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
    $('#wtgt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;P.wtgt=b.dataset.v;save();document.querySelectorAll('#wtgt button').forEach(x=>x.classList.toggle('on',x===b))});
    $('#gfile').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{let m=null;try{m=JSON.parse(t)}catch(x){}
      if(!m||!window.songLoad(m.song?m:m.data||m,'Opened '+f.name+'.'))say('That file is not a Gliss song.');$('#pick').classList.remove('open')})});
    $('#pbox .lmenu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;
      if(a==='wav'){$('#pick').classList.remove('open');if(stemRec)stemToggle();else $('#rec').click()}
      else if(a==='stems'){$('#pick').classList.remove('open');stemToggle()}
      else if(a==='midi'){saveMidi();$('#pick').classList.remove('open')}
      else if(a==='open'){$('#pick').classList.remove('open');songFileIn()}
      else if(a==='save'){songFileOut();
        $('#pick').classList.remove('open')}})});
  $('#tune').addEventListener('click',()=>{document.querySelectorAll('#oledseg button').forEach(x=>x.classList.toggle('on',x.dataset.v===(P.oled||'off')));$('#sheet').classList.add('open')});$('#fguide').addEventListener('click',()=>{$('#sheet').classList.remove('open');guide()});
  /* tap tempo: tap in time, the last few taps set the tempo */
  {let taps=[];$('#tap').addEventListener('click',()=>{const n=performance.now();taps=taps.filter(x=>n-x<2500);taps.push(n);
    if(taps.length>1){const d=(taps[taps.length-1]-taps[0])/(taps.length-1);P.bpm=Math.round(Math.max(60,Math.min(180,60000/d)));applyMacros();UIR.forEach(f=>f());save()}
    $('#tap').textContent=taps.length>1?P.bpm+' bpm':'Tap…';clearTimeout($('#tap')._t);$('#tap')._t=setTimeout(()=>$('#tap').textContent='Tap tempo',2600)})}
  /* Save / load: a list of four slots, each with clear Save and Load buttons and a summary of what is in it */
  {const KEY='gliss-mem',rd=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}},wr=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
    const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
    const summary=m=>{const q=m.P,on=(m.lat||[]).map(k=>(PUNCH.find(p=>p[0]===k)||[,k])[1].toLowerCase()).slice(0,4).join(', ');
      return (SETS[q.set]||SETS[0]).n+' · '+NOTE[q.key]+' · '+q.bpm+' bpm · '+(SOUNDS[q.snd]||SOUNDS.saw)[0]+(m.song?((m.song.bank[0]&&m.song.bank[1])?' · loops A+B':(m.song.bank[0]||m.song.bank[1])?' · loop':'')+(m.song.chain?' · '+m.song.chain:'')+(m.song.hook?' · lead loop':'')+(m.song.hookB?' · bass loop':'')+(m.song.hsl&&m.song.hsl.bank.filter(Boolean).length+(m.song.hsb?m.song.hsb.bank.filter(Boolean).length:0)?' · A/B':'')+(m.song.scenes&&m.song.scenes.some(Boolean)?' · parts':''):m.loop?' · loop':'')+(on?' · '+on:'')};
    const songData=()=>({P:JSON.parse(JSON.stringify(P)),lat:Object.keys(latched).filter(k=>latched[k]),flv:JSON.parse(JSON.stringify(FLV)),cur,when:Date.now(),
      loop:null,song:(()=>{const pk=x=>x?{len:x.len,ev:x.ev,mv:x.mv,im:x.im,au:x.au||{},brk:x.brk||{},snd:x.snd||null,mev:x.mev||null,mu0:x.mu0||null}:null,bank=[lbank[0],lbank[1]];
        bank[lslot]=loop&&loopSt==='play'?loop:lbank[lslot];const hk=h=>h.st==='play'||h.st==='dub'?{len:h.len,rb:h.rb.slice(0,h.len),full:!!h.full,auto:!!h.auto}:null;return{bank:bank.map(pk),lslot,chain,hook:hk(hook),hookB:hk(hookB),hsl:{slot:hsL.slot,bank:hsL.bank.map(x=>x&&{len:x.len,rb:x.rb.slice(0,x.len)})},hsb:{slot:hsB.slot,bank:hsB.bank.map(x=>x&&{len:x.len,rb:x.rb.slice(0,x.len)})},scenes:JSON.parse(JSON.stringify(SC)),mute:Object.assign({},MUTE),solo:SOLO}})()});
    const store=i=>{const a=rd();a[i]=songData();wr(a);say('Saved in slot '+(i+1)+'.')};
    const load=i=>songLoad(rd()[i],'Loaded slot '+(i+1)+'.');
    const songLoad=(m,msg)=>{if(!m||!m.P)return false;snapAll('loading');Object.assign(P,m.P);Object.keys(latched).forEach(k=>delete latched[k]);m.lat.forEach(k=>latched[k]=true);
      Object.keys(FLV).forEach(k=>delete FLV[k]);Object.assign(FLV,m.flv||{});applyMotion();
      if(!playing){cur=m.cur||0;start()}else{queued=m.cur||0;qAt=-1;preStarted=false}
      if(ctx){applySound();applyLead();applyMacros();applyFx();applyArpSnd();momentsApply()}
      const nb=step-(step%16)+16,mk=L=>L?{start:nb,len:L.len,ev:L.ev,mv:L.mv||[],im:L.im||[],au:L.au||{},brk:L.brk||{},snd:L.snd||null,mev:L.mev||null,mu0:L.mu0||null}:null;
      clearLoop();lbank=[null,null];lslot=0;pendSlot=-1;chain='';ci=0;undoSt=[];Object.assign(hook,{st:'off',start:0,len:32,rb:[],closeAt:null});Object.assign(hookB,{st:'off',start:0,len:32,rb:[],closeAt:null});hookSeg=-1;bassSeg=-1;
      if(m.song){const g=m.song;lbank=g.bank.map(mk);lslot=g.lslot||0;chain=g.chain||'';ci=Math.max(0,chain.indexOf('AB'[lslot]));
        if(lbank[lslot]){loop=lbank[lslot];loopSt='play'}if(g.hook)Object.assign(hook,{st:'play',start:nb,len:g.hook.len,rb:g.hook.rb.slice(),full:!!g.hook.full});if(g.hookB)Object.assign(hookB,{st:'play',start:nb,len:g.hookB.len,rb:g.hookB.rb.slice(),full:!!g.hookB.full,auto:!!g.hookB.auto});[[hsL,g.hsl],[hsB,g.hsb]].forEach(([S,x])=>{S.pend=-1;S.slot=x?x.slot:0;S.bank=x?x.bank.map(b=>b&&{len:b.len,rb:b.rb.slice()}):[null,null]});
        if(g.scenes)g.scenes.forEach((x,i)=>SC[i]=x);curScene=-1;pendScene=-1;Object.keys(MUTE).forEach(k=>MUTE[k]=0);if(g.mute)Object.assign(MUTE,g.mute);SOLO=g.solo||null;scSave()}
      else if(m.loop){loop=mk(m.loop);lbank[0]=loop;loopSt='play'}
      if(ctx){applyLeadFx();applyBass();applyMute()}if(window.redrawGrid)redrawGrid();UIR.forEach(f=>f());if(window.setHV)setHV();save();paint();say(msg);return true};
    window.songData=songData;window.songLoad=songLoad;
    const open=()=>{const a=rd();
      $('#pbox').innerHTML='<h2>Song<button class="chip" id="pclose">Done</button></h2><div class="opt"><div>A song is everything at once: its four parts A B C D, chords, key, tempo, sounds, mixer, beat, loops and mutes.</div><input class="songnm" id="songnm" maxlength="28" placeholder="Song name" value="'+esc(P.songName||'')+'"></div><div class="slots">'+
        [0,1,2,3].map(i=>{const m=a[i];return `<div class="slot ${m?'':'empty'}"><div><b>${m&&m.P.songName?esc(m.P.songName):'Slot '+(i+1)}${m?'':' · empty'}</b><small>${m?esc(summary(m))+' · '+new Date(m.when||Date.now()).toLocaleDateString():'Nothing saved yet'}</small></div>`+
          `<button class="chip" data-act="save" data-i="${i}">${m?'Save over':'Save here'}</button><button class="chip ${m?'on':''}" data-act="load" data-i="${i}" ${m?'':'disabled style="opacity:.35"'}>Load</button></div>`}).join('')+'</div><div class="opt"><div>Keep a song outside Gliss, or move it to another phone</div><div class="seg"><button id="songout">Save song as file</button><button id="songin">Load song file</button></div></div><div class="opt"><button class="chip" id="midibtn" style="height:36px">Save loop as MIDI file</button></div>';
      $('#songnm').addEventListener('input',e=>{P.songName=e.target.value.trim();save()});$('#songout').addEventListener('click',songFileOut);$('#songin').addEventListener('click',()=>songFileIn(()=>$('#pick').classList.remove('open')));
      $('#pick').classList.add('open');$('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
      $('#midibtn').addEventListener('click',saveMidi);$('#pbox .slots').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const i=+b.dataset.i;
        if(b.dataset.act==='save'){if(a[i]&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to replace';return}store(i);open()}
        else{load(i);$('#pick').classList.remove('open')}})};
    $('#savebtn').addEventListener('click',open);document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#songb'))open()})}
  {const pb=$('#play');let ht=0,longDone=false;
    pb.addEventListener('pointerdown',()=>{longDone=false;ht=setTimeout(()=>{longDone=true;allOff()},650)});
    ['pointerup','pointercancel','pointerleave'].forEach(ev=>pb.addEventListener(ev,()=>clearTimeout(ht)));
    pb.addEventListener('click',()=>{if(longDone){longDone=false;return}playing&&!fading?softStop():start()})}
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.code==='Space'){e.preventDefault();playing?stop():start()}
    else if(e.key>='1'&&e.key<='6')tapPad(+e.key-1)});
  paint();
}

