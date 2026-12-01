'use strict';
const $=s=>document.querySelector(s);
const NOTE=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const Q={maj9:['maj9',[4,7,11,14]],m9:['m9',[3,7,10,14]],m11:['m11',[3,10,14,17]],d13:['13',[4,10,14,21]],
  alt:['7alt',[4,10,15,20]],lyd:['maj7♯11',[4,11,14,18]],add9:['add9',[2,4,7,12]],sus:['9sus',[5,7,10,14]],
  b9:['7♭9',[4,7,10,13]],min:['m add9',[3,7,14,12]],mM:['m maj7',[3,7,14,11]],m7:['m7',[3,7,14,10]],m6:['m6',[3,7,14,9]],
  six9:['6/9',[4,7,9,14]],sus2:['sus2',[2,7,14,19]],hdim:['m7♭5',[3,6,10,14]],quart:['quartal',[5,10,15,20]],aug:['maj7♯5',[4,8,11,14]]};
const SETS=[
  {n:'Velvet',c:[[5,'maj9'],[4,'alt'],[9,'m11'],[2,'m9'],[7,'d13'],[0,'maj9']]},
  {n:'Anthem',c:[[9,'m9'],[5,'maj9'],[0,'add9'],[7,'sus'],[4,'m9'],[2,'m11']]},
  {n:'Night',c:[[0,'m9'],[8,'lyd'],[5,'m11'],[10,'d13'],[7,'b9'],[3,'maj9']]},
  {n:'Cliché',c:[[0,'min'],[0,'mM'],[0,'m7'],[0,'m6'],[8,'maj9'],[7,'alt']]},
  {n:'Planing',c:[[0,'m9'],[10,'m9'],[8,'maj9'],[7,'alt'],[3,'maj9'],[5,'m11']]},
  {n:'Liquid',c:[[0,'maj9'],[4,'m9'],[9,'m11'],[2,'m9'],[10,'d13'],[5,'lyd']]},
  {n:'Neo-soul',c:[[0,'m9'],[5,'d13'],[3,'maj9'],[8,'maj9'],[10,'sus'],[7,'alt']]},
  {n:'Lo-fi',c:[[5,'maj9'],[4,'m9'],[2,'m9'],[0,'maj9'],[9,'m9'],[7,'sus']]},
  {n:'Trance',c:[[9,'min'],[5,'add9'],[0,'add9'],[7,'sus'],[2,'m7'],[4,'m7']]},
  {n:'Synthwave',c:[[9,'m9'],[5,'maj9'],[7,'add9'],[4,'m7'],[2,'m9'],[0,'add9']]},
  {n:'Dorian',c:[[2,'m11'],[7,'d13'],[4,'m9'],[0,'add9'],[5,'lyd'],[9,'m7']]},
  {n:'Jazz turns',c:[[2,'m9'],[7,'d13'],[0,'maj9'],[9,'b9'],[4,'m9'],[1,'alt']]},
  {n:'Dark',c:[[0,'min'],[1,'maj9'],[10,'add9'],[8,'lyd'],[5,'m9'],[7,'b9']]},
  {n:'Parallel',c:[[0,'m11'],[2,'m11'],[3,'m11'],[5,'m11'],[7,'m11'],[10,'m11']]}];
/* four sets of your own, kept on this device */
const MYSET0=SETS.length;
const FILLS=[['Pop lift',[[0,'add9'],[7,'add9'],[9,'m9'],[5,'maj9'],[2,'m11'],[7,'sus']]],
  ['Jazz turn',[[2,'m9'],[7,'d13'],[0,'maj9'],[9,'b9'],[4,'m7'],[9,'m9']]],
  ['Cinematic',[[9,'m9'],[5,'lyd'],[0,'maj9'],[7,'sus'],[4,'m11'],[3,'lyd']]],
  ['Dorian vamp',[[2,'m11'],[7,'d13'],[2,'m9'],[0,'six9'],[5,'maj9'],[9,'m7']]],
  ['Dreamy fourths',[[0,'quart'],[2,'quart'],[5,'six9'],[7,'sus2'],[9,'quart'],[4,'m7']]],
  ['Soul ballad',[[5,'maj9'],[4,'m7'],[9,'m9'],[2,'m11'],[7,'d13'],[0,'six9']]]];
{let my=null;try{my=JSON.parse(localStorage.getItem('gliss-sets')||'null')}catch(e){}
  for(let k=0;k<4;k++){const c=my&&my[k]&&my[k].length===6&&my[k].every(x=>Q[x[1]])?my[k]:FILLS[k][1].map(x=>x.slice());SETS.push({n:'My set '+(k+1),c,my:true})}}
SETS.push({n:'Deep',c:[[0,'m11'],[0,'m9'],[8,'lyd'],[10,'sus'],[5,'m9'],[3,'maj9']]});
const saveMySets=()=>{try{localStorage.setItem('gliss-sets',JSON.stringify(SETS.slice(MYSET0).map(x=>x.c)))}catch(e){}};
const MAINP=['build','echo','frz','bloomb','pedal','arp','oct','stab','turn'];
const PUNCH=[['arp','ARP','--l3',0],['bass','BASSLINE','--l3',0],['beat','BEAT','--l3',0],['echo','ECHO','--lead',0],['wash','BIG REVERB','--lead',0],
  ['frz','FREEZE','--l4',1],['oct','OCTAVE UP','--l4',1],['smear','SLOW GLIDE','--l4',1],['build','BUILD','--l4',1],['stab','STAB','--l4',1],['soft','SOFTER','--l4',1],['nochd','NO CHORDS','--l4',1],['spark','SPARK','--l3',0],['arp2','ARP 2','--l3',0],
  ['low','LOW ONLY','--l2',2],['vswell','SWELL','--l2',2],['vpulse','PULSE TOP','--l2',2],['stag','ONE BY ONE','--l2',2],['shim','SHIMMER','--l2',2],['pedal','PEDAL','--l2',2],['turn','PASSING CHORD','--l2',2],['bloomb','BREATHE','--lead',2]];
