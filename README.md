# Gliss

A live-playable synth for gliding chords, by Superrated. Version 1.000.

Six chord pads, and every note of the chord slides to the next chord as its own line. Add arps, a bassline, a beat and a lead on top, loop it, arrange it with scenes and play it as a song, all from a phone.

Gliss is one HTML file with no build step and nothing to install. It runs in any modern browser on a phone, tablet or computer. Inside the app, **Help › 📖 Full guide** explains everything chapter by chapter.

## Run it

- **As an app (recommended):** open **https://superrated.github.io/Gliss/** on your phone or tablet.
  - Android (Chrome): menu ⋮ → **Install app** (or "Add to Home screen").
  - iPhone / iPad (Safari): Share → **Add to Home Screen**.
  - Or tap **⬇ Install Gliss as an app** at the top of the Start a jam screen (also in Help). On iPhone it shows the steps.
  - It then opens full screen from its own icon, works offline, and updates itself when a new version is online.
- **In a browser:** open the same link, or download `index.html` and open it in Chrome, Edge, Safari or Firefox.

To publish it yourself: Settings → Pages → deploy from the `main` branch, root folder.

On iPhone, switch the silent switch off, or web audio may stay muted.

## What it does

**Jam**
- Six chord pads in 14 chord sets plus 4 of your own. Tap: the chord lands on the next bar. Two taps: two chords in a bar. Swipe up/down: brighter or darker. Swipe left: the borrowed chord from the minor key (♭). Swipe right: the bass moves to the 3rd, then the 5th (C/E). **Long-press: pick the root and chord type yourself.**
- Ten big moves: **Build** (hold, let go to drop), **Echo**, **Freeze**, **Breathe**, **Pedal** (the bass holds while chords move), **Arp** (left half: Arp 1, right half: Arp 2; hold: Dissolve), **Octave**, **Stab**, **Turn** (a passing chord before each change), **More**. Tap to lock, hold to use while held.
- More: Spark (an air layer), Octave up, Smear, Softer, No chords, six Vary moves and a **Song row**: Riser, Sweep, Stop, Vary and End.
- Under the pads: Lift (key change), chord length, stab style and **↶ Undo**.
- Next to the pads: **Filter** pad, **Mute** (tap to switch a part on or off, including the beat and bassline; hold to solo) and **Energy** (one intensity slider from Hushed to Peak).
- **Scenes A–D:** ＋ Save then a slot stores the whole jam; tap a scene to switch on the bar (with a 3-2-1 countdown); hold it to name, morph, copy or clear it.
- **Loops:** record 2–16 bars with a count-in (chords, moves, the filter pad, Energy and Mutes); overdub, loop B, chain, edit, save as MIDI.

**Play**
- A **lead strip** and a **bass strip**: slide to play notes that always fit; higher on the strip is brighter. Notes play instantly (or snap to the beat).
- Under each strip: follow the chords or stay in key, **Hits** (hold a note and it repeats in rhythm), Scoop, a second Voice, Strum, Dive.
- **Rec** loops for lead and bass, 16 bass presets, and full sound panels (22 lead sounds, glide on/off, range, sustain and more).
- A live picture of what you play.

**Glide** — the chord change as a picture: drag the start, pick how lines arrive and move, timing, chord starts, note runs, gravity and **Push** (chords land an 8th note early).

**Sound** — presets, chord sounds (including FM piano and Choir aah), two arps (shapes such as Inclusive, Converge, Thumb, Pattern, Walk, Random; gate and chance), advanced settings and **Mix ▾**: levels, EQ per part, glue, width, reverb and delay types, textures.

**Beat** — 8 drum kits (including Punchy and Breaks), fills, a 16-step grid with kick, snare, hats, open hat, clap, perc, **your own sample** and a bass row; accent and soft steps; part B; tempo, swing and kick duck.

**Keep your music** — four save slots, WAV recording, a MIDI file of every part (chords with your swipes and Push, lead, lead and bass loops, bassline, drums with accents, both arps), a song file, undo. Settings and scenes survive a reload.

**Phone-friendly** — no scrolling pages, swipe between tabs, a tablet layout (Jam next to the other page), a true-black screen option, low latency, idle voices sleep to save battery, and an Eco mode for weaker phones.

## Tech

Pure Web Audio API and plain JavaScript in a single file, with no libraries. Settings and saves are stored in the browser's localStorage. A small service worker keeps it working offline on the GitHub Pages version.

