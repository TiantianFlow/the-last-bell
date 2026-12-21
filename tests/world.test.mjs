import assert from 'node:assert/strict';
import { ITEM, SCENE } from '../game/src/config.js';
import { createWorld } from '../game/src/world.js';

const world = createWorld();
const events = [];
world.on((type, detail) => events.push([type, detail]));

world.start();
assert.equal(world.state.scene, SCENE.ROOM);

world.interact('fuse');
assert.ok(world.hasItem(ITEM.FUSE));
world.interact('fuse');
assert.equal(world.state.powerOn, true);
assert.equal(world.hasItem(ITEM.FUSE), false);

world.interact('clock');
assert.equal(world.state.scene, SCENE.DIAL);
world.state.dial = [3, 7, 1];
assert.equal(world.submitDial(), true);
assert.equal(world.state.safeUnlocked, true);
assert.equal(world.state.scene, SCENE.SAFE);
assert.equal(world.state.solvedLocks, 1);

world.interact('safe');
assert.ok(world.hasItem(ITEM.BRASS_KEY));
world.closeOverlay();

world.interact('drawer');
assert.ok(world.hasItem(ITEM.LENS));

world.interact('bell');
assert.ok(world.hasItem(ITEM.BELL_CLAPPER));
world.interact('bell');
assert.equal(world.state.clapperInstalled, true);
world.interact('bell');
assert.equal(world.state.bellRung, true);

world.closeOverlay();
world.interact('door');
assert.equal(world.state.doorUnlocked, true);
assert.equal(world.state.solvedLocks, 3);
world.closeOverlay();
world.interact('door');
assert.equal(world.state.scene, SCENE.WIN);
assert.ok(events.some(([type]) => type === 'win'));

const keypad = createWorld({ scene: SCENE.ROOM });
keypad.state.bellRung = true;
keypad.interact('door');
assert.equal(keypad.state.scene, SCENE.KEYPAD);
for (const digit of '1847') keypad.pressKeypad(digit);
assert.equal(keypad.state.doorUnlocked, true);

const bad = createWorld({ scene: SCENE.ROOM });
bad.state.powerOn = true;
bad.state.scene = SCENE.DIAL;
bad.state.dial = [1, 2, 3];
assert.equal(bad.submitDial(), false);
assert.equal(bad.state.safeUnlocked, false);
bad.state.scene = SCENE.KEYPAD;
for (const digit of '0000') bad.pressKeypad(digit);
assert.equal(bad.state.doorUnlocked, false);
assert.equal(bad.state.keypadEntry, '');

const hints = createWorld({ scene: SCENE.ROOM });
for (let index = 0; index < 8; index += 1) assert.ok(hints.nextHint().length > 10);

const reset = createWorld({ scene: SCENE.ROOM });
reset.state.powerOn = true;
reset.restart();
assert.equal(reset.state.powerOn, false);
assert.equal(reset.state.inventory.length, 0);

console.log('world tests: 18 assertions passed');
