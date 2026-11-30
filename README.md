# Gliss

**What's new in 0.903** (the redesign; the previous version stays on the `parked-0.894` branch):
- **Jam:** eight big moves (Build, Echo, Freeze, Breathe, Arp, Beat, Stab, More) with press, hold and tail feedback; More holds the other moves. Hold Beat for a fill into the next bar.
- **Scenes A–D** next to Rec: save the whole jam (chord loop, lead and bass loops, locked moves, filter, mutes); a saved scene takes over at the next bar.
- **Play tab:** the six chords at the top, a big **lead ribbon** and a **bass ribbon**, each with its own **Rec** (tap to record from the next bar, tap to close, tap to overdub; hold for copy to the other ribbon, double, keep half or delete). Both ribbons show the chord glow; pinch a ribbon for fewer, wider notes. All lead and bass settings live here: the lead **Sound ▾** panel has a *Sound* tab (plays, shape, layer, echo, tone, unison) and a *Play* tab (slide, range, loop feel, sustain, notes, second voice, scoop, strum, glide); the bass **Sound ▾** panel has range, loop feel, sound (Reese, Sub, Acid, Pluck, Wobble), bassline pattern, a squelch pad, glide, sub, drive and duck under kick. Opening one panel folds the other ribbon away. Scoop, Voice and Strum switches stay at the bottom.
- **Mute and solo:** the FILTER / MUTE switch next to the filter pad on Jam turns it into five big buttons (Chords, Lead, Arp, Bass, Drums): tap to mute, hold to solo.
- **Bassline** (was Reese) plays the pattern chosen under Sound › Arp & bass, or your own bass row from the Beat tab.
- **Glide tab:** the chord change as a picture (drag the start point, tap to hear), Arrive and Lines move as drawings, glide time, uneven speed, one by one, chord starts, before chord (now with Cascade), and Gravity (pads glow by how strongly they pull; the lines lean towards your choice).
- **Sound tab:** three sections: Sound (presets, chord sound, vibrato, vibrato delay (late vibrato on chords), tremolo, Scoop (notes slide in from below), Answer (a second voice echoes, mirrors or harmonises your lead loop), Bass dive. tremolo), Arp, and Advanced (filter type, ensemble, tape, voicing, stack, phone load). Touch the glide view for live vibrato (left-right) and tremolo (up-down). Loop repeats moved to the Loop ▾ menu; Stab style is on Jam only; Strum is on Play only.
- **Stab styles:** Doubles, and filter styles Fade, Swell, Breath, Dub chops, Steps and Doubles, next to Pump, Wobble, Gate and Sweep.
- **Beat:** open hat and perc rows, a Bass row (root, fifth, octave), and a part B that plays every 4th or 2nd bar.
- **Start a jam:** the eight vibes each set chords, sound, playing feel, a matching beat with part B and a bass row, and the layers that are on.
- **Breathe** uses the notes of the chord that plays and follows chord changes.
- **Drums:** metallic hats on 808, 909 and the new House kit, a snappier kick, a fuller snare and gentle drum-bus saturation. On phones the Beat grid shows 8 steps at a time (tap 1–8 ▸ for the rest).
- **Mix & master** (Sound tab): levels, EQ per part (low cut and brightness for chords, lead and arp), glue, chord width, low end in mono, reverb (Room, Hall, Plate, Cathedral), delay (Ping-pong, Tape, Dub, Slap) and a texture bed (vinyl, tape hiss, rain, air).
- **Kick duck** (Beat tab) now also ducks the arp and the echo and reverb tails. **Build** ends with a reverse cymbal and a sub drop; a held Beat fill gets a reverse cymbal too.
- **Clean headroom:** 6 dB more room before the master saturation, a crossover that keeps the low end flat, and a final safety stage so the output never clips.
- **Saving** keeps everything: beat part B, lead and bass loops, scenes and mutes. Scenes also survive a reload.
- **Interface:** a header that fits small phones (Play becomes ▶ / ■; the WAV recorder lives in Export and shows a red REC while recording), bigger scenes, blue for chosen options and orange for what's on, a one-time tip the first time you tap a button that does something when held, and a shorter tour.


