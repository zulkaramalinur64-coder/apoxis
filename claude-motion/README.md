# Claude — "Think it. Make it." (motion film)

24 s, 1920×1080, 30 fps with motion blur, stereo 48 kHz soundtrack.

- `index.html`: the animation (open in a browser for a live preview loop)
- `sound.py`: synthesised score + sound design, timed to the picture (`python3 sound.py score.wav`, needs numpy + scipy)
- `render.js`: renders the page frame by frame (`node render.js video.mp4 30 2`, the 2 is sub-frames for motion blur; needs Playwright + ffmpeg)
- `claude-motion.mp4`: final cut with sound
- `fonts/`: Instrument Serif (SIL OFL)
- `v1.html`: first version

Mux: `ffmpeg -i video.mp4 -i score.wav -c:v libx264 -crf 20 -c:a aac -b:a 256k -af loudnorm=I=-14:TP=-1 out.mp4`

## Opus 5.6 / Sonnet 5.6 short (9:16, 60 s)
- `short.html` (animation), `sound_short.py` (score), `render_short.js` (parallel renderer), `opus56-short.mp4` (final cut)
- `assets/table.png`: benchmark table used in the film
- Voiced cut: `short_voice.html`, `sound_voice.py` (reads `sound.py`, `assets/voice.flac`), `opus56-short-voice.mp4`. Render with `PAGE=short_voice.html node render_short.js out.mp4 4`