const ARR=[['glide','Glide'],['curve','Curve'],['fan','Fan out'],['coll','Collapse'],['sfan','Slow fan'],['fall','Fall'],['rise','Rise'],['late','One late'],['mix','Mix']];
const FADERS=[['bpm','TEMPO','D',60,180,1],['swing','SWING','D'],['pump','KICK DUCK','D'],['dvol','DRUM VOLUME','X'],['chd','CHORDS','X'],['mot','MOTION','G'],['bloom','BLOOM','G'],['glide','GLIDE TIME','G'],['spread','UNEVEN SPEED','G'],['slen','STAB LENGTH','X'],['stag','ONE BY ONE','G'],['lglide','GLIDE','LQ'],['ltone','TONE','LP'],['luni','UNISON','LP'],['ldly','ECHO','LP'],['llfs','LFO SPEED','LP'],['llfd','LFO DEPTH','LP'],['bglide','GLIDE','BP'],['bsub','SUB','BP'],['bdrv','DRIVE','BP'],['bsc','DUCK UNDER KICK','BP'],['blfs','LFO SPEED','BP'],['blfd','LFO DEPTH','BP'],['det','DETUNE','S'],['drv','DRIVE','S'],['vib','VIBRATO','S'],['vibr','VIBRATO SPEED','S',3,8,.1],['trem','TREMOLO','S'],['tremx','TREMOLO SPEED','S',0,3,1],['vdel','VIBRATO DELAY','S'],['space','SPACE','X'],['vol','VOLUME','X']];
const SOUNDS={saw:['Supersaw',{wave:'sawtooth',uni:5,det:.45,bright:1,lq:.8}],raw:['Raw saw',{wave:'sawtooth',uni:1,det:0,bright:1,lq:1.4}],poly:['Analog poly',{lv:1.5,wave:'sawtooth',uni:2,det:.14,bright:.5,lq:4}],
  pwm:['PWM',{lv:0.75,wave:'square',uni:2,det:.22,bright:.7,lq:1.2}],rsq:['Raw square',{lv:0.5,wave:'square',uni:1,det:0,bright:.8,lq:1.4}],brass:['Brass',{lv:1.5,wave:'sawtooth',uni:2,det:.08,bright:.38,lq:5}],
  warm:['Warm pad',{lv:1.15,wave:'sawtooth',uni:3,det:.22,bright:.3,lq:.5}],glass:['Glass',{wave:'triangle',pw:'glass',uni:3,det:.18,bright:1,lq:.8}],
  hollow:['Hollow',{wave:'square',uni:3,det:.3,bright:.55,lq:1.6}],strings:['Strings',{lv:1.35,wave:'sawtooth',uni:7,det:.6,bright:.6,lq:.6}],growl:['Growl',{wave:'sawtooth',uni:3,det:.95,bright:.28,lq:3}],
  rhodes:['Rhodes',{wave:'triangle',pw:'ep',uni:2,det:.09,bright:.62,lq:.7,strike:2,dec:1.1,trem:.55}],
  wurli:['Wurli',{wave:'square',pw:'reed',uni:2,det:.05,bright:.45,lq:.9,strike:1.8,dec:.8,trem:.35}],
  mellow:['Mellow analog',{lv:1.5,wave:'sawtooth',uni:2,det:.12,bright:.18,lq:.9,soft:1}],
  dusk:['Dusk pad',{wave:'triangle',uni:4,det:.3,bright:.5,lq:.5,soft:1}],
  deep:['Deep stab',{wave:'sawtooth',uni:3,det:.2,bright:.22,lq:2.2}],
  dx7:['FM piano',{wave:'sine',pw:'dx',uni:2,det:.05,bright:1,lq:.6,strike:2.4,dec:.85,trem:.08}],
  choir:['Choir aah',{lv:1.2,wave:'sawtooth',pw:'choir',uni:6,det:.32,bright:.42,lq:.5,soft:1}]};