A live-playable synth for gliding chords, by Superrated. Currently an experimental beta.

Six chord pads, and every note of the chord slides to the next chord as its own line. You can add arps, a counter line, a reese bass and a beat, play a lead on top, loop it, and build it into a track.

Gliss is one HTML file with no build step and nothing to install. It runs in any modern browser on a phone, tablet or computer.

## Run it

- **As an app (recommended):** open **https://superrated.github.io/Gliss/** on your phone or tablet.
  - Android (Chrome): menu ⋮ → **Install app** (or "Add to Home screen").
  - iPhone / iPad (Safari): Share → **Add to Home Screen**.
  - Or tap **⬇ Install Gliss as an app** at the top of the Start a jam screen (also in Help). On iPhone it shows the steps.
  - It then opens full screen from its own icon, works offline, and updates itself when a new version is online.
- **In a browser:** open the same link, or download `index.html` and open it in Chrome, Edge, Safari or Firefox.

To publish it yourself: Settings → Pages → deploy from the `main` branch, root folder.

On iPhone, switch the silent switch off, or web audio may stay muted.

## How to play

**Start a jam:** when you open Gliss, pick one of eight vibes (Night drive, Lo-fi, Anthem, Neo-soul, Synthwave, Floating, Lounge keys, Deep dub). One tap sets the chords, sound, beat and tempo; then it is up to you. A 13-step tour runs the first time and covers the loop menu, the loop editor and how to keep your music too.

**Jam page**
- **Chord pads:** tap a pad and the notes glide to it on the next bar (or every 2 bars: the **1 bar / 2 bars** button under the pads). The waiting pad fills up from the bottom; when it is full the chord lands, with a short flash. A tap just after the line still counts as on time.
- **Two chords in a bar:** tap a second pad while the first is still waiting. The first lands on the bar, the second (marked ½) halfway through the chord length (half a bar, or one bar with 2 bars). Tap a waiting pad again to take it back.
- **Brighter / darker:** swipe a pad up for its brighter version, down for its darker one.
- **Chord set (▾ left of the loop bar):** 14 sets of six chords, the key, and ✎ My set 1–4 to build your own (fill one with a ready-made set: Pop lift, Jazz turn, Cinematic, Dorian vamp, Dreamy fourths, Soul ballad, then change what you like) (including 6/9, sus2, m7♭5, quartal and maj7♯5 chords).
- **Lead strip:** slide across it to play notes that always fit the chord. Notes snap gently to the beat, and the chords make room for the lead. While the lead or a hook plays, the arp, counter and sparkle keep to their own ranges.
- **Lead strip glow**: the home note of each chord glows warm on the strip (its 3rd and 5th softly), so you can see where to land. Keep your finger still on a note and a gentle vibrato fades in. **Lead colour** (Shape › Sound): *Dreamy* (default) builds the strip and arps on open, floating extra notes; *In chord* uses exactly the chord on screen.
- **Build** (HOLD row): hold to build tension: the filter opens, a noise riser swells and the snare rolls faster. Let go and it drops on the next bar after a short breath of silence, with a big kick, a crash and a wash of reverb. Tap a pad while holding and that chord lands on the drop.
- **Auto strum** (Strum under the pads, or Shape › Sound) plays a run on every chord change that follows the music: up when the chord rises, down when it falls, shorter when chords change fast, softer and below your lead while you play the strip; Wide strings, Glass night, Sunday dusk, Lift and Rhodes lounge switch it on. **Harp** is a lead sound that rings long with a gentle vibrato, and **Strip sustain** (Shape › Sound) sets how long strip notes ring: Short, Long or Endless.
- **Hook:** play freely on the lead strip; Gliss always remembers your last 2 bars. Played something nice? Tap **Hook** and it keeps repeating, following the chords (with a slightly different ending every second time). To redo it, play again and tap Hook again. Tap Hook without playing to stop it. Hold Hook for a suggested hook.
- **Add / Hold / Vary:** tap to switch on and leave on, hold to use only while held.
  - Add: Arp, Counter, Reese, Beat (tap to cycle full → light → off; light is a soft kick on the 1 with quiet hats), Echo and Wash (hold to throw the chords into a long dub echo or a big reverb that rings on after you let go), Spark (bells)
  - Hold: Freeze, Octave up, Smear, Build, Stab, Softer, No chords.
  - Vary: Low only, Swell, Pulse top, One by one, Shimmer, Pedal (the bass holds its note while the chords move), Breathe (each push spreads the notes apart or pulls them together)