## License

Copyright © 2026 Superrated. Gliss is licensed under the [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0): free to use, change and share for noncommercial purposes. See [LICENSE.md](LICENSE.md). Music you make with Gliss is yours.

## Changelog

- **1.027** — **Stems**: Export › Record stems saves drums, bass, chords, lead, arps, effects and the full mix as separate WAV files in one zip, all the same length (60 s max). Stems are taken before the master and 12 dB lower so nothing clips.
- **1.026** — **One bassline**: the bassline is always the bass loop on Play. A vibe, the bass row on Beat or a ready-made pattern fills it automatically (the Rec button shows "auto bassline"); record on the bass strip and your take replaces it; delete your loop and the automatic one comes back. Overdub on the automatic loop to change parts of it.
- **1.025** — Simpler bass: once you record a bass loop, it replaces the automatic bassline (bass row or pattern) completely; clear the loop and the automatic bassline comes back. No more mixing of the two in the gaps.
- **1.024** — **Contemporary pass**: every vibe sets its stereo width and keeps the low end in mono; Night drive gets a clap, chord sidechain, plate and ping-pong; Lo-fi a gentle pump; Liquid rain more room. **Midnight jazz**: arps start on, a vibraphone-like bell in swung 8ths over two octaves with accents, a soft quarter-note second arp. New arp speed **1/8 swing** (also in Neo-soul).
- **1.023** — **Edge**: an exciter in the master makes new upper harmonics from the mids, so mellow sounds cut through without getting louder (stronger in Neo-soul, Afro dusk, Deep dub, Midnight jazz, Lo-fi; off in Eco). Crisper Brush kit (brighter, louder hats and snare), more attack on Wurli and Rhodes.
- **1.022** — Brighter FM piano (more bite on the attack) and Wurli; Deep dub's filter a little more open with less sub; Neo-soul's sub lighter and ducking more under the kick.
- **1.021** — **Pro master**: a look-ahead true-peak limiter (catches peaks before they happen, also between samples). **Mix ▾ › Meter**: momentary, short-term and integrated loudness (LUFS), peak, stereo correlation and the balance of lows, low mids, presence and air against where commercial tracks sit. **Export › WAV loudness**: As played, Streaming −14 or Loud −9 LUFS, levelled after recording with peaks under −1 dB, and dithered. Vibes re-levelled to −10 LUFS with everything on.
- **1.020** — **Sound and vibes**: a presence lift (around 2.8 kHz) in the master and less low boost, lighter glue compression, every vibe levelled to about −10 LUFS with everything on and volume at max. Every vibe now uses the newer features where they fit: Drum feel (human feel, ghost notes, snare layer, crunch, room), a master style, chord/arp brightness; Midnight jazz gets jazz ornaments, the jazz Answer voice and a lighter bass.
- **1.019** — **Tidier screens**: on phones the page tabs sit at the bottom, in thumb reach. One Undo (↶) in the loop row instead of two. Key ↑, chord length and Stab are bigger. Taller tap targets, Stab always shows ▾, tidier Sound page, Glide's Arrive pictures in two rows so the page fits. Help shows a one-line performance summary; Details ▾ opens the numbers.
- **1.018** — **Tablet and desktop**: on wide screens Jam always has a second page beside it (Play to start with). On tablets in portrait the picture gets the spare room and text and controls are larger.
- **1.017** — **Loudness**: the master no longer squashes. With everything at maximum the vibes land at about −10 LUFS (−9 to −11.4) with the limiter at rest; normal playing is a little quieter than before. The chord set list fits without scrolling.
- **1.016** — **Status line** on the Jam picture while playing: loop and bar (or recording), the part, the moves that are on and what is muted.
- **1.015** — **Pickers**: buttons that used to cycle (Play: Notes, Repeat, Ornament, 2nd voice, Strum, Keys, Dive; Jam: chord length; Glide: Chord starts, Pad glow, Early chords) now open a list of every choice with a one-line explanation. **Plainer names**: Lift → Key ↑, Turn → Passing chord, Smear → Slow glide, Wash → Big reverb, Gravity → Pad glow, Push → Early chords, Hits → Repeat, Voice → 2nd voice.
- **1.014** — Jazz reworked around your own playing. **Ornament › Jazz** (Play, under the lead): quick notes that circle the note you go to, little runs over big jumps, a turn on a held note. **Voice › Answer**: pause your lead and a soft piano answers with a lick that lands on the next chord. **Jazz style** (Smooth, Bebop, Blues) for both. The Jazz hands button is gone; Jam is back to five moves per row. Licks use 16th notes at slower tempos.
- **1.013** — **Jazz hands**: a new move on Jam. Hold it and a soft piano plays jazz licks that fit each chord and land on a strong note (3rd or 7th) of the next one; every lick is built new. Options in Play › Lead Sound ▾ › Jazz: style (Smooth, Bebop, Blues), sound (soft piano, vibes, reed), range. Level in Mix ▾. Sound page: Volume moved to Mix ▾ › Levels, Space only in Mix ▾ › Space, Tremolo speed is now a slider next to Tremolo.
- **1.012** — **Bloom** moved to the Glide page next to Motion (it only works on Motion's pulse). It now reads Off / Subtle / Wide / Huge, and is dimmed with "needs Motion" while Motion is Still. Motion's middle setting is called Gentle (no longer Breathe, which is a move on Jam).
- **1.011** — **Drum feel ▾** on the Beat tab: Human feel (looser timing and loudness), Ghost notes, Kick tune and length, Snare layer (clap or rim, chosen per kit), Crunch and Room (a short room on snare and clap). Hats vary in brightness and length on every hit.
- **1.010** — The loop editor opens without a loop (tap the loop bar): it starts an empty loop on the current chord, to write block by block. **▶ Listen** in the editor plays and stops the loop.
- **1.009** — **Loop editor**: the second tab is now Layers and moves. Every move (Stab, Turn, Pedal, Swell, Shimmer, Echo, Wash, Build…) can be switched per half bar, and each half bar can have its own stab style.
- **1.008** — **Mastering**: four master styles (Clean, Warm, Punchy, Loud), Tone low and high, and a live meter (output, glue, limiter) in Mix ▾ › Master. Reverb, delay and texture have their own **Space** tab; every mixer tab fits without scrolling. **Overload guard**: once a second Gliss checks how the phone copes and takes weight off in three steps (lighter picture and a wider margin, Eco sound, maximum saving), then steps back after 20 calm seconds.
- **1.007** — Stabs send a little of themselves into the reverb (tight, not dry). With Turn on, the passing chord always gets its own stab, whatever the rhythm style.
- **1.006** — Stabs are real stabs: a hard front, full level held for part of the gap to the next hit, then a clean cut to silence. The filter has its own envelope (bright attack, decay to a held level, release with the cut). Each rhythm style has its own length, brightness and ring, and the Stab length slider scales it.
- **1.005** — Fix: the count-in for lead and bass recording played two ticks at once (the old click and the new one). Only the new one is left.
- **1.004** — The playing chord pad stays yellow in two cases where it lost its colour: when you tap or swipe the pad that is already playing, and during the passing chord that Turn plays.
- **1.003** — Coming back from another app: after more than a second away, Gliss builds a fresh sound engine and carries on with the whole jam (from the top of the loop), instead of resuming one that crackles. New rain texture: a gentle bright hiss with slow gusts and a few tiny drips, no rumble.
- **1.002** — **Clock offset** for MIDI clock (Sound › Advanced): move Gliss up to 80 ms earlier or 40 ms later against the other device.
- **1.001** — **Follow MIDI clock**: Sound › Advanced › MIDI clock › Follow. Gliss takes its tempo from another device's clock, locks its beat to it, and starts and stops with the transport (Start, Continue, Stop). Needs a browser with MIDI (Chrome on Android or a computer; not iPhone or iPad), on the app page.
- **1.000** — Version 1. The same app as 0.965, no longer marked experimental.
- **0.965** — Guide and both tours cover the latest additions: parts and SONG ▾, the record count-in, start on your first note, the Keys button and loops that keep their notes.
- **0.964** — Lead and bass loops keep their notes when you change Keys (or Range) after recording. Loops recorded before this update still follow the setting.
- **0.963** — A **Keys** button under the lead and bass strips: many, medium or few keys (few keys are wide and easy to hit).
- **0.962** — Start on your first note, while the music is stopped: tap Rec (the strip shows PLAY TO START), and your first touch starts the music and the recording together on beat one.
- **0.961** — Better count-in for lead and bass recording: a big number on the strip, a clear pitched tick on every beat (higher on the "one", never in a WAV recording), always at least three ticks (if the bar is nearly over, the whole next bar is counted), and a soft click on each beat while recording when no drums play.
- **0.960** — Fix: Gliss did not start (no vibes, no sound) when it was reopened with an LFO set to "In time", which four vibes do.
- **0.959** — A song is its four **parts** A B C D (the scenes, renamed). **SONG ▾** on the Jam tab opens the song sheet: name the song, four save slots, and save or load the whole song as a file (with your sample). Recording a lead or bass loop is clearer: the strip counts down (REC IN 3, 2, 1, with ticks), turns red with the bar number while it records, and buzzes at the start. Removed the separate A / B loops for lead and bass.
- **0.958** — Vibes use the LFO in time: Deep dub (bass, 4 bars), Trance lift (lead, 1/8), Eerie 84 (lead, 1 bar), Monolith (lead, 2 bars). Guide and both tours cover the latest additions: LFO in time, echo Off, strip height = brighter and longer, the analog leads, Timing › Steady, the bass variation and the loop A / B switch on Jam.
- **0.957** — Lead and bass LFO can run **in time** with the music: the speed slider then picks a note length (4 bars … 1/16).
- **0.956** — Changing Timing (Fast / Steady) no longer loses your jam: chords, loops, scenes, mutes and settings come back on the first tap. On the lead strip, plucked notes ring longer the higher you play and stop shorter lower down.
- **0.955** — The rain texture is soft now: a steady wash with small muffled drops instead of loud, sharp crackles.
- **0.954** — Basslines have an A and a B pattern in every vibe: on the bars where the beat plays part B, the ready-made bass rhythms (hold, pulse, offbeat, 16ths, gallop) climb through the fifth to the octave. The lead and bass loop A / B switch on Jam is now the whole lower half of the Lead and Bass mute buttons.
- **0.953** — Switch the lead and bass loops (A / B) from the Jam tab: in the Mute view, Lead and Bass each have a small loop A / B button.
- **0.952** — Phonk drift replaced by **Neon funk** (electro funk: chopped poly stabs, a talking lead, popping funk bass, claps and cowbell). Night drive: back to the rolling Reese octave bass (the sliding 808 did not work with its octave pattern).
- **0.951** — Eerie 84 uses the Solo saw lead and Night drive the Fat mono lead.
- **0.950** — Lead echo has an **Off** option. Four classic analog lead sounds: **Fat mono**, **Reso sweep**, **Solo saw** and **Soft triangle**.
- **0.949** — The note run varies by itself: it climbs or falls with the direction of the chord change, and its shape (straight, two-steps-forward-one-back, wide skips, a short late burst, overshoot and return), rhythm (even, speeding up, swung) and loudness curve change from chord to chord. No new settings.
- **0.948** — The note run before a chord (Glide › Before chord) now plays in your arp sound instead of one fixed sound.
- **0.947** — Afro dusk: the jumpy rubber bassline replaced by a deep sub on the offbeats.
- **0.946** — Performance: a **meter** in Help (sound engine load, dropouts, late timers, with a hint what to change), a **Timing** setting in Sound › Advanced (**Fast** or **Steady**: bigger steps, no stutter in busy moments, a touch more delay), and metallic hats now reuse one set of oscillators instead of making six new ones per hit. Sunday bossa replaced by **Afro dusk** (warm afro house: FM piano, kalimba, soft pluck, rubber bass).
- **0.945** — **Octave** (the chord jumps an octave up) takes Wash's place in the main moves; Wash moved to More. Filter / Mute / Energy is now one big button that steps to the next view on each tap (the three small buttons were too tiny). A red dot on it shows when something is muted.
- **0.944** — A **Vibe ▾** button on the picture (Jam tab) to pick another vibe at any time. Borrowed pads are much clearer: a dashed coloured border and a "♭ BORROWED" label; pads with a moved bass note keep their right arrow lit. The Borrow button is gone (swipe a pad left instead).
- **0.943** — Monolith glides longer into each chord (Smear, Cascade, scoop) and is more ethereal (pitch drift, air layer, bell arp, voice lead).
- **0.942** — Synthwave replaced by **Monolith**: maximum-impact cinema with a wall of saws, wild slow glides in big leaps, an octave shimmer and a deep sub; chords last two bars.
- **0.941** — Hyper bounce replaced by **Eerie 84**: a slow analog arpeggio over dark pads, pulsing bass, a heartbeat kick and tape hiss, like an 80s mystery score.
- **0.940** — Guide: a new page "Your own sample" and the SMP row on the Beat page. Both tours mention the sample slot (the long tour has 37 steps).
- **0.939** — **Sample slot**: one short sound of your own on a new SMP row in the beat grid. Record from the microphone or load a file; trim the start and end and tune it ±12 semitones. Kept small on purpose (mono, 11 kHz, 8-bit, at most 1.5 seconds), stored on the device.
- **0.938** — Two new vibes: **Phonk drift** (cowbell tune, fuzz sub) and **Hyper bounce** (zap lead, donk bass). Arp 2 gets the four new arp sounds. The MIDI file now carries recorded Mutes (channel volume) and Energy (brightness on the chords). A guide page lists the newer sounds.
- **0.937** — Four new bass presets (**808 slide**, **Donk**, **Rubber**, **Fuzz sub**) and four arp sounds (**Supersaw pluck**, **Kalimba**, **Glass pluck**, **Vocal blip**). Four new sound presets built on the new colours: **Phonk**, **Hyper pop**, **Afro dusk**, **West coast**. Vibes use them: Night drive has the sliding 808, Neo-soul the whine lead, Lo-fi the kalimba, Trance lift the supersaw pluck, Synthwave and Liquid rain the glass pluck. A **long tour** (36 steps, under Help) next to the short one. Volume check: chord sounds, leads and arps evened out. Fix: filter-style stabs (Pump, Wobble, Gate…) now show in the picture.
- **0.936** — Four new lead sounds: **Cowbell** (tuned, short), **Hyper** (buzzy with a pitch zap), **Whine** (a pure tone that slides slowly) and **Soft pluck** (round, made for long echoes; Deep dub now uses it).
- **0.935** — Two new drum kits, **Punchy** (heavier kick with a beater click, fat snare) and **Breaks** (boxy kick, cracking snare with room). Two new chord sounds, **FM piano** (80s electric-piano ring) and **Choir aah**, with presets FM keys and Choir. Vibes updated: Neo-soul plays FM keys with Push, Floating has the choir, Festival and Trance lift use Punchy, Lo-fi and Liquid rain use Breaks, Midnight jazz has Turn, Synthwave walks the bass with G/B. Every vibe now starts clean (no leftover swipes, Push or Pedal). Loops also record **Energy** and **Mutes**. Steadier timing: when the phone is briefly busy, Gliss waits a moment instead of firing missed notes at once (no more glitch and tempo jump); if it keeps happening, Eco mode switches itself on.
- **0.934** — Left and right swipes on a pad work like up and down (they no longer need to end on the same pad), with small ◀ ▶ arrows that light up while you swipe.
- **0.933** — Swipe a chord pad **left** for its borrowed chord (♭ on the pad), **right** to move the bass to the 3rd, then the 5th (slash chords like C/E); kept in saves, loops and the MIDI export. **Pedal** is now a main move button next to Turn; Borrow (hold for all chords) moved to More.
- **0.932** — Borrow and Turn are now main move buttons (two rows of five). Bigger sliders that fill the Sound tab. The lead sound is chosen in the lead's Sound ▾ panel, which frees space in the lead row.
- **0.931** — MIDI export includes the other lead and bass loop (A or B) as extra tracks, and plays Push timing. Save slots and Undo keep the lead and bass A/B loops. Guide and tutorial mention Push, Borrow, Turnaround and the A/B loops. Layout: drum rows show their names (Kick, Snare…), the lead octave button reads "Oct", clearer A/B labels.
- **0.930** — Arrangement tools: **Push** (Glide tab: chords land an 8th note before the bar), **Borrow** (hold for darker chords from the minor key) and **Turnaround** (a passing chord just before each change) as moves. Lead and bass each get their own **A / B** loops, separate from the chord loops.
- **0.929** — Switching apps: Gliss fades out and pauses its sound engine while you are away, then picks up where it was and fades back in (no more crunchy, warbly catch-up). Fix: Chords, Lead and Arp no longer show red in Mute when they are not muted.
- **0.928** — Dark techno replaced by **8-bit quest** (a retro game adventure: square-wave lead, fast chip arps, gallop bass). Fix: the guide's Moves chapter was missing its first page.
- **0.927** — Scenes: ＋ Save then a slot (no accidental saves), a 3-2-1 countdown, hold a scene for its menu (name, morph, copy, clear). MIDI export adds Arp 1, Arp 2, the preset bassline, drum accents and your own pad chords. Sharper vibes: Festival (replaces Anthem), Sunday bossa (replaces Lounge keys), a livelier Lo-fi and a Deep dub that carries on phone speakers. Guide, help and tour updated.
- **0.926** — 4 new vibes (Trance lift, Liquid rain, Midnight jazz, Dark techno); 4 new bass presets (Slow Reese, Funk pluck, Tempo wobble, Warm hum) and a bass Off option; lead and bass Rec stop by themselves after a set length (1, 2, 4, 8 bars or Free; hold Rec to choose) and the button shows the bar count and when it is closing.
- **0.925** — LFO speed and depth sliders for the bass (Play › bass Sound ▾; each bass sound sets its own starting values) and for the lead filter (Play › lead Sound ▾ › Sound).
- **0.924** — Energy is now an intensity slider (Hushed → Mellow → Normal → Driving → Peak: brightness, drive, hat density, kick duck; never switches parts). Vibrato and tremolo from the picture carry on through chord changes.
- **0.923** — Before chord shown as six picture cards on the Glide tab. Beat and Bassline buttons removed: the Mute buttons Drums and Bass switch them (and start them when off). Wash takes the free spot among the big moves.
- **0.922** — Fix: Gliss could stop working at startup when the pad was left on Energy (no vibes window, pads not responding).
- **0.921** — Fix: while a chord loop plays, tapping a pad queues the chord again (it lands on the next bar, then the loop carries on); changing the loop itself happens in Overdub.
- **0.920** — Build: hold it and tap a pad with another finger to pick the drop chord (two fingers no longer cancel each other); swipe up/down also on the chord that plays; bigger More buttons in groups of three; Arp button: left half Arp 1, right half Arp 2.
- **1.0 / 0.919** — Long-press pad editor, accent and soft beat steps, Energy slider, Song row (Riser, Sweep, Stop, Vary, End), scene morph, true-black screen, screen-reader labels, code clean-up.
- **0.918** — Lower latency (interactive audio mode, shorter look-ahead, instant strips) and sleeping idle voices.
- **0.917** — Arp button switches Arp 1 / Arp 2 / both; arp settings in every preset and vibe; tablet layout.
- **0.916** — Swipe between tabs, count-in and record buzzes, bigger More buttons.
- **0.915** — New arp shapes, gate and chance, Arp 2; all 16 beat steps on one screen.
- **0.912–0.914** — Spark becomes an air layer, chord loop survives Stop/Play, full guide.
- **0.909–0.911** — Stab always responds, stronger Breathe, updated help and tour.
- **0.908** — Layout pass on every tab.
- **0.904–0.907** — More arp and lead sounds, bass presets, half-height strips with up/down tone, glide on/off, follow chords or key, Hits, MIDI export of all parts, global undo.
- **0.903** — The redesign: Jam with eight big moves, scenes, Play page with lead and bass strips, Glide page, mute and solo, mix and master. The version before stays on the `parked-0.894` branch.

## How the code is organised

The app you open is still one file, `index.html`, so it loads fast and works offline. That file is **built** from smaller parts in `src/`:

| File | What is in it |
|---|---|
| `src/shell.html` | the page itself (buttons, tabs) |
| `src/gliss.css` | the looks |
| `src/js/01-data.js` | chord sets, sounds, presets, drum kits |
| `src/js/02-state.js` | settings and the musical state |
| `src/js/03-audio.js` | the sound engine |
| `src/js/04-chords.js` | chord changes |
| `src/js/05-voices.js` | arps, drums and other voices |
| `src/js/06-clock.js` | timing, loops, moves |
| `src/js/07-record.js` | WAV and MIDI export |
| `src/js/08-ui.js` | buttons and menus |
| `src/js/09-scope.js` | the live picture and the tour |
| `src/js/10-glide.js` | the Glide page, vibes, guide |
| `src/js/11-song.js` | scenes, Energy, song tools |

After changing anything in `src/`, run `python3 build.py` to make a fresh `index.html`. Do not edit `index.html` by hand; the next build would overwrite it.