const LEADS={gsaw:['Glide saw',{w1:'sawtooth',w2:'sawtooth',d2:14,g2:1,fb:900,fe:5000,fd:.25,q:3,gl:.09,vib:6,vd:.25,sw:0,st:.05,at:.004}],
  whistle:['Whistle',{w1:'sine',w2:'triangle',d2:1200,g2:.15,fb:6000,fe:0,fd:.2,q:.7,gl:.12,vib:14,vd:.3,sw:0,st:.05,at:.04,nz:.1}],
  square:['Square',{w1:'square',w2:'square',d2:9,g2:.8,fb:2200,fe:1500,fd:.2,q:1,gl:.07,vib:5,vd:.3,sw:0,st:.05,at:.004}],
  acid:['Acid',{w1:'sawtooth',w2:'sawtooth',d2:0,g2:0,fb:350,fe:3800,fd:.16,q:14,gl:.06,vib:0,vd:.3,sw:0,st:.05,at:.003}],
  scream:['Scream',{w1:'sawtooth',w2:'square',d2:7,g2:.7,fb:3000,fe:6000,fd:.3,q:5,gl:.05,vib:10,vd:.15,sw:700,st:.07,at:.003}],
  fifths:['Fifths',{w1:'sawtooth',w2:'sawtooth',d2:700,g2:.8,fb:1500,fe:3500,fd:.25,q:2,gl:.08,vib:5,vd:.3,sw:0,st:.05,at:.004}],
  hoover:['Hoover',{w1:'sawtooth',w2:'sawtooth',d2:-1180,g2:.9,fb:1800,fe:2500,fd:.3,q:2,gl:.1,vib:12,vd:.1,sw:-300,st:.12,at:.006}],
  flute:['Flute',{w1:'sine',w2:'triangle',d2:1200,g2:.12,fb:2600,fe:900,fd:.2,q:.8,gl:.1,vib:9,vd:.35,sw:-60,st:.08,at:.05,nz:.28}],
  sync:['Sync',{w1:'sawtooth',w2:'square',d2:1900,g2:.6,fb:2200,fe:5000,fd:.18,q:6,gl:.06,vib:6,vd:.3,sw:400,st:.06,at:.003}],
  brass:['Brass',{w1:'sawtooth',w2:'sawtooth',d2:10,g2:.9,fb:3200,fe:-2500,fd:.35,q:1.5,gl:.08,vib:5,vd:.4,sw:-120,st:.1,at:.03}],
  glassl:['Glass pad',{w1:'triangle',w2:'sine',d2:1207,g2:.6,fb:4200,fe:0,fd:.3,q:.7,gl:.14,vib:4,vd:.6,sw:0,st:.05,at:.25}],
  voice:['Voice aah',{w1:'sawtooth',w2:'sawtooth',d2:8,g2:.6,fb:2600,fe:0,fd:.2,q:.5,gl:.1,vib:7,vd:.35,sw:0,st:.05,at:.06,fm:1,nz:.05}],
  /* four current lead colours: tuned cowbell (two squares a rough fifth apart, short), a buzzy hyper lead with a pitch zap,
     a pure whine that slides slowly, and a round soft pluck made for long echoes */
  cowbell:['Cowbell',{w1:'square',w2:'square',d2:680,g2:1,fb:1900,fe:2600,fd:.07,q:5,gl:.03,vib:0,vd:.3,sw:0,st:.05,at:.002,dk:.11}],
  hyper:['Hyper',{w1:'sawtooth',w2:'square',d2:1212,g2:.9,fb:3600,fe:6000,fd:.12,q:9,gl:.04,vib:9,vd:.12,sw:1200,st:.035,at:.002}],
  whine:['Whine',{w1:'sine',w2:'triangle',d2:6,g2:.25,fb:7000,fe:0,fd:.2,q:.7,gl:.5,vib:9,vd:.45,sw:-80,st:.12,at:.02}],
  softp:['Soft pluck',{w1:'triangle',w2:'sawtooth',d2:5,g2:.45,fb:480,fe:3000,fd:.13,q:1.3,gl:.05,vib:3,vd:.5,sw:0,st:.05,at:.003,dk:.3}],
  /* classic analog (subtractive) leads: oscillators into a resonant low-pass filter with its own envelope */
  fatmono:['Fat mono',{w1:'sawtooth',w2:'square',d2:-1200,g2:.8,fb:480,fe:2600,fd:.28,q:4,gl:.1,vib:5,vd:.4,sw:0,st:.05,at:.004}],
  reso:['Reso sweep',{w1:'sawtooth',w2:'sawtooth',d2:7,g2:.5,fb:380,fe:4600,fd:.5,q:10,gl:.08,vib:4,vd:.5,sw:0,st:.05,at:.004}],
  solosaw:['Solo saw',{w1:'sawtooth',w2:'sawtooth',d2:0,g2:0,fb:1300,fe:1700,fd:.3,q:1.6,gl:.12,vib:11,vd:.35,sw:0,st:.05,at:.006}],
  softtri:['Soft triangle',{w1:'triangle',w2:'sine',d2:-1200,g2:.4,fb:2600,fe:600,fd:.3,q:.8,gl:.11,vib:6,vd:.4,sw:0,st:.05,at:.012}],
  bell:['Bell',null],harp:['Harp',null]};
/* drum kits: kick pitch from-to, pitch drop time, kick length, kick level, click; snare noise colour, length, body tone; hat colour, length, level */
const KITS={classic:['Classic',{k0:165,k1:42,kd:.12,kl:.32,kv:1,kc:0,sf:1900,sl:.17,st:185,sv:1,hf:7500,hl:.045,hv:1}],
  '808':['808',{k0:125,k1:44,kd:.09,kl:.95,kv:1.05,kc:0,sf:2600,sl:.13,st:175,sv:.85,ly:'clap',hf:8200,hl:.03,hv:.9,mh:1}],
  '909':['909',{k0:210,k1:50,kd:.06,kl:.42,kv:1,kc:.35,sf:3200,sl:.24,st:200,sv:1.1,hf:9500,hl:.06,hv:1.1,mh:1}],
  house:['House',{k0:185,k1:47,kd:.05,kl:.36,kv:1.05,kc:.28,sf:2500,sl:.15,st:215,sv:.95,ly:'clap',hf:9800,hl:.045,hv:1,mh:1}],
  lofi:['Lo-fi',{k0:115,k1:48,kd:.1,kl:.3,kv:.85,kc:0,sf:1200,sl:.2,st:160,sv:.75,ly:'rim',hf:4800,hl:.05,hv:.6,ftype:'ladder'}],
  brush:['Brush',{k0:95,k1:50,kd:.08,kl:.28,kv:.6,kc:0,sf:4600,sl:.3,st:0,sv:.68,hf:8200,hl:.08,hv:.72}],
  /* Punchy: a heavier kick with a beater click on top and a fat snare with a second body tone */
  punch:['Punchy',{k0:215,k1:47,kd:.045,kl:.5,kv:1.08,kc:.42,kp:3400,sf:2300,sl:.2,st:195,sv:1.2,ly:'clap',sb:1,hf:9800,hl:.05,hv:1.05,mh:1}],
  /* Breaks: a short boxy kick, a cracking snare with room around it, dusty noise hats */
  breaks:['Breaks',{k0:150,k1:58,kd:.06,kl:.22,kv:1,kc:.3,kp:1700,sf:2100,sl:.13,st:225,sv:1.1,rm:.32,hf:6400,hl:.055,hv:.85}]};