- Under the pads: **Lead** moves the strip an octave, **Lift ↑** moves the whole jam up a step at the next bar (hold for down), **Stab** sets the stab style (plucked rhythms or a filter that pumps, wobbles, gates or sweeps), **Strum** switches the harp run on every chord change. A small dot on a button means holding it does something extra.
- **Filter pad:** left–right sets the cutoff, up–down the resonance.
- **Play / Stop:** Stop fades out gently. Hold it to switch every locked button off at once.

**Loops**
- Tap **Loop** to record 2, 4, 8 or 16 bars (tap the bars chip to change it). The loop keeps chords, the lead, the buttons you lock or hold, and filter pad, Space and Drive moves.
- While it plays, tap a pad to swap the chord in that spot. **Loop A ▾** opens the loop menu:
  - **Overdub:** add buttons, lead and knob moves; tapping a button switches that layer on or off in the loop from that point.
  - **Undo**, **Record / go to loop B**, **Chain** (A A B A, A B A B and more, played by itself), **Edit loop**, **Clear loop** (tap twice).
- **Edit loop** (or tap the loop bar): each block is half a bar. The Chords tab picks its chord, ▼ darker or ▲ brighter variation, Keep last, or Break (the end of the block goes quiet). The Layers tab switches layers on or off per block and removes the lead from a block. At the bottom: Clear lead, Clear moves, Double loop.
- Each loop keeps its own sound, so B can sound different from A.
- With **Loop repeats** set to vary a little (Shape › Chords), loops of 2 bars or more sometimes get a chord in their last half bar that pulls back to the start (a turnaround).

**Shape page**
- **Chord sounds** include laid-back ones: Rhodes and Wurli (electric-piano tones that are struck and ring out, with tremolo), Mellow analog, Dusk pad (both swell gently into each chord) and Deep stab. Laid-back presets: Rhodes lounge, Late night Wurli, Mellow drive, Sunday dusk and Deep dub (dark offbeat stabs, long echoes, deep bass). There is also a hypnotic **Deep** chord set.
- **Phone load:** Auto (default) switches to Eco on weaker phones: up to 3 voices per note, the Clean filter, lighter distortion and a shorter reverb, so it does not crackle. You can also choose Eco or Full quality yourself.
- **Filter:** Clean, or Ladder (a warm analog-style filter whose resonance sings when you sweep the filter pad; used by the warm and laid-back presets).
- **Your own presets:** in the Sound preset list, save the sound you have now as My preset 1–4.
- **Sound:** Sound preset (sets everything in one go; Mirage, Lift, Full and Wild also set motion, space and some buttons), chord sound, lead sound, lead plays, ensemble, tape, voicing and stack.
- **Chords:** Arrive (how notes travel to each chord), when chords start and glide, how lines move, before-chord moves, stab style, loop repeats.
- **Arp & bass:** arp sound, shape (including 3, 5 and 7-step patterns that drift across the beat), speed, range, reese pattern, counter.
- Faders: Motion, Space, Detune, Bloom, Glide spread, Stab length, Lines one by one, Drive and Volume.
- **Save:** four slots that keep the whole song (loops A and B, chain, hook, sounds, mixer). **Mixer:** a level for each layer. **Export:** record a WAV, save the loop as MIDI, or save / open the whole song as a `.gliss` file (safe outside the browser and movable to another device). **Help.**

**Drums page**
- Beat on/off, tap tempo, drum kit (Classic, 808, 909, Lo-fi, Brush) and fills.
- A 16-step grid for kick, snare, hats and clap, with pattern presets.
- Tempo, Swing and Pump.

**Rec** records what you hear and saves it as a WAV file.

On tablets in landscape, the Jam page stays on the left with Shape or Drums on the right.

