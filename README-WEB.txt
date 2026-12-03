Anime Turns RPG - Swordsman web assets

This folder contains the Moss Swordsman sprite atlases and frame metadata.
Animations included: idle, run, jump, attack, skill, hurt, death.
Directions included: east and west.

For the browser version, use each animations/<animation>_<direction>/atlas.png
with its matching export.json. Each frame entry provides rect (x, y, width,
height), pivot, and duration_ms. Draw the selected rectangle from the atlas
onto a canvas and advance frames using duration_ms. The pivot is relative to
source_size; feet are the intended ground anchor.

License: CC0 1.0. Free to copy, modify, and use commercially.