const KIT=()=>(KITS[P.kit]||KITS.classic)[1];
const PRESETS={
  lines:['Classic lines',{snd:'saw',asnd:'saw',lead:'gsaw',ens:'light',vce:'close',tape:'off',drv:.2,ftype:'clean',lsus:'short',astrum:'off'},{a2snd:'pluck',a2pat:'incl',a2rate:'8',a2oct:'high',agate:'normal',achance:'100',mot:.5,space:.6,det:.32,bloom:.4,arr:'fan',pre:16,lmove:'smooth',spread:.35,filt:1,res:.2,apat:'spiral',arate:'16',aoct:2,aacc:'acc'}],
  strings:['Wide strings',{snd:'strings',asnd:'harp',ens:'deep',vce:'open',tape:'off',drv:.15,ftype:'clean',lead:'harp',lsus:'long',astrum:'on'},{a2snd:'bell',a2pat:'conv',a2rate:'8t',a2oct:'high',agate:'long',achance:'100',mot:.55,space:.72,det:.26,bloom:.45,arr:'sfan',pre:16,lmove:'smooth',spread:.4,filt:0.95,res:.2,apat:'updn',arate:'16t',aoct:2,aacc:'off'}],
  juno:['Warm Juno',{snd:'poly',asnd:'chip',lead:'square',ens:'light',vce:'close',tape:'off',drv:.28,ftype:'ladder',lsus:'short',astrum:'off'},{a2snd:'chip',a2pat:'pat',a2rate:'16',a2oct:'high',agate:'short',achance:'85',mot:.45,space:.55,det:.18,bloom:.3,arr:'curve',pre:8,lmove:'smooth',spread:.2,filt:0.85,res:.2,apat:'up',arate:'16',aoct:2,aacc:'acc'}],
  lofi:['Lo-fi tape',{snd:'warm',asnd:'marimba',lead:'flute',ens:'light',vce:'open',tape:'on',drv:.3,ftype:'ladder',lsus:'short',astrum:'off'},{a2snd:'marimba',a2pat:'walk',a2rate:'8',a2oct:'mid',agate:'long',achance:'65',mot:.45,space:.62,det:.2,bloom:.3,arr:'late',pre:8,lmove:'smooth',spread:.25,filt:0.8,res:.2,apat:'up',arate:'8',aoct:1,aacc:'off'}],
  glass:['Glass night',{snd:'glass',asnd:'bell',ens:'deep',vce:'open',tape:'off',drv:.15,ftype:'clean',lead:'glassl',lsus:'long',astrum:'on'},{a2snd:'bell',a2pat:'rand',a2rate:'8t',a2oct:'high',agate:'long',achance:'65',mot:.5,space:.78,det:.18,bloom:.35,arr:'sfan',pre:16,lmove:'smooth',spread:.35,filt:1,res:.2,apat:'spiral',arate:'16t',aoct:3,aacc:'off'}],
  grit:['Gritty',{snd:'growl',asnd:'acid',lead:'acid',ens:'light',vce:'close',tape:'off',drv:.6,ftype:'clean',lsus:'short',astrum:'off'},{a2snd:'pluck',a2pat:'thumb',a2rate:'16',a2oct:'low',agate:'short',achance:'85',mot:.55,space:.45,det:.4,bloom:.4,arr:'late',pre:4,lmove:'wide',spread:.3,filt:0.9,res:.2,apat:'leap',arate:'16',aoct:2,aacc:'rat'}],
  brass:['Brass anthem',{snd:'brass',asnd:'pluck',lead:'brass',ens:'light',vce:'open',tape:'off',drv:.35,ftype:'clean',lsus:'short',astrum:'off'},{a2snd:'pluck',a2pat:'updn',a2rate:'8',a2oct:'low',agate:'normal',achance:'100',mot:.5,space:.55,det:.22,bloom:.35,arr:'rise',pre:8,lmove:'par',spread:.2,filt:0.95,res:.2,apat:'updn',arate:'16',aoct:2,aacc:'both'}],
  hollow:['Hollow tape',{snd:'hollow',asnd:'glass',lead:'voice',ens:'light',vce:'close',tape:'on',drv:.22,ftype:'ladder',lsus:'short',astrum:'off'},{a2snd:'soft',a2pat:'conv',a2rate:'4',a2oct:'high',agate:'long',achance:'85',mot:.45,space:.62,det:.2,bloom:.3,arr:'fall',pre:8,lmove:'smooth',spread:.25,filt:0.82,res:.2,apat:'down',arate:'8',aoct:2,aacc:'off'}]};
/* laid-back presets */
Object.assign(PRESETS,{lounge:['Rhodes lounge',{snd:'rhodes',asnd:'marimba',lead:'voice',ens:'deep',vce:'open',tape:'on',drv:.3,ftype:'ladder',lsus:'long',astrum:'on'},{a2snd:'marimba',a2pat:'thumb',a2rate:'8t',a2oct:'mid',agate:'long',achance:'85',mot:.4,space:.7,chd:.8,lin:'off',det:.08,bloom:.15,arr:'sfan',pre:16,lmove:'smooth',spread:.3,filt:0.92,res:.2,apat:'updn',arate:'16t',aoct:1,aacc:'off'}],
  wurli:['Late night Wurli',{snd:'wurli',asnd:'soft',lead:'flute',ens:'light',vce:'open',tape:'on',drv:.28,ftype:'ladder',lsus:'short',astrum:'off'},{a2snd:'soft',a2pat:'walk',a2rate:'8',a2oct:'mid',agate:'long',achance:'65',mot:.38,space:.58,lin:'off',det:.06,bloom:.15,arr:'late',pre:16,lmove:'smooth',spread:.25,filt:0.86,res:.2,apat:'up:3',arate:'8',aoct:1,aacc:'acc'}],
  mellow:['Mellow drive',{snd:'mellow',asnd:'pluck',lead:'square',ens:'light',vce:'open',tape:'off',drv:.2,ftype:'ladder',lsus:'short',astrum:'off'},{a2snd:'soft',a2pat:'incl',a2rate:'8',a2oct:'low',agate:'normal',achance:'100',mot:.45,space:.65,lin:'swell',det:.16,bloom:.3,arr:'curve',pre:16,lmove:'smooth',spread:.3,filt:0.82,res:.2,apat:'spiral:5',arate:'16',aoct:2,aacc:'acc'}],
  dusk:['Sunday dusk',{snd:'dusk',asnd:'harp',ens:'deep',vce:'open',tape:'on',drv:.15,ftype:'ladder',lead:'glassl',lsus:'long',astrum:'on'},{a2snd:'bell',a2pat:'conv',a2rate:'4',a2oct:'high',agate:'long',achance:'100',mot:.5,space:.8,lin:'swell',det:.22,bloom:.35,arr:'sfan',pre:16,lmove:'smooth',spread:.45,filt:0.88,res:.2,apat:'updn',arate:'8',aoct:2,aacc:'off'}],
  deep:['Deep dub',{snd:'deep',asnd:'wobble',lead:'square',ens:'light',vce:'close',tape:'on',drv:.28,ftype:'ladder',lsus:'short',astrum:'off'},{a2snd:'marimba',a2pat:'pat',a2rate:'8',a2oct:'low',agate:'short',achance:'65',mot:.35,space:.85,lin:'off',srhy:'off',det:.18,bloom:.25,arr:'glide',pre:2,lmove:'smooth',spread:.1,filt:0.5,res:.2,apat:'up:3',arate:'16',aoct:1,aacc:'rat'},['bass','beat']]});
