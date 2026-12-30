# Motivational stickman videos — house format

Always reply to the user **in Russian**. On-screen text in videos is **English**.
When the user asks for a new video (or "сделай видео", "новый сценарий" etc.), follow this format
without asking again.

## User preferences (latest)
- **No final black text card at the end** (no punch-line card). End on the action shot and fade out from ~29.2 s / last 0.8 s.
- Each fighter/stickman should do a **different action** when attacking (jump kick, remote + bomb, punch flurry, etc.).
- **From now on every stickman is DRESSED, has HAIR and a FACE** (eyes, brows, mouth with moods). Use `stage-common/dress.js`
  (`dressUp(c, {top, tank, shorts|pants, shoe, bib, hood, hair:'curly'|'spikes'|'bun'|'long'|'buzz', hairCol, band, hat, shades})`,
  per frame `c.mood`, `c.sweat`, `c.faceYaw`). Add it to build.sh after crowd.js. Mix wide shots with **quick close-ups** of faces/objects
  (reference: tempt24 "7 TEMPTATIONS", last10 "THE LAST 10 SECONDS"). The winner should do a big physical finish (e.g. dive through the tape).
- **No black outlines on stickmen** (user request): set `c.soft = true` on every character (base.js SOFT mode: gradient fills, thin tonal edges). Detailed hair (gradient curls/spikes, strands), irises, ears, socks/laces/wristbands via dress.js options `sock, stripe, wrist, eye, tie`. Drive hair motion per frame with `c.hb` (bounce), `c.hsw` (sway), `c.speed`. Add small secondary motion (roll, head bob, foot dust) and background life (photographers with flashes, waving flags, fireworks).
- **Clothes must cover the body**: long sleeves (`sl`, `sl2`) + full `pants`, no tank tops/shorts/socks unless the story needs it; only face and hands are bare. Hair styles include `'swept'` (full side-swept hair, good for the hero).
- SFX: **no low/bassy "fart-like" sounds** (no low thumps, no low pitch sweeps, no 120 Hz breath). Use crisp foley: steps, whooshes, chimes,
  glass, clicks, crowd; high-pass the mix at ~200 Hz.

## NEW STYLE (latest, use this from now on)
Reference: the user's own videos PATIENCE vs IMPATIENCE (gold tree with roots), HARD WORK vs SMART WORK (gold boxes + conveyor), EGO vs DISCIPLINE (tall thin tower collapses, wide brick pyramid stands).
- **Minimal dark stage**: near-black background with faint dark curtain folds, soft floor spotlight, no rooms, no HUD panels, no captions, no end card.
- **Two stickmen**, each with a **concept word** over the head (small bold caps: warm orange/red/gold for the wrong mindset, teal or white for the right one). The right-mindset character wears a **small teal headband/cap**.
- **One simple visual metaphor** with a **glowing gold object** (seed/roots/tree, gold boxes, lit bricks). Side by side (or two stacked lanes) and a mostly static camera that slowly pulls out as things grow.
- Optional counter under the label (`— 00 —`).
- **~20–22 s**. The fast/easy way looks ahead first; the slow way pays off big at the end (explosion of growth/output), and the fast way collapses or stalls.
- Keep: white outlined stickmen, SFX only, `tt=1` render, cover + title + hashtags.

## Video format
- Vertical **1080×1920**, 30 fps, **70 s**, H.264 (CRF 18) + AAC 192k.
- Style: **2D stickmen drawn over 3D backgrounds** (three.js, low-poly, ACES tone mapping, bloom, soft shadows).
  Stickmen: white body, thick dark outline, round head, tapered limbs. Hero has a **red glow**,
  people who quit turn **grey** and show an excuse tag over their head.
- Palette: black / white / red `#ff2a3d`. Font: Inter (800–900 weight).
- Story shape: many start → one by one they quit → one stays (discipline beats motivation).
  - **NO intro text card / black title screen at the start** (the user dislikes it). Start with action from frame 1; a small header caption is fine.
  - Twist / low point around 47–55 s.
  - Victory at 55–67 s.
  - Final black card at 67–70 s with a red punch line (e.g. "KEEP CLIMBING.").
- Timing must match the music grid (120 BPM, bar = 2 s, origin 1 s):

  | Time | Section |
  |---|---|
  | 1–13 s | intro (action already on screen, no title card) |
  | 13 s | **drop** (silence gap 12.78–13 s) |
  | 13–43 s | energetic |
  | 43–51 s | calm |
  | 51–55 s | build-up |
  | 55 s | **final drop** (silence gap 54.78–55 s) |
  | 55–67 s | final section |
  | 67.6–70 s | fade |

