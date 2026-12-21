import assert from 'node:assert/strict';
import { ITEM, SCENE } from '../game/src/config.js';
import { createWorld, HOTSPOTS } from '../game/src/world.js';

const world = createWorld({ scene: SCENE.ROOM });
const hotspot = (id) => HOTSPOTS.find((entry) => entry.id === id);

assert.ok(hotspot('fuse'));
world.interact('fuse');
assert.deepEqual(world.state.inventory, [ITEM.FUSE]);
assert.equal(world.useItemOn('fuse'), true);
assert.equal(world.state.powerOn, true);
assert.equal(world.state.inventory.length, 0);

world.interact('window');
assert.match(world.state.notice, /3, 7, 1/);
world.interact('clock');
assert.equal(world.state.scene, SCENE.DIAL);
world.state.dial = [3, 7, 1];
assert.equal(world.submitDial(), true);
assert.equal(world.state.safeUnlocked, true);
world.interact('safe');
assert.ok(world.hasItem(ITEM.BRASS_KEY));
world.closeOverlay();

world.interact('drawer');
assert.ok(world.hasItem(ITEM.LENS));
assert.equal(world.state.selectedItem, ITEM.LENS);
world.useItemOn('window');
assert.match(world.state.notice, /3, 7, 1/);

world.interact('bell');
assert.ok(world.hasItem(ITEM.BELL_CLAPPER));
assert.equal(world.state.selectedItem, ITEM.BELL_CLAPPER);
assert.equal(world.useItemOn('bell'), true);
assert.equal(world.state.clapperInstalled, true);
world.interact('bell');
assert.equal(world.state.bellRung, true);
assert.match(world.state.notice, /1 8 4 7/);
world.closeOverlay();

world.interact('door');
assert.equal(world.state.doorUnlocked, true);
world.interact('door');
assert.equal(world.state.scene, SCENE.WIN);

console.log('flow test: complete escape chain passed');