/* the four old parts are presets too: they also set motion, space and a few buttons */
Object.assign(PRESETS,{mirage:['Mirage',{snd:'saw',asnd:'saw',ens:'light',vce:'close',tape:'off',drv:.2,ftype:'clean',lsus:'short',astrum:'off'},{a2snd:'soft',a2pat:'updn',a2rate:'8',a2oct:'high',agate:'normal',achance:'100',mot:.45,chd:.85,space:.7,lin:'off',det:.3,bloom:.4,arr:'fan',pre:16,lmove:'smooth',spread:.35,filt:0.95,res:.2,apat:'spiral',arate:'16',aoct:2,aacc:'off'},[]],
  lift:['Lift',{snd:'strings',asnd:'glass',ens:'light',vce:'open',tape:'off',drv:.2,ftype:'clean',lead:'harp',lsus:'long',astrum:'on'},{a2snd:'bell',a2pat:'incl',a2rate:'8t',a2oct:'high',agate:'long',achance:'100',mot:.6,chd:.75,space:.6,lin:'swell',srhy:'fsweep',det:.26,bloom:.4,arr:'rise',pre:16,lmove:'smooth',spread:.35,filt:0.92,res:.2,apat:'up',arate:'16t',aoct:2,aacc:'acc'},['counter']],
  full:['Full',{snd:'saw',asnd:'saw',ens:'light',vce:'close',tape:'off',drv:.32,ftype:'clean',lsus:'short',astrum:'off',lead:'brass'},{a2snd:'pluck',a2pat:'pat',a2rate:'16',a2oct:'high',agate:'normal',achance:'85',mot:.55,chd:.65,space:.45,lin:'swell',srhy:'fpump',det:.32,bloom:.4,arr:'curve',pre:8,lmove:'smooth',spread:.25,filt:0.88,res:.2,apat:'updn',arate:'16',aoct:2,aacc:'acc'},['arp','bass','beat']],
  wild:['Wild',{snd:'growl',asnd:'acid',ens:'deep',vce:'open',tape:'off',drv:.5,ftype:'clean',lsus:'short',astrum:'off',lead:'sync'},{a2snd:'chip',a2pat:'rand',a2rate:'16',a2oct:'high',agate:'short',achance:'65',mot:.75,chd:.7,space:.5,lin:'mix',srhy:'fgate',det:.42,bloom:.45,arr:'mix',pre:4,lmove:'wide',spread:.4,filt:0.9,res:.2,apat:'chaos',arate:'32',aoct:3,aacc:'both'},['arp','bass','beat']]});
/* your own presets: four slots kept on this device */
const MYP=(()=>{try{return JSON.parse(localStorage.getItem('gliss-mypre')||'[]')}catch(e){return []}})();
const MYX=['apat','arate','aoct','aacc','agate','achance','a2pat','a2rate','a2oct','a2snd','mot','space','chd','filt','res','srhy','lin','det','bloom','arr','pre','lmove','spread','scoop','resp','creg','vib','vibr','vdel','trem','tremr','lenv','llay','lporta','ldt','ldly','ltone','luni','lglide','bsnd','bcut','bres','bglide','bsub','bdrv','bsc','bdive','bpat','blfs','blfd','llfs','llfd'];
function myPresetsIn(){MYP.forEach((m,i)=>{if(m)PRESETS['my'+(i+1)]=['My preset '+(i+1),m.snd,m.ex]})}
/* FM keys and Choir: the two newest chord colours as presets */
Object.assign(PRESETS,{fmkeys:['FM keys',{snd:'dx7',asnd:'bell',lead:'glassl',ens:'light',vce:'open',tape:'off',drv:.16,ftype:'clean',lsus:'long',astrum:'on'},{a2snd:'bell',a2pat:'thumb',a2rate:'8t',a2oct:'mid',agate:'long',achance:'85',mot:.4,space:.68,chd:.85,lin:'off',det:.06,bloom:.12,arr:'sfan',pre:16,lmove:'smooth',spread:.3,filt:0.95,res:.2,apat:'updn',arate:'16t',aoct:1,aacc:'off'}],
  choir:['Choir',{snd:'choir',asnd:'harp',lead:'voice',ens:'deep',vce:'open',tape:'off',drv:.1,ftype:'clean',lsus:'long',astrum:'off'},{a2snd:'bell',a2pat:'conv',a2rate:'4',a2oct:'high',agate:'long',achance:'100',mot:.5,space:.85,lin:'swell',det:.25,bloom:.4,arr:'sfan',pre:16,lmove:'smooth',spread:.45,filt:0.85,res:.15,apat:'updn',arate:'8',aoct:2,aacc:'off'}]});
Object.assign(PRESETS,{phonk:['Phonk',{snd:'deep',asnd:'vblip',lead:'cowbell',ens:'light',vce:'close',tape:'on',drv:.45,ftype:'ladder',lsus:'short',astrum:'off'},{a2snd:'chip',a2pat:'pat',a2rate:'16',a2oct:'high',agate:'short',achance:'85',mot:.3,space:.4,det:.2,bloom:.15,arr:'fall',pre:4,lmove:'smooth',spread:.25,filt:0.8,res:.25,apat:'up:3',arate:'16',aoct:1,aacc:'acc'}],
  hyperp:['Hyper pop',{snd:'saw',asnd:'ssaw',lead:'hyper',ens:'light',vce:'close',tape:'off',drv:.4,ftype:'clean',lsus:'short',astrum:'off'},{a2snd:'chip',a2pat:'updn',a2rate:'16',a2oct:'high',agate:'short',achance:'100',mot:.35,space:.5,det:.5,bloom:.2,arr:'rise',pre:2,lmove:'smooth',spread:.2,filt:1,res:.2,apat:'updn',arate:'16',aoct:2,aacc:'both'}],
  afro:['Afro dusk',{snd:'dx7',asnd:'kalimba',lead:'softp',ens:'light',vce:'open',tape:'off',drv:.15,ftype:'clean',lsus:'long',astrum:'on'},{a2snd:'marimba',a2pat:'thumb',a2rate:'8t',a2oct:'mid',agate:'normal',achance:'85',mot:.4,space:.6,det:.08,bloom:.15,arr:'curve',pre:8,lmove:'smooth',spread:.3,filt:0.92,res:.2,apat:'conv',arate:'16',aoct:1,aacc:'acc'}],
  coast:['West coast',{snd:'rhodes',asnd:'gpluck',lead:'whine',ens:'deep',vce:'open',tape:'on',drv:.25,ftype:'ladder',lsus:'long',astrum:'off'},{a2snd:'soft',a2pat:'walk',a2rate:'8',a2oct:'low',agate:'long',achance:'85',mot:.4,space:.55,det:.1,bloom:.15,arr:'late',pre:8,lmove:'smooth',spread:.3,filt:0.88,res:.2,apat:'thumb',arate:'8',aoct:1,aacc:'off'}]});