### Short 30 s variant (user wants to try this next)
Same style and deliverables, but **30 s** and a faster story (fewer beats, more cuts).
`music_hard.py` / `sfx.py` are built for 70 s: add a 30 s arrangement on the same 120 BPM grid
instead of cutting the 70 s track.

| Time | Section |
|---|---|
| 0–5 s | action from frame 1 (panels slide in at 0–0.5 s), no title card |
| 5 s | **drop** (silence gap 4.78–5 s) |
| 5–19 s | quitting montage |
| 19–23 s | low point / build-up |
| 23 s | **final drop** (silence gap 22.78–23 s) |
| 23–27 s | victory |
| 27–30 s | final black card with red punch line, fade out from 29 s |

Template for 30 s: `pushups30/`. It uses a **stacked-panel layout**, which the user likes:
- a header with the DAY pill and captions;
- 3 horizontal "windows", each with its own colour, neon lights and glow (red = hero; purple and blue = others);
- a STREAK counter in each window and a red QUIT stamp when someone gives up.

At the final drop the hero panel goes full screen. Keep the house style: white outlined stickmen and our fonts. Never copy other creators' UI.

`music_hard.py out.wav 30` builds the 30 s track.

Render the 30 s variant in 2 parallel chunks (0–15, 15–30) or 4 chunks of 7.5 s.

## Project layout / pipeline (copy the newest project as a template: `mountain/`)
- Each video lives in its own folder with:
  - `index.html` (importmap three 0.170, seeded `Math.random`, canvas `#out`);
  - `main.js`, which exposes `window.renderFrame(t)` and `window.ready`;
  - `render.js`;
  - `node_modules` symlinked to `../gym-video-3d/node_modules`.
- `main.js` supports these query flags:
  - `s=2&clean=1`: 2× resolution, no UI. Use it for covers.
  - `tt=1`: TikTok safe zones. Keep text out of the bottom ~25 %, the right icon column and the top 150 px.
- Test stills: `node render.js --stills DIR 1,8,16,... 540 960`, then check a contact sheet.
- Full render in **4 parallel chunks** (0–17.5, 17.5–35, 35–52.5, 52.5–70), e.g.:

  ```
  node render.js OUT.mp4 30 T0 T1 1080 1920
  ```

  Pass extra flags via the env var `Q="tt=1"`. Then join the chunks with the ffmpeg concat demuxer, `-c copy`.

## Audio
- **Never use copyrighted music.** Use the original tracks:
  - `same24/music_hard.py`: hard phonk version, the default;
  - `same24/music.py`: softer "No Days Off".
  - Usage: `python3 music_hard.py out.wav`.
- Sound effects are synthesized per video in `sfx.py` (numpy only) and mixed over the music with ducking and a soft limiter. Example: `mountain/sfx.py`.
  - Usage: `python3 sfx.py music.wav out.wav`.
  - For an SFX-only track, pass a silent wav, then apply `dynaudnorm`.

## Deliverables for every video
The user wants **only ONE video file**: rendered with `tt=1`, **SFX only** (no music track).
Do not send the other versions (YouTube hard / no-sound / TikTok hard) unless asked; render only the `tt` pass.
1. One video: `tt=1`, SFX only (`sfx.py` with the silent wav, then `dynaudnorm`).
2. One cover 1080×1920 (composed with PIL from clean 2× stills), with all key text and characters inside the centre 3:4 area (y 240–1680), so it fits both the YouTube and the TikTok cover crop.
3. Title + 5 hashtags (`#shorts #discipline #motivation …`). For TikTok, a caption with a question + `#fyp`.
4. Send the files to the user with SendUserFile.

**Do NOT make the hero muscular by default** (user: no bodybuilder every time; only when the story is about getting jacked). When a hero IS muscular, he must look like a real bodybuilder (traps, round delts, pecs, abs, V-taper with a real waist), never a triangle/wedge torso. See `laugh30/base.js` `drawSticks` torso.

## Channel branding (keep consistent)
- Avatar: `ava2` night portrait (spiky brown hair, teal headband + hoodie).
- Channel slogan: **DISCIPLINE > MOTIVATION. Everyone quits. One stays.**
- YouTube channel banner (night style of the current avatar): `node ava2/shot.js OUT.png yt banner 1440 1.5 2560`, scale to 2560x1440; phone shows only x 507-2053, y 508-931. Vertical version for a pinned TikTok post: `... tt banner 1920 1.5`. Old red muscular banner is retired; the user's avatar is `ava2` night.
- Large binaries (`*.mp4`, `*.jpg`, `*.png`, `*.mp3`) are git-ignored. Keep only code in git.

