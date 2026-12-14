# День 1 — Motion-видео (50 сек, 1920×1080, 30 fps)

Текущая версия — v6: стиль «motion showcase» (тёплый серый фон + оранжевый, хромовые 3D-буквы,
шарик со squash & stretch, UI-редактор с графиком, переключатели-morph, оранжевая заливка, светлый коллаж, финал с именем).

- `out/day1_motion.mp4` — готовое видео с музыкой и SFX
- `out/day1_silent.mp4` — без звука (для своего монтажа)
- `out/soundtrack.wav` — отдельная дорожка музыки/эффектов
- `out/day1_motion_v1…v5.mp4` — прошлые версии, `scene_v1…v5.html` — их исходники
- `voiceover.md`, `voiceover_elevenlabs.md` — текст озвучки с таймингами

Пересобрать: `node render.js video out/day1_silent.mp4`, `node render.js events`, `python3 sfx4.py out/soundtrack.wav`,
потом `ffmpeg -i out/day1_silent.mp4 -i out/soundtrack.wav -c:v copy -c:a aac -b:a 192k -shortest out/day1_motion.mp4`.
Тексты и тайминги — в `scene.html` (функции sBall, sC, sD … sN).