const PLV={phonk:.5,hyperp:.5,afro:.85,coast:.9,fmkeys:.85,choir:.45,lounge:1,hollow:.8,mellow:.3,mirage:.7,juno:.65,strings:.6,dusk:.38,wild:.38};
myPresetsIn();MYP.forEach((m,i)=>{if(m)PLV['my'+(i+1)]=m.lv});
/* bass presets: sound, filter, glide, sub, drive, kick duck and hits in one tap */
const BPRE={sub:['Deep sub','clean, round sub under everything',{bsnd:'sub',bcut:.3,bres:.1,bglide:.15,bsub:.85,bdrv:0,bsc:.45,bglon:'on',brep:'off',bfol:'chord',bdive:'off',bpat:'hold'}],
  roll:['Rolling','Reese in driving 8ths',{bsnd:'reese',bcut:.42,bres:.25,bglide:.1,bsub:.6,bdrv:.2,bsc:.6,bglon:'on',brep:'8',bfol:'chord',bdive:'off',bpat:'pulse'}],
  acid:['Acid line','squelchy, high resonance, 16th hits',{bsnd:'acid',bcut:.45,bres:.75,bglide:.3,bsub:.4,bdrv:.3,bsc:.5,bglon:'on',brep:'16',bfol:'chord',bdive:'off',bpat:'gate'}],
  pump:['Offbeat pump','punchy offbeats, strong kick duck',{bsnd:'pluck',bcut:.45,bres:.3,bglide:0,bsub:.6,bdrv:.15,bsc:.95,bglon:'off',brep:'off8',bfol:'chord',bdive:'off',bpat:'off'}],
  wob:['Wobble','moving filter with drive',{bsnd:'wobble',bcut:.4,bres:.5,bglide:.1,bsub:.6,bdrv:.4,bsc:.6,bglon:'on',brep:'off',bfol:'chord',bdive:'off',bpat:'hold'}],
  gal:['Gallop','short pluck in a gallop rhythm',{bsnd:'pluck',bcut:.5,bres:.35,bglide:0,bsub:.5,bdrv:.2,bsc:.6,bglon:'off',brep:'gal',bfol:'chord',bdive:'off',bpat:'gal'}],
  dub:['Dub','dark and deep, long glide',{bsnd:'sub',bcut:.18,bres:.3,bglide:.6,bsub:.9,bdrv:.1,bsc:.35,bglon:'on',brep:'off',bfol:'chord',bdive:'on',bpat:'hold'}],
  walk:['Walking','soft and warm, key only, smooth glide',{bsnd:'sub',bcut:.32,bres:.15,bglide:.4,bsub:.7,bdrv:.05,bsc:.3,bglon:'on',brep:'8',bfol:'key',bdive:'off',bpat:'pulse'}],
  slowr:['Slow Reese','wide Reese with a long, deep filter sweep',{bsnd:'reese',bcut:.3,bres:.3,bglide:.5,bsub:.7,bdrv:.15,bsc:.5,bglon:'on',brep:'off',bfol:'chord',bdive:'off',bpat:'hold',blfs:.12,blfd:.6}],
  funk:['Funk pluck','snappy pluck in 16ths, a bit of bite',{bsnd:'pluck',bcut:.5,bres:.55,bglide:0,bsub:.5,bdrv:.25,bsc:.55,bglon:'off',brep:'16',bfol:'chord',bdive:'off',bpat:'gate',blfs:.3,blfd:0}],
  twob:['Tempo wobble','wobble that pulses with the beat',{bsnd:'wobble',bcut:.35,bres:.45,bglide:.1,bsub:.65,bdrv:.35,bsc:.6,bglon:'on',brep:'off',bfol:'chord',bdive:'off',bpat:'hold',blfs:.66,blfd:.8}],
  hum:['Warm hum','soft sub with a gentle slow swell',{bsnd:'sub',bcut:.28,bres:.2,bglide:.3,bsub:.8,bdrv:.08,bsc:.35,bglon:'on',brep:'off',bfol:'chord',bdive:'off',bpat:'hold',blfs:.2,blfd:.25}],
  s808:['808 slide','booming, slides',{bsnd:'s808',bcut:.3,bres:.1,bglide:.75,bsub:.85,bdrv:.3,bsc:.7,bglon:'on',brep:'off',bfol:'chord',bdive:'off',bpat:'hold',blfs:.3,blfd:0}],
  donk:['Donk','hollow offbeat bounce',{bsnd:'donk',bcut:.5,bres:.7,bglide:0,bsub:.35,bdrv:.3,bsc:.9,bglon:'off',brep:'off8',bfol:'chord',bdive:'off',bpat:'off',blfs:.3,blfd:0}],
  rubber:['Rubber','elastic 8ths',{bsnd:'rubber',bcut:.42,bres:.5,bglide:.2,bsub:.55,bdrv:.2,bsc:.6,bglon:'on',brep:'8',bfol:'chord',bdive:'off',bpat:'pulse',blfs:.3,blfd:0}],
  fuzz:['Fuzz sub','heavy drive',{bsnd:'sub',bcut:.42,bres:.15,bglide:.2,bsub:.68,bdrv:.95,bsc:.6,bglon:'on',brep:'off',bfol:'chord',bdive:'off',bpat:'hold',blfs:.3,blfd:0}]};
