# Qafza (قفزة)

A 3D obby (obstacle course) that runs in the browser, set in the Arabian desert. *Qafza* is Arabic for "jump".

## Play

Download the repository and open `index.html`. There is nothing to install and it works offline.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move | WASD or arrow keys | Left stick |
| Jump | Space (hold to keep jumping) | Jump button |
| Turn the camera | Drag, or Q / E | Drag |
| Zoom | Mouse wheel | |
| Back to checkpoint | R | |
| Pause | Esc or P | Pause button |

## Stages

1. The Oasis (الواحة): stepping stones
2. The Souq (السوق): bounce off the market awnings
3. Carpet Ride (بساط الريح): moving flying carpets
4. Hot Coals (الجمر): jump the burning strips
5. Lantern Tower (برج الفوانيس): climb the spiral
6. Spinning Scimitars (السيوف الدوّارة): jump the blades
7. Crumbling Mosaic (الفسيفساء): tiles fall after you step on them
8. Censer Swing (المباخر): narrow beams and swinging incense burners
9. Coffee Steam (بخار القهوة): wait for the steam to stop
10. The Palace (القصر): a bit of everything, then the treasure

There are 30 coins, four outfits, and your progress and best time are saved in the browser. The day passes from morning to night as you go.

## Code

Plain JavaScript and [Three.js](https://threejs.org) (r170, MIT, bundled in `lib/`). The models, textures, music and sounds are all generated in code.

- `js/level.js`: the course; add or change stages in `STAGES`
- `js/art.js`: textures, models and outfits
- `js/audio.js`: music in maqam Hijaz and sound effects
- `js/game.js`: physics, camera, controls and menus

`tests/playthrough.js` is a bot that plays all ten stages in Chrome to check the course can be finished:

```
npm i --no-save playwright-core
node tests/playthrough.js
```
