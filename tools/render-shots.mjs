import { mkdirSync, statSync } from 'node:fs';
import { ITEM, SCENE } from '../game/src/config.js';
import { drawScene } from '../game/src/overlays.js';
import { createWorld } from '../game/src/world.js';
import { SoftwareContext2D } from './software-canvas.mjs';

mkdirSync('screenshots', { recursive: true });

function baseWorld(scene) {
  const world = createWorld({ scene });
  world.state.powerOn = scene !== SCENE.TITLE;
  world.state.fuseTaken = true;
  world.state.fuseInstalled = scene !== SCENE.TITLE;
  world.state.drawerOpen = true;
  world.state.drawerLooted = true;
  world.state.safeUnlocked = true;
  world.state.bellOpen = true;
  world.state.clapperInstalled = true;
  world.state.bellRung = scene !== SCENE.DIAL && scene !== SCENE.ROOM;
  world.state.doorUnlocked = scene === SCENE.WIN;
  world.state.inventory = [ITEM.BRASS_KEY, ITEM.LENS];
  world.state.selectedItem = ITEM.BRASS_KEY;
  world.state.noticeTimer = 0;
  return world;
}

const shots = [
  {
    file: '1-room.png',
    scene: SCENE.ROOM,
    setup(world) {
      world.state.bellOpen = true;
      world.state.clapperInstalled = false;
      world.state.bellRung = false;
      world.state.notice = 'The clock is lit. Three tide marks glow in the window.';
      world.state.noticeKind = 'clue';
      world.state.noticeTimer = 8;
    },
  },
  {
    file: '2-dial.png',
    scene: SCENE.DIAL,
    setup(world) {
      world.state.dial = [3, 7, 1];
      world.state.dialCursor = 2;
    },
  },
  {
    file: '3-keypad.png',
    scene: SCENE.KEYPAD,
    setup(world) {
      world.state.bellRung = true;
      world.state.keypadEntry = '184';
    },
  },
  {
    file: '4-dawn.png',
    scene: SCENE.WIN,
    setup(world) {
      world.state.elapsed = 214;
      world.state.bellRung = true;
    },
  },
];

for (const shot of shots) {
  const world = baseWorld(shot.scene);
  shot.setup(world);
  const context = new SoftwareContext2D(1280, 720);
  drawScene(context, world.state, 1.4, 'Inspect the room. Every lock answers to something already inside it.', null, null);
  context.writePng(`screenshots/${shot.file}`);
  console.log(shot.file, statSync(`screenshots/${shot.file}`).size, 'bytes');
}