function applyBpre(k,keepPat){if(k==='off'){P.bpre='off';delete latched.bass;punchChange('bass');paint();say('Bassline off. Pick a preset (or tap Bass in Mute) to bring it back.');return}
  const b=BPRE[k];if(!b)return;const o=Object.assign({},b[2]);if(keepPat)delete o.bpat;Object.assign(P,o);if(o.blfs!=null)P.blfFor=P.bsnd;P.bpre=k;applyBass();if(!keepPat&&!latched.bass){latched.bass=true;MUTE.b=0;punchChange('bass');applyMute&&applyMute()}}
const CYC={preset:['SOUND PRESET',[['custom','Custom'],...Object.keys(PRESETS).map(k=>[k,PRESETS[k][0]])]],snd:['CHORD SOUND',Object.keys(SOUNDS).map(k=>[k,SOUNDS[k][0]])],lead:['LEAD SOUND',Object.keys(LEADS).map(k=>[k,LEADS[k][0]])],lmode:['LEAD PLAYS',[['pluck','Pluck'],['glide','Glide']]],key:['KEY',NOTE.map((n,i)=>[i,n])],
  quant:['CHORD STARTS',[['bar','Next bar'],['2bar','Every 2 bars'],['beat','Next beat'],['now','Right away']]],pre:['GLIDE STARTS',[[0,'On the change'],[1,'1/16 early'],[2,'1/8 early'],[4,'1/4 early'],[8,'1/2 bar early'],[16,'When you tap']]],
  lmove:['LINES MOVE',[['smooth','Closest note'],['par','All together'],['wide','Big leaps']]],slide:['SLIDE SHAPE',[['smooth','Smooth'],['scoop','Scoop'],['over','Overshoot'],['wild','Wild']]],
  pshape:['SWELL SHAPE',[['tri','Up and down'],['up','Swell up'],['down','Fall away'],['mix','Mixed']]],frhy:['FILTER MOVE',[['off','Off'],['pump','Pump'],['wob','Wobble'],['gate','Gate'],['sweep','Sweep']]],
  lin:['BEFORE CHORD',[['off','Nothing'],['swell','Swell'],['run','Note run'],['casc','Cascade'],['dip','Dip'],['mix','Mix']]],bpat:['BASSLINE PLAYS',[['grid','Your bass row (Beat)'],['hold','Hold'],['pulse','Pulse'],['off','Offbeat'],['gate','Rolling 16ths'],['gal','Gallop']]],
  apat:['ARP SHAPE',[['up','Up'],['down','Down'],['updn','Up-down'],['incl','Up-down incl.'],['conv','Converge'],['thumb','Thumb'],['spiral','Spiral'],['leap','Leap'],['pat','Pattern'],['walk','Walk'],['rand','Random'],['chaos','Random loop'],['up:3','Up · 3 steps'],['up:5','Up · 5 steps'],['updn:7','Up-down · 7 steps'],['spiral:5','Spiral · 5 steps']]],arate:['ARP SPEED',[['8','1/8'],['16','1/16'],['16t','Triplet'],['8sw','1/8 swing'],['32','1/32']]],
  kit:['DRUM KIT',Object.keys(KITS).map(k=>[k,KITS[k][0]])],fill:['BEAT FILLS',[['off','Off'],['4','Every 4 bars'],['8','Every 8 bars'],['var','Fills + variation']]],
  msync:['MIDI CLOCK',[['off','Off'],['follow','Follow']]],msoff:['CLOCK OFFSET',[['-80','80 ms earlier'],['-60','60 ms earlier'],['-40','40 ms earlier'],['-30','30 ms earlier'],['-20','20 ms earlier'],['-10','10 ms earlier'],['0','None'],['10','10 ms later'],['20','20 ms later'],['30','30 ms later'],['40','40 ms later']]],lat:['TIMING',[['fast','Fast'],['steady','Steady']]],eco:['PHONE LOAD',[['auto','Auto'],['on','Eco (lighter)'],['off','Full quality']]],scoop:['ORNAMENT',[['off','Off'],['lead','Scoop: lead notes slide in'],['all','Scoop: lead and chords slide in'],['jazz','Jazz: quick notes around my lead']]],resp:['SECOND VOICE',[['off','Off'],['counter','Counter (follows the chords)'],['echo','Echo my lead a bar later'],['mirror','Mirror my lead a bar later'],['harm','Harmony on my lead'],['answer','Answer: a jazz lick when I pause']]],bdive:['BASS DIVE',[['off','Off'],['on','Dips into each chord']]],tremr:['TREMOLO SPEED',[['4','1/4 notes'],['8','1/8 notes'],['8t','1/8 triplets'],['16','1/16 notes']]],lcol:['LEAD COLOUR',[['dreamy','Dreamy'],['chord','In chord']]],astrum:['AUTO STRUM',[['off','Off'],['on','On chord change']]],lsus:['STRIP SUSTAIN',[['short','Short'],['long','Long'],['endless','Endless']]],ftype:['FILTER',[['clean','Clean'],['ladder','Ladder (warm)']]],arr:['ARRIVE',ARR.map(x=>x.slice())],vce:['VOICING',[['close','Close'],['open','Open (wide)']]],ens:['ENSEMBLE',[['off','Off'],['light','Light'],['deep','Deep']]],tape:['TAPE',[['off','Off'],['on','Worn tape']]],
  uni:['STACK',[[1,'1 voice'],[3,'3 voices'],[5,'5 voices'],[7,'7 voices']]],
  srhy:['STAB STYLE',[['8','8ths'],['off','Offbeats'],['dot','Syncopated'],['16','16ths'],['4','Quarters'],['tres','Tresillo 3-3-2'],['clave','Clave'],['garage','Garage'],['skank','Skank (2 & 4)'],['gallop','Gallop'],['dbl','Doubles'],['larp','Line arp (up and down)'],['lrnd','Line arp (random)'],['fpump','Pump (filter)'],['fwob','Wobble (filter)'],['fgate','Gate (filter)'],['fsweep','Sweep (filter)'],['ffade','Fade (filter)'],['fswell','Swell (filter)'],['fbreath','Breath (filter)'],['fdub','Dub chops (filter)'],['fstep','Steps (filter)'],['fdbl','Doubles (filter)']]],
  lvar:['LOOP REPEATS',[[true,'Vary a little'],[false,'Stay the same']]],
  lfol:['LEAD NOTES',[['chord','Follow chords'],['key','Stay in key']]],bfol:['BASS NOTES',[['chord','Follow chords'],['key','Stay in key']]],
  lrep:['LEAD HITS',[['off','off'],['8','8ths'],['16','16ths'],['gal','gallop'],['off8','offbeat']]],brep:['BASS HITS',[['off','off'],['8','8ths'],['16','16ths'],['gal','gallop'],['off8','offbeat']]],
  bpre:['BASS PRESET',[['off','Off · no bassline'],...Object.keys(BPRE).map(k=>[k,BPRE[k][0]+' · '+BPRE[k][1]])]],
  asnd:['ARP SOUND',[['saw','Saw'],['pluck','Pluck'],['bell','Bell'],['glass','Glass'],['soft','Soft'],['acid','Acid'],['marimba','Marimba'],['chip','Chip'],['harp','Harp'],['wobble','Wobble'],['ssaw','Supersaw pluck'],['kalimba','Kalimba'],['gpluck','Glass pluck'],['vblip','Vocal blip']]],alen:['ARP LENGTH',[[0,'Normal'],[3,'3 steps'],[5,'5 steps'],[7,'7 steps']]],
  agate:['ARP GATE',[['short','Short'],['normal','Normal'],['long','Long'],['legato','Legato (slides)']]],achance:['ARP CHANCE',[['100','Every note'],['85','Most notes'],['65','Some notes'],['45','Sparse']]],
  a2pat:['ARP 2 SHAPE',[['up','Up'],['down','Down'],['updn','Up-down'],['incl','Up-down incl.'],['conv','Converge'],['thumb','Thumb'],['pat','Pattern'],['walk','Walk'],['rand','Random']]],a2rate:['ARP 2 SPEED',[['4','1/4'],['8','1/8'],['8t','1/8 triplet'],['16','1/16']]],
  a2oct:['ARP 2 PLACE',[['low','Below the chord'],['mid','In the chord'],['high','High above']]],a2snd:['ARP 2 SOUND',[['soft','Soft'],['pluck','Pluck'],['bell','Bell'],['chip','Chip'],['marimba','Marimba'],['ssaw','Supersaw pluck'],['kalimba','Kalimba'],['gpluck','Glass pluck'],['vblip','Vocal blip']]],
  aacc:['ARP ACCENTS',[['off','Even'],['acc','Accents'],['rat','Ratchets'],['both','Accents + ratchets']]],aoct:['ARP RANGE',[[1,'1 octave'],[2,'2 octaves'],[3,'3 octaves']]],creg:['COUNTER',[['high','Above'],['low','Below']]]};
