# Gold scenes

The pictures in `assets/gold/`, the app icon and the glossary drawings are made here. This folder is not part of the website build.

- `scenes.py` renders the objects with Blender (`pip install bpy`). Put an `arch.ttf` made from `assets/fonts/archivo.woff2` beside it. Example: `python3 scenes.py tools clock`, or add `-p` for a quick preview.
- Each scene has two lightings, `a` and `b`. The page fades between them so the light moves.
- `pack.py` turns the renders into the web images. `icon.py` makes the app icon. `glyphs.py` draws `assets/glyphs.svg` from the words in `_data/glossary.yml`.
- Paths near the top of each file point at the workspace they were made in. Change them first.
