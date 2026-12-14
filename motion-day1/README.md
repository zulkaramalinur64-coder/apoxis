# День 1 — Motion-видео (50 сек, 1080×1920, 30 fps)

- `out/day1_motion.mp4` — готовое видео с музыкой и SFX
- `out/day1_silent.mp4` — без звука (для своего монтажа)
- `out/soundtrack.wav` — отдельная дорожка музыки/эффектов

Пересобрать: `node render.js video out/day1_silent.mp4` и `python3 sfx.py out/soundtrack.wav`,
потом `ffmpeg -i out/day1_silent.mp4 -i out/soundtrack.wav -c:v copy -c:a aac -shortest out/day1_motion.mp4`.
Тексты и тайминги — в `scene.html` (функции s1…s6). Шрифты: Montserrat, Oswald, Unbounded (SIL OFL).