While playing, Gliss keeps the screen awake and gives a short buzz on pad taps where the browser allows it.

A tour runs the first time you open Gliss. You can see it again under Help on the Shape page.

## Tech

Pure Web Audio API and plain JavaScript in a single file, with no libraries. Settings and saves are stored in the browser's localStorage.

## License

Copyright © 2026 Superrated. Gliss is licensed under the [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0): free to use, change and share for noncommercial purposes. See [LICENSE.md](LICENSE.md). Music you make with Gliss is yours.

## What's new in 0.918 (performance and latency)
- Low-latency audio mode (balanced mode only in Eco)
- Shorter look-ahead: moves and buttons respond sooner (about 90 ms instead of 130 ms)
- Lead and bass strips play instantly; Snap to beat is an option (lead Sound ▾ › Play › Timing)
- Idle voices sleep: silent lead, bell, arp, bass and second-voice synths are unplugged until needed, saving phone CPU

## What's new in 0.917
- Arp button switches Arp 1, Arp 2, both, off (hold: Dissolve)
- Every preset and start vibe sets both arps, arp gate and chance
- Guide, help and tour updated (arp switching, swipe, count-in, a Two arps recipe)
- Tablet layout: Jam and the other page side by side at equal width in landscape, roomier upright layout

## What's new in 0.916
- Swipe left or right to change tab (phones)
- Bigger buttons in More
- Pattern ▾ shows which part (A or B) it fills
- Count-in clicks while a loop waits to start recording, plus phone buzzes on each beat and bar while recording

## What's new in 0.914–0.915
- Full guide under Help: 11 chapters with recipes
- Arp: new shapes (Up-down inclusive, Converge, Thumb, Pattern, Walk, Random), gate length and chance
- Arp 2: a second arpeggio with its own shape, speed, place and sound (More › Arp 2, settings on Sound › Arp 2)
- Beat: all 16 steps on one screen

## What's new in 0.912–0.913
- Spark is now a shimmering air layer over the chords (octave up, fifth on top) that glides along with them
- Fix: a playing chord loop survives Stop and Play, like the lead and bass loops
- Help texts and the tutorial match the current app

## What's new in 0.909
- Stab: no vibe or preset switches it on by itself any more, so one tap always turns it on; it kicks in right away instead of fading in over a bar
- Breath filter style also breathes on every bar, not only on chord changes
- Breathe is much stronger: louder, brighter, faster moving, and the chords step back while it plays

## What's new in 0.908 (layout pass)
- Jam: scenes in their own row, a clearer row under the pads, a taller filter pad
- Play: live picture of lead and bass notes on top, each part's options under its strip, note names in the strips, equal strip heights
- Glide: bigger Arrive cards, the sliders in a Timing card, Chord starts / Before chord / Gravity as tap-to-change buttons
- Sound: options as wide rows, sliders packed in a card, a clear footer (Save, Mix, Export, Help)
- Beat: one toolbar (A/B, B variation, steps, Pattern ▾), the grid fills the page, the playing step lights up

## What's new in 0.906
- Play page: lead and bass strips are half as tall; up/down on a strip = tone (higher is brighter)
- Glide On/Off for lead and bass
- Lead / Bass notes: follow the chords, or key only
- Lead / Bass hits: hold a note and it repeats in rhythm (8ths, 16ths, gallop, offbeat)
- 8 bass presets (Deep sub, Rolling, Acid line, Offbeat pump, Wobble, Gallop, Dub, Walking), linked to the start vibes

## What's new in 0.905
- New arp sounds: Marimba, Chip, Harp, Wobble
- New lead sounds: Flute (breathy), Sync, Brass (opens up as you hold), Glass pad, Voice aah (vowel shifts as you slide)
- Whistle got a little breath
- Presets and the 8 start vibes use the new sounds

## What's new in 0.904
- Arp styles and sounds now match each preset and each of the 8 start vibes
- New arp sounds: Soft and Acid; arp accents and ratchets
- Hold Arp = Dissolve (chord melts into the arp); Line arp stab style
- MIDI file export of all parts (chords, lead, loops, bassline, drums)
- Global Undo button (↶) under the pads