## Latest prefs (stairs-style videos, slice24)
- Audio: **footsteps only** (walking/running/paws), no music, no comic SFX. The user adds music themselves.
- YouTube cover = **a separate 3D illustration, not a video frame**, in the style of the channel's best thumbnails (PATIENCE, 32k): smooth glossy white 3D stickmen with headbands and angry faces, one big glowing gold hero object in the centre that they fight over, light rays + embers, black background, glossy floor. Title in slanted Anton (`npm pack @fontsource/anton`): small white line + huge cyan gradient line. Everything inside y 240-1680.
  Template: `slice24/cover3d/` (`scene.frag` SDF scene, `node shoot.js 2160 3840 c.png`, same with `1` at the end for the mask, then `post.py c.png i.png anton.woff out.jpg`; about 20 s in total).
- **Newest 3D engine (use for new videos): `stage3d/`** (see its README; examples `mom40/`, `doors40/`, 40 s each, big text header, different disaster or trick in every scene).
- **Best 3D video template: `mom20/`** (whole video in the glossy 3D cover style): `scene.frag` (SDF scene, 3 rigged characters), `timeline.js` (all poses/shots via IK), `anim.js | post.py` (render + glow + pops), `sfx.py` (quiet foley), `cover.py` + env `COVER=1`. 600 frames at 1296x2304 take ~20 min in 3 parallel parts. Render from a copy of the folder, so edits don't affect a running render.
- **"X vs Y" series (best performer: PATIENCE vs IMPATIENCE, LUCK vs CONSISTENCY, ~30k views each): use `duo2d/`** (canvas 2D, side view, 20 s, orange word vs teal word with headband, viewer sees the hidden reward the hero can't see, big golden payoff at ~14-17 s). Examples: `onemore20/`, `invest20/`, `create20/` (`scene.js` + `sfx.py`). Stills: `node duo2d/render.js DIR sheet.jpg 0,5,10`; full: `bash duo2d/make.sh TMP DIR...` (TMP/DIR.wav from sfx.py; ~25 s per video). Covers: `duocover/` (stage3d scene, `OBJ=0|1|2` gem/coin ball/star) + `stage3d/cover.py`.
  **Characters: `duo2d/man.js`** (user asked for a more detailed stickman in this same style): white skin, face with `mood` (calm firm effort tired happy laugh sad shock smug), hair, hoodie, trousers, sneakers, hands; teal + headband = right mindset, coral + curls = wrong one. Set `mood` per story beat and add 3-4 short close-ups via `const SHOTS = [[t0, t1, 'bad'|'good', zoom, [dx, dy]]]`.
  Newest examples: `pain20/` (two scrolling lanes, hazards, crown) and `time20/` (ageing, hourglass, city, dust/gold statue). `man()` also takes `age`, `gold`, `crown`; helpers `crown()`, `hourglass()`. `duocover/`: `OBJ=3` crown, `OBJ=4` hourglass.
- **Covers for `duo2d` videos (user request): in the style of the video, with the same dressed 2D characters** (not the white 3D ones). Use `cover2d/`: split background, both characters big, the video's gold object between them, Anton title on top (`bash cover2d/make.sh TMP anton.woff`, a few seconds for all; add a new entry to `SC`).
- Sound-bait video: `sound14/` (14 s loop, 120 BPM, original full track in `music.py`: beat, bass, chords, hook; `voice.py` places the user's ElevenLabs voice-over phrases on the beats and ducks the music, big Anton text drawn in the scene: install the font to `~/.fonts` first). Structure: knock on the glass -> goal -> task (use the sound, follow) -> crowd counter stops at 999,999 -> finger points to the sound button.
- **David Goggins series (drawn comic style, user request): `comic/ink.js` + `weight42/`** (canvas 2D; `//@include comic/ink.js` in the scene, `render.js` then skips `man.js`). Inked lines, cel shade, light outline, rim light: `face`, `headS`, `bodyF` (front, `f` = fat 0..1, `fit` jump|rain|pj|camp|..., `run` phase), `runS` (side runner), `layer`, `gold()` tint. **Take only the drawing style from a reference; own scenes, clothes, props and motif** (user: "не копируй одежду и детали"). Our motif: the GOLD double = who he can become. True facts only (check sources), no invented quotes, no AI clone of his voice. Now 60 s (`TL` table in `scene.js` = scene order, `OF` in `sfx.py` = same offsets). User wants natural anatomy: check feet (big toes on the INNER side), thumbs, shoulders without seams, soft coloured outlines, cloth folds, blinking. More helpers: `runS` with `slope` (stairs), `pushMan`, `openHand`, `phone`, `belt`. **Hook rule (user rejected the weight42 hook: stone number overhead + big stakes text; never do that again):** start mid-action with one strange thing the viewer wants explained, no big text in the first ~2 s, a different hook in every video; the last shot turns to the viewer with a question. `TL` rows hold extra cameras (wide -> close-up every ~1 s), `CAP` = short captions, `post()` grades contrast/saturation. Render in 4 parallel chunks (~3.5 min), then recompress (crf 21).
  Newest (42 s each, one living OBJECT as the enemy): `mile70/` (lawn chair says SIT), `hell42/` (bell says RING ME), `heart42/` (runs on his own ECG line, leaking gold heart). Shared kit `comic/kit.js`: `play(t, TL, CAP, DUR, cover)`, `view`, `poseS` (any side pose), `closeF`, `chunks`, `sparks`, `puff`, `rays3`; `bodyF`/`runS` take `top, pants, shoeC, deco, hat, C`. Sound helpers: `comic/foleykit.py`. No yellow puddles or drips under a person. Facts: only sourced ones, no invented dates/ages.
- **Newest `duo2d` stories (22 s): `shadow22/`** (own shadow YESTERDAY tempts TODAY, turns gold), **`door22/`** (FEAR nails the door 60 years, COURAGE opens it, the monster is a kitten), **`rope22/`** (QUIT on day 99 vs ONE MORE DAY, golden statue of himself). Shared `duo2d/kit.js` (`//@include duo2d/kit.js`): `bubble, pop, cord, down, kitten, confetti, ground, box`; `man()` also takes `ink` (living shadow), `stone`, `key` (own HEADS name for close-ups). Any length: `bash duo2d/makelen.sh TMP DIR FRAMES`. Labels stay inside the frame by themselves; keep speech bubbles at size 17+ and people's x inside the frame at the shot's zoom.
- **Avatars: `ava/`** (`bash ava/make.sh TMP "dusk clean"`). User wants avatars NOT tied to video themes: just the character (headband, teal hoodie), normal relaxed pose, calm smile, beautiful clean background (sunset + mountains, or soft blue); no cat, crown, split face.
- **Famous people, true stories (user request: any popular sport): `door42/`** (Ronaldo: star knocks on an old back door in the middle of a stadium -> same knock as a hungry boy of 12 -> three women with burgers -> leap -> door again). Match cut on ONE action between childhood and glory. New in `comic/ink.js`: `SKIN` is changeable (`skin(col, fn)`), `face` opts `clean` (no stubble), `kid`, `ez` (eye size), `joy`, `m:'smile'`; `bodyF` opts `sock` (football shorts + socks), `hs` (head size), `hsy`, `f` below 0 = slim (women, kids). Hair through `hat`. No real logos or club crests. **SFX: only clean effects, user hates "fart" sounds**: check that the `lowpass=f=200` level is 30+ dB under the mix. Other verified ideas offered: Messi napkin, Jordan list, Kobe Achilles, Khabib, Stallone dog, Ali bike, Redmond, Karapetyan, Hamilton.
- **More realistic characters (user request, use for all new `comic/` videos): `comic/real.js`** (example `pass42/`: the friend's deciding pass at the trial). `figS` (side, IK, `PS`/`kick`/`runP` poses), `figF` (front/back, `back: 1`), kits `K = {skin, top, short, sock, boot, long, sleeve, coat, num, ...wavyHair|quiff|fringe}`, `hand3`, `ball3`, `bake` (blurred backgrounds, tile without seams), soft shading by `SOFT = 1`, no white sticker outline (`ow: 0`), rim light, shadows, grass. **Shirt number ONLY on the back, never on the chest.** The Ronaldo/Fantrau story is an unconfirmed internet legend (Maldita.es): keep the line "A FOOTBALL LEGEND, NOT A CONFIRMED FACT" on screen and never name the friend.
- **One-minute story: `story60/`** (68 s: star with a burger in the stadium -> burger from the back door -> the friend's pass -> "day after day" -> stadium -> trophy room: 5 golden balls, 4 golden boots, and in the middle two framed photos, the friend and the women who fed him -> question). Shared scenes: `comic/pitch.js` (also used by `pass42/`). In `story60/scene.js`: `alley3`, `door3`, `burger3`, `lady3`, `hold` (big hands), `gBall`, `gBoot`, `gCup`, `frame3` (photo = snapshot of our own scene), `cabinet`.
- **Captions font (user: Anton is too bold and hurts the eyes): use calm captions everywhere**: `SOFTW = 1` in the scene (Poppins 600, sentence case, white / cream `#ffe9c4`, soft shadow, no thick outline, no acid yellow). Covers too, drawn with `word(..., {px, edge: 1})`. Install first: `npm pack @fontsource/poppins`, convert the woff to ttf (fontTools) into `~/.fonts`.
- Speed: never put a live `filter: blur` on a whole scene per frame; bake it once (`softBg`). Render long videos as 12 chunks with `xargs -P4`.
- **Turnable heads + living animation (user request, use in all new `comic/` videos): `comic/head.js`** (`headY(H, {yaw, pit, look, an, lid, m, sweat})`; a kit with `hd: hdA|hdK|hdF|hdS|hdX(i)` uses it automatically in `figF`/`figS`). `hdA` = Ronaldo (quiff with faded sides, straight thick brows, square jaw, ear studs); set `LK = .78; DM = .30` for ink lines. Viewers must see at once who it is: name on fan banners (`BAN` in `pitch.js`), signature pose (`siu`). In `story60/scene.js`: hook with the adult star first, glowing tear between shots (`RIP`), motion blur by sub-frames (`FAST`), whip-pan cuts, `fgPass` (dark blurred people in front), `figF` options `lean, noarm, front, wide`. Every close-up needs acting: head turn, hand to the face, look change.
- **Covers must stop the scroll (user: "people look at the cover before they click")**: 1-2 HUGE faces with a clear emotion, one glowing object in front, contrast of two worlds (cold rain / gold stadium), 2-3 words, no small figures. Check it at 200 px wide and in the 3:4 crop. Example: `cover()` in `story60/scene.js`.
- **MrBeast story: `count50/`** (54 s; `hdB`/`hdT`/`hdJ` heads in `comic/head.js`: adult with short beard, 18, 13; hoodies via `kitM`, `backF` = back view with hood). Open-loop structure to keep viewers to the end: star -> 99,999 (cut before 100,000) -> 2012 empty hall -> five years -> 40 hours of counting (heap of spoken numbers grows) -> STOP button temptation -> 100,000 -> the hall fills -> question. Shared `comic/motion.js`: tears `RIP`, motion blur `FAST`, banners `BW`, `HUD` (counter drawn sharp above the blur). New `headY` options: `m:'wow'`, `red`, `bags`; `figF` `front: 2` = both arms in front (clapping).
- **IShowSpeed story: `speed64/`** (62 s, full biography in order: hook = backflip frozen in the air, he lands it only at 50.6 s). Heads `hdV`/`hdV2`/`hdV1`/`hdM` in `comic/head.js`, drawn from the user's photos: hair kinds `twist` (big loose twists, `freeB`/`freeF`) and `afro`, `stache`, `full` (full lips), `swell` (swollen eye), mouth `scream`. Viewers = living eyes (`eyeB`, `eyeP`): 2 -> 10 -> a million -> all shut (ban). Captions sit at y 235, above the heads: check that text never lies on hair or a face. Tiled backgrounds (`bake`): glows must not cross the tile edge, or a seam shows.
- Newest avatars: `bash ava/make.sh TMP "aurora moon hello"` (wink under the aurora, headphones + moon, waving in the sun); `man()` also takes `wink`.
- **Direction now (user, after `speed64/`): famous-people stories do not take off, back to stickmen** (`duo2d/`, "X vs Y", ~20 s) with crazy, instantly readable ideas. Do not offer celebrity stories unless asked.
- **Action stickman video: `rocks23/`** (23 s, HATE vs FOCUS: rocks thrown at him become a staircase; user asked for "имба экшен"). Baked rock sprites `spr`/`rock`, `boulder`, `star4` + `ring` hits, strike poses `MV` tied to every rock (`RK` strike/land times), backflips by rotating around the hip, whip-pan `CAM`, slow motion before the kick, 2-frame inverted impact frame, gold wave `goldAt`, last rock loops into the hook. Cover drawn in the scene (`COVER=1`, Poppins title). Times in `sfx.py` are copied from the scene.
- **Best avatar style (user wanted it "100x more detailed"): `ava2/`** (`node ava2/shot.js OUT.png dusk|night`, 2160x2160, ~10 s): painted front-facing portrait, hair locks with strands (`lock`), detailed irises, cloth folds, two-colour rim light (`rim`), bloom. Do not go back to the flat side-view `ava/` busts.
- **Covers now: painted style of the avatar** (`ava2/cover.html`, engine `ava2/kit.js`): `node ava2/shot.js OUT.png yt|tt cover 1920 2`, then scale to 1080x1920. Huge hero face + crying rival + one glowing gold object in a hand (`rock`, fingers), two worlds, Poppins title at y 358/478 (inside the TikTok 3:4 crop). `O` = look of a character (`iris, hair, brow, mouth, sad`), `HATE` = curly rival. YouTube and TikTok get different titles.
- **Videos with the painted avatar characters (user request: "чтобы персонажи такие были"): `ava2/rig.js` + `spark22/`** (22.4 s, GIVE UP vs ONE MORE: a flame in every chest, a storm cloud with a face blows them out). `mkChar({look, back, top, front, band, hue, moods})` bakes layers once, `drawChar`/`put1` animate them (moods, blink, wind in the hair by strips, chest flame light, `grey`, `hands`), `flame`, `smoke`, `tube` (fingers, sleeves), hands `cupHand/pointHand/offerHand`; in the scene: `storm`, `crowd`, `sky`, `bigFire`. Everybody is front-facing, waist up: no legs, crowd rows hide the rest. Stills `node ava2/render.js DIR X.jpg t,t 6`, full `bash ava2/make.sh TMP DIR FRAMES` (background, several minutes), covers `COVER=yt|tt node ava2/render.js DIR X.png 0`. Never blur per frame at full size.
- **Full-body painted characters that get slimmer: `ava2/full.js` + `year60/`** (60 s, DISCIPLINE: one hero, one year, 7 rules; every right step lights one letter of the word over his head, granny overtakes him in the hook, one-photo-a-day morph, old self thanks new self, last shot "Your turn. Day 1."). `mkP({hue, sl, band, top, front, back, glasses})` -> `figure(c, P, {t, f: 1 fat..0 fit, mood, arms: [[elbowX, elbowY, handX, handY], ..], legs: [liftL, liftR], mid(q)})`, x measured outwards from the middle. The scene needs the line `// PRE window.SZ = [1080, 1800]; window.SK = 1.5;` and `//@include ava2/full.js`. In the scene: `road` (4 seasons), `stairs`, `gymBG`, `kitBG`, `dish`, `bar`, `dumb`, `sign`, `rule`. Never mock his weight. When the user names actions (gym, morning runs, food), show exactly those.
- **Movement is shown FROM THE SIDE (user: running straight at the camera is boring; mix side + front + close-ups): `ava2/side.js`** (needs `full.js`): `sideFig(c, P, {t, f, mood, hip, lean, head, fA, fB: [x, up, rot], aA, aB: [upper, bend] | hA, hB (IK), wind, hb, jig, sweat, red, front(q), back(q)})`, `runPose(u, k, f)` (k 0 walk .. 1 run, real stance, no foot sliding: scroll = `runV(k)` * scale per cycle), `sCurls(col, bun)` = side hair for others. In `year60/scene.js`: `sfig`, `track` (parallax park, 5 palettes `RD`), `flight` + `climbPose` (side stairs), `pushP`, `deadP`, `boxP`, `kicks` (dust / splashes), season wipes in `s10`. Standing straight = `hip: [540, 1616]`. Front view only for faces, mirror, food, press.
- **Latest word on angles (user: "не надо сбоку, другие кадры спереди"): `year60f/`** = the same video, all shots from the FRONT, but never "running on the spot": `onRoad(P, u, z)` runs in from far away (z 5 -> 1), shoe and face close-ups, `punch` (fist grows at the lens), `floorPush` (push-ups seen from the floor, `headOnly` + `under`), `ropes`, `burst` lines. It includes `year60/scene.js` and swaps scenes in `TL`. Side version stays in `year60/`.
- **Reference with 26M views (user sent it: "Comfort Grows Weak Roots", ~50 s, a channel with only 2 videos)**. Take the structure, never its trees / glass domes / design: plain white side-view stickman, no face; starts mid-action with a strange object and no text; ONE hero makes TWO choices (no villain); one physical object shows the idea; cutaway shows the hidden part to the viewer only; YEAR 1 / 5 / 10 jumps, each with its own sky colour; the wrong choice looks better until the middle, then breaks in one shock; the hero is saved by what he neglected; he repeats the first action the right way; the only full phrase (4 words) comes at the very end.
- **Newest story format after the 26M reference: `light50/`** (49.5 s, "SHINE INSIDE FIRST", perfect loop: last run = first shot; never fade out here). One hero in the dressed `duo2d` style + a living flame (`fire(x, y, s, t, mood)`: happy|calm|sad|sleep|scared|strain). New tools in the scene: `PAL`/`PK` sky palettes per time, `lightmap` + `lit()` (real lighting: ambient * scene + warm lights), `CAMS` shot table, `band` sea, `bake` towers with a cut-away room, `plates` (gold falls off), `boat`, `beam`, `bolt`, `rain`, underwater `under(t)`. Build: `python3 light50/sfx.py TMP/light50.wav`, `bash duo2d/makelen.sh TMP light50 1485` (~2 min), covers `COVER=yt|tt node duo2d/render.js light50 X.png 0`.
- **Three more references from the user (0:25-0:40 stickman Shorts, 15-17k likes each)**, structure only: (1) three named stickmen do the SAME task on one stage, big 2-3 word captions on top, sheet counter up to 1001, "WHICH ONE ARE YOU?", loop; (2) split screen top/bottom, same job, the doer makes 6 statues while the perfectionist redraws the plan, "WHO GETS THE CREDIT?" bait question; (3) two characters trapped under ice, air bar over the head, both survive in different ways and one saves the other. Shared: words over heads, the task is clear in 1 s, visible progress (counter / objects / bar), a question or a rescue at the end. User wants OWN stronger ideas, stickmen, no chases.
- **Three short stage stories (user picked them, ~28-29 s loops): `safe30/`** (viewer knows the code 9999, DISCIPLINE walks away at 9998, comes back), **`ice28/`** (golden heart in ice: ANGER breaks it, MOTIVATION lasts 10 seconds, PATIENCE freezes and is warmed back, then shares it), **`arm28/`** (arm-wrestles yesterday's self from the mirror, 99 losses, on day 100 all past selves push with him). Shared: **`duo2d/stage.js`** (`//@include` after kit.js: looks `anger|luck|ego|lazy|hype`, `shot(t, CAMS, DUR)`, two-line captions `say(t, a, b, white, coloured, col)`, `cone`, `vig`, `toL`, `zzz`; it pulls `lightmap/lit/tag` from light50), `man()` options `frost`, `ghost`, `red`, mood `sleep`, sounds in `comic/shortkit.py`. Structure: goal clear in 1 s, two funny wrong ways, the hero's long way with a counter, almost gives up, payoff at ~22-24 s, a question for comments, loop.
- **Channel facts (user's screenshot, 26 Dec 2026):** `light50` (lighthouse) 5.1k views = the best of the recent ones, `ice28` 1.9k (new), `year60` 1.5k. User wants no sequels and no repeated ideas.
- **Three 2M+ references from the user (PrimeObstacle "Don't Follow the Crowd", "Never Listen To Anyone", Nobodytoldyouthis12 masks)**, structure only: the hero is labelled **YOU**; one white hero against a grey crowd of thousands with real depth; ONE symbol object through the whole video that changes its meaning; almost black world + one accent colour; the enemy is a system; ~45-60 s; 1-3 word captions.
- **Newest format after them: `price45/`** (45 s loop, PRICE TAG: a cash register as big as a city prices everybody, YOU got $0, the back of the tag says "Priced by strangers", PRICELESS). Engine **`duo2d/deep.js`** (include after kit.js and stage.js): perspective camera `view([focusX, focusY, zoom, camHeight, camDistance])`, `at(z)` then draw in world units, `pr(x, y, z)`, `bakePeople()` + `person()` (6 looks x 11 frames, grey and colour, thousands per frame), `plane` floor, `wet()` reflections. In the scene: `crowd(t, {z0, z1, dz, dx, dist, face, wave, hole, fog})`, `register`, `tagP`, `insert`. Accent colour here pink `#ff4d92`; pick another one for the next video.
- **Covers (user rejected the flat side-view `duo2d` cover of price45: "сделай норм превью"): always use the painted `ava2` style**, also for `duo2d` videos. Newest: `ava2/cover_price.html` (`node ava2/shot.js OUT.png yt|tt cover_price 1920 2`, scale to 1080x1920): huge front-facing face with a strong emotion (yt = crying, tt = rage), both hands (`hand(L, side, x, y)`) hold one big object at the lens, the enemy with eyes behind the head, title above the hair.
- **`six52/`** (52.5 s loop, user's own story: YOU help six people, the ground opens, all six walk past with what you gave them, a friend saves you). Twist: the friend in yellow is half hidden at the frame edge in every scene; the replays call the SAME scene functions with a wide camera (`s1(u, t, 1)`) and show him behind the hero. In the scene: `city()` skylines in 8 palettes, `land(k)` cut-open ground with a hole, `lift(k)` pull somebody up, `hangPose`, `meter` (YOU + six hearts), `gift` (heart flies to the person), `brolly, burger, car, crate, bub` (Poppins bubble). Cover `ava2/cover_six.html`.
- **Cover rule (user rejected the first six52 cover: people from behind, sausage hands on a flat ledge, empty bottom):** every person on a cover shows a FACE with an emotion, no backs; use the painted cast of `ava2/rig.js` (`cupHand`, `offerHand`, `MO` mouths, `curls`, `longHair`/`longTop`) through `who({look, back, top, front, band, hue, tears, pos, rl, rr, dim})` in `ava2/cover_six.html`. Good patterns: crying hero with an open hand in front of smug people holding what he gave; two huge faces holding one glowing object together.
- **`line45/`** (45 s loop, THE LINE: grey people queue for nobody knows what; YOU scratch DAY 1 on a post, after Year 1 / 5 / 10 find the same mark, step out, see from the hill that the line is a ring). Accent colour violet `#7f8cff`, gold for his own way. New in the scene: `queue(t, X, {each, off, skip})` line of dressed grey people moving in steps, `drain(k)` takes the colour out of the hero, `LZ(X)` bright life seen over the heads (camera height 430), `rings`/`trail`/`air` ring of people from above, `plate` scratched metal close-up, `bub` Poppins bubble clamped to the frame, `wet(.3)` reflections fill the empty bottom. Covers `ava2/cover_line.html`: `stamp()` prints baked grey people many times (line to the horizon / ring), hero in colour in front. Loop start: never a blank first frame.
- **"Step by step" stories (user picked the format: a word over the hero's head, every right step lights one letter): `heal48/`** (48 s, HEALING: she takes a piece of his heart, he climbs a giant staircase from rain to sun, falls back but not to the bottom, "Would you reply?") and **`zero46/`** (46 s loop, FROM ZERO: one room of a cut-open house with a balance sign $0 -> $1,000 -> $0 -> $250,000, then he leaves a lamp, a book and a key to the next one). Shared `duo2d/steps.js`: `wordUp(t, x, y, WORD, LT, off, size, pill)`, `phoneBig`, `msg`, `rainS`, `HP` heart. `man()` also takes `mid(T, P)` (drawn before the near arm) and hair `hd: 'long'`. In `zero46/scene.js`: `house`, `room(t, sky, quality)`, `IT` furniture + `item(t, name, tin, tout)`, `roof` = balance sign under the room. Keep signs away from the caption (y 235-330). Covers of both: `ava2/cover_steps.html` (`h1|h2|z1|z2`; `who` has `chest(q)` = drawing on the clothes, `hands()`, half/half split face).
- **YouTube research (30 Dec 2026, real view counts; `www.youtube.com` is allowed in this environment, some pages still redirect to a blocked host: go slowly, do not bypass).** Top recent stickman Shorts: "Comfort Grows Weak Roots" 70M (8 days, new channel), "Don't Follow the Crowd" 66M (19 Dec), "365 Days on One Bar" 36M, "What If You Were the Only One Who Looked Up?" 31M (phones), "Difference Between Rich And Poor" 17M, "6 climbers, 1 wall" 15M, "Overthinker vs Doer: Same Stone" 14M, "You fell. Now get up" 12M, "You Only Need 1 Friend Like This" 10M, "He Held It Up For Everyone. Then They Left Him" 4.1M in 2 days (same theme as our `six52`), "Discipline vs Distraction" 3.6M in 3 days (9k subs). Working themes now: one against the crowd, phone addiction, fake/real friend, years for money, fake smile, dad, 365 days. Wordless, one object, a plain title of 3-6 words. Same channels' other videos often get 5-50k: one hit per many uploads. Only titles, descriptions and numbers were read, not the videos.
