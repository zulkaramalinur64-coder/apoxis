# stage3d: shared engine for the glossy 3D stickman videos
- `core.frag` (up to 4 rigged characters, dog, lights, reflections) + per-video `set.frag` (props, `//---MAT---`, materials, sky)
- `rig.js` (IK, gait, stand, pack) used by the per-video `timeline.js` (`state(t)`; env `COVER=1` = thumbnail pose)
- `cd VIDEO && node timeline.js meta.json && node ../stage3d/anim.js 1080 1920 A-B | python3 ../stage3d/post.py 1080 1920 A-B meta.json anton.woff part.mp4`
- Render in chunks of 100 frames, 4 processes, from a copy of the folder; about 1.8 s per frame overall. `foley.py` = quiet sounds, `cover.py` = title on the cover.
- Videos: `mom40/` (MOM LEAVES FOR 40 SECONDS), `doors40/` (4 DOORS), `gift32/` (SANTA'S LAST GIFT), `catch30/` (CATCH SANTA).
- Santa kit in `core.frag`: `ST` (suit per character: 1 Santa, 2 dad in a costume), `SB` (white beard 0..1), `deer` (dog becomes a reindeer), `sled()`, gift via `GF`,`GQ`,`lid`. Post meta: `snow`, `wind`.
