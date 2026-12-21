import assert from 'node:assert/strict';
import { SCENE } from '../game/src/config.js';
import { createWorld } from '../game/src/world.js';
import { drawScene } from '../game/src/overlays.js';

function mockContext() {
  const calls = [];
  const noop = (name) => (...args) => calls.push([name, ...args]);
  return new Proxy({
    calls,
    save: noop('save'),
    restore: noop('restore'),
    translate: noop('translate'),
    rotate: noop('rotate'),
    scale: noop('scale'),
    setTransform: noop('setTransform'),
    fillRect: noop('fillRect'),
    strokeRect: noop('strokeRect'),
    clearRect: noop('clearRect'),
    beginPath: noop('beginPath'),
    closePath: noop('closePath'),
    moveTo: noop('moveTo'),
    lineTo: noop('lineTo'),
    arc: noop('arc'),
    arcTo: noop('arcTo'),
    ellipse: noop('ellipse'),
    fill: noop('fill'),
    stroke: noop('stroke'),
    clip: noop('clip'),
    rect: noop('rect'),
    fillText: noop('fillText'),
    strokeText: noop('strokeText'),
    setLineDash: noop('setLineDash'),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    measureText: (text) => ({ width: String(text).length * 8 }),
  }, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return () => {};
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
  });
}

for (const scene of [SCENE.TITLE, SCENE.ROOM, SCENE.DIAL, SCENE.KEYPAD, SCENE.SAFE, SCENE.BELL, SCENE.HINT, SCENE.WIN]) {
  const world = createWorld({ scene });
  world.state.powerOn = scene !== SCENE.TITLE;
  world.state.safeUnlocked = true;
  world.state.bellOpen = true;
  world.state.clapperInstalled = true;
  world.state.bellRung = true;
  world.state.doorUnlocked = scene === SCENE.WIN;
  world.state.dial = [3, 7, 1];
  world.state.keypadEntry = '184';
  world.state.inventory = ['brass_key', 'lens'];
  const context = mockContext();
  assert.doesNotThrow(() => drawScene(context, world.state, 1.25, 'Inspect the room.', null, null));
  assert.ok(context.calls.length > 20, `${scene} should draw substantially`);
}

console.log('render smoke: all 8 scenes drew without throwing');
