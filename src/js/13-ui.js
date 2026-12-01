
/* ---------- option pickers: buttons that used to cycle now show every choice at once, each with a one-line hint ----------
   The old button keeps doing the work: picking a choice taps it (quietly) until it shows that choice. */
var optBusy=false;
const OPTS={
  lfolb:['lfol','Lead notes',[['chord','Follow the chords','The strip changes with every chord, so every note fits.'],['key','Stay in key','The strip keeps the key\'s notes: more freedom, some notes rub.']]],
  bfolb:['bfol','Bass notes',[['chord','Follow the chords','The strip changes with every chord.'],['key','Stay in key','The strip keeps the key\'s notes.']]],
  lrepb:['lrep','Lead repeat',[['off','Off','One note per touch.'],['8','8ths','Hold a note and it repeats in 8th notes.'],['16','16ths','Hold a note and it repeats in 16th notes.'],['gal','Gallop','Hold a note: da-da-dum, da-da-dum.'],['off8','Offbeat','Hold a note and it plays between the beats.']]],
  brepb:['brep','Bass repeat',[['off','Off','One note per touch.'],['8','8ths','Hold a note and it repeats in 8th notes.'],['16','16ths','Hold a note and it repeats in 16th notes.'],['gal','Gallop','Hold a note: da-da-dum.'],['off8','Offbeat','Hold a note and it plays between the beats.']]],
  scoopb:['scoop','Ornament',[['off','Off','Plain notes.'],['lead','Scoop','Lead notes slide in from just below.'],['all','Scoop all','Lead and chords slide in.'],['jazz','Jazz','Quick notes circle the note you go to; a turn when you hold. Style under Sound ▾ › Play.']]],
  respb:['resp','Second voice',[['off','Off','Only your lead.'],['counter','Counter','Its own line that follows the chords.'],['echo','Echo','Plays your lead loop again a bar later, an octave up.'],['mirror','Mirror','Plays your lead loop upside down, a bar later.'],['harm','Harmony','Plays along with your lead loop, a few notes higher.'],['answer','Answer','Pause your lead and a soft piano answers with a jazz lick.']]],
  strum2:['astrum','Strum',[['off','Off','No strum.'],['on','On every chord','The lead strums each new chord.']]],
  lkeysb:['lzoom','Lead keys',[['0','Many','Wide range, smaller keys.'],['1','Medium','In between.'],['2','Few','Big keys, easy to hit.']]],
  bkeysb:['bzoom','Bass keys',[['0','Many','Wide range, smaller keys.'],['1','Medium','In between.'],['2','Few','Big keys, easy to hit.']]],
  bdiveb:['bdive','Bass dive',[['off','Off','The bass jumps straight to each new note.'],['on','Dive','The bass dips into each new chord from below.']]],
  qbtn:['quant','Chord length',[['bar','1 bar','A tapped chord starts on the next bar.'],['2bar','2 bars','Each chord lasts two bars.']]],
  gqc:['quant','Chord starts',[['bar','Next bar','A tapped chord starts on the next bar.'],['2bar','Every 2 bars','Chords change every two bars.'],['beat','Next beat','Starts on the next beat.'],['now','Right away','Starts the moment you tap.']]],
  ggravc:['grav','Pad glow',[['on','On','Pads that follow nicely from the chord you are on glow softly.'],['off','Off','No glow.']]],
  gpush:['push','Early chords',[['off','Off','Chords land on the bar.'],['on','On','Chords land an 8th note early, for drive.']]]};
function optPick(id){const sp=OPTS[id];if(!sp)return;const [k,title,o]=sp,el=document.getElementById(id);
  $('#pbox').innerHTML='<h2>'+title+'<button class="chip" id="pclose">Done</button></h2><div class="setl optl">'+o.map(([v,n,h])=>`<button data-v="${v}" class="${String(P[k])===v?'on':''}"><b>${n}</b><small>${h}</small></button>`).join('')+'</div>';
  $('#pclose').addEventListener('click',()=>$('#pick').classList.remove('open'));
  $('#pbox .optl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;
    optBusy=true;for(let i=0;i<8&&String(P[k])!==v;i++)el.click();optBusy=false;
    if(String(P[k])!==v){P[k]=v;save();UIR.forEach(f=>f());paint();if(window.gMark){gMark();drawGlideAll()}}
    $('#pick').classList.remove('open')});
  $('#pick').classList.add('open')}
document.addEventListener('click',e=>{if(optBusy||!e.isTrusted)return;const x=e.target.closest&&e.target.closest(Object.keys(OPTS).map(i=>'#'+i).join(','));if(!x)return;
  e.stopImmediatePropagation();e.preventDefault();optPick(x.id)},true);