const NL=6,IDX=[0,1,2,3,4,5];
const TUNE=[];
const P={bpm:112,key:1,set:0,glide:.5,det:.45,filt:1,space:.45,pump:.35,quant:'bar',pre:2,bars:1,slide:'smooth',lead:'smooth',
  spread:.6,stag:.3,drift:.3,arr:'curve',lbars:4,chd:.85,mot:.4,snd:'saw',lead:'bell',lmode:'pluck',scene:'mirage',bright:1,lq:.8,frhy:'off',lin:'off',pulse:.5,pshape:'mix',prate:'med',bloom:.5,flick:'light',wave:'sawtooth',uni:5,apat:'spiral',arate:'32',aoct:2,creg:'high',bpat:'gate',dpat:'four',swing:0,vol:.8,seed:3};
try{Object.assign(P,JSON.parse(localStorage.getItem('gliss-v3')||'{}'))}catch(e){}
if((P.v||0)<4){P.bpat='hold';P.arate='16';P.v=4}
const GRIDS={four:{k:[0,4,8,12],s:[4,12],h:[2,6,10,14],c:[],o:[],p:[]},break:{k:[0,10],s:[4,12],h:[0,2,4,6,8,10,12,14],c:[],o:[],p:[]},half:{k:[0],s:[8],h:[0,2,4,6,8,10,12,14],c:[],o:[],p:[]},clear:{k:[],s:[],h:[],c:[],o:[],p:[]}};
const GROWS='kshcopmb';
const mkGrid=n=>{const o={};for(const k of 'kshcop')o[k]=Array.from({length:16},(_,i)=>(GRIDS[n][k]||[]).includes(i)?1:0);o.b=new Array(16).fill(0);return o};
const fixGrid=g=>{if(!g)return g;for(const k of GROWS)if(!Array.isArray(g[k])||g[k].length!==16)g[k]=new Array(16).fill(0);return g};
if((P.v||0)<5){P.pre=4;P.arr='curve';P.grid=mkGrid(P.dpat||'four');P.v=5}
if((P.v||0)<8){Object.assign(P,{pre:16,mot:.4,snd:'saw',scene:'mirage',bright:1,lq:.8,chd:.85,space:.7,frhy:'off',lin:'off',arr:'glide',wave:'sawtooth',uni:5,det:.45});P.v=8}
if(P.v<6){Object.assign(P,{arr:'glide',slide:'smooth',spread:.15,stag:0,pshape:'tri',prate:'slow',pulse:.55,flick:'off',drift:.15,arate:'16'});P.v=6}
if(P.v<9){Object.assign(P,{spread:.15,stag:0,slide:'smooth'});P.v=9}
if(P.smpA==null)P.smpA=0;if(P.smpB==null)P.smpB=1;if(P.smpTune==null)P.smpTune=0;if(P.grid)fixGrid(P.grid);if(P.gridB)fixGrid(P.gridB);if(!P.gedit)P.gedit='A';if(P.bvar==null)P.bvar='0';
const save=()=>{try{localStorage.setItem('gliss-v3',JSON.stringify(P))}catch(e){}};

