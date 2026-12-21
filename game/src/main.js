import { ITEM_META, SCENE, VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { DIAL_BUTTONS, DIAL_FIELDS, HINT_BUTTONS, HUD_BUTTONS, KEYPAD_BUTTONS, SAFE_BUTTONS, BELL_BUTTONS, WIN_BUTTONS, drawScene } from './overlays.js';
import { createWorld, HOTSPOTS } from './world.js';

const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const context = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const world = createWorld({ scene: SCENE.TITLE });
let hintText = 'Inspect the room. Every lock answers to something already inside it.';
let hoverId = null;
let hoverHotspot = null;
let last = performance.now();
let elapsed = 0;

function announce(text) {
  status.textContent = text;
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
}

function findHotspot(point) {
  if (world.state.scene !== SCENE.ROOM) return null;
  for (let index = HOTSPOTS.length - 1; index >= 0; index -= 1) {
    if (inside(point, HOTSPOTS[index])) return HOTSPOTS[index];
  }
  return null;
}

function buttonsForScene() {
  const scene = world.state.scene;
  if (scene === SCENE.TITLE) return [{ id: 'start', x: 530, y: 478, width: 220, height: 58, label: 'ENTER THE TOWER' }];
  if (scene === SCENE.DIAL) return DIAL_BUTTONS;
  if (scene === SCENE.KEYPAD) return KEYPAD_BUTTONS;
  if (scene === SCENE.SAFE) return SAFE_BUTTONS;
  if (scene === SCENE.BELL) return BELL_BUTTONS;
  if (scene === SCENE.HINT) return HINT_BUTTONS;
  if (scene === SCENE.WIN) return WIN_BUTTONS;
  return HUD_BUTTONS;
}

function buttonAt(point) {
  const buttons = buttonsForScene();
  for (let index = buttons.length - 1; index >= 0; index -= 1) {
    if (inside(point, buttons[index])) return buttons[index];
  }
  return null;
}

function inventoryItemAt(point) {
  if (world.state.scene !== SCENE.ROOM) return null;
  const x = 28;
  const y = 644;
  const slot = 64;
  const gap = 10;
  if (point.y < y || point.y > y + slot) return null;
  for (let index = 0; index < 6; index += 1) {
    const sx = x + index * (slot + gap);
    if (point.x >= sx && point.x <= sx + slot) return world.state.inventory[index] ?? null;
  }
  return null;
}

function useSelectedOn(hotspot) {
  return world.useItemOn(hotspot.id);
}

function clickButton(button) {
  audio.click();
  if (button.id === 'start') {
    audio.unlock();
    world.start();
    announce('The Last Bell. The room has three locks. Inspect the fuse cabinet first.');
  } else if (button.id === 'hint') {
    hintText = world.nextHint();
    world.openScene(SCENE.HINT);
    announce(`Hint: ${hintText}`);
  } else if (button.id === 'restart') {
    world.restart();
    announce('The room resets.');
  } else if (button.id === 'replay') {
    world.restart();
    world.state.scene = SCENE.ROOM;
  } else if (button.id === 'close') {
    world.closeOverlay();
  } else if (button.id === 'hint-next') {
    hintText = world.nextHint();
    announce(`Hint: ${hintText}`);
  } else if (button.id === 'dial-submit') {
    world.submitDial();
  } else if (button.id.startsWith('dial-up-')) {
    const index = Number(button.id.slice(-1));
    world.state.dialCursor = index;
    world.turnDial(1);
  } else if (button.id.startsWith('dial-down-')) {
    const index = Number(button.id.slice(-1));
    world.state.dialCursor = index;
    world.turnDial(-1);
  } else if (button.id.startsWith('key-')) {
    const digit = button.digit;
    if (digit === 'C') world.backspaceKeypad();
    else if (digit === '✓') world.submitKeypad();
    else world.pressKeypad(digit);
  } else if (button.id === 'safe-key') {
    world.interact('safe');
  } else if (button.id === 'bell-action') {
    world.interact('bell');
  }
}

function handleClick(click) {
  const point = { x: click.x, y: click.y };
  const button = buttonAt(point);
  if (button) {
    clickButton(button);
    return;
  }
  if (world.state.scene === SCENE.ROOM) {
    const item = inventoryItemAt(point);
    if (item) {
      world.selectItem(item);
      audio.click();
      return;
    }
    const hotspot = findHotspot(point);
    if (hotspot) {
      if (world.state.selectedItem && useSelectedOn(hotspot)) return;
      world.interact(hotspot.id);
      if (hotspot.id === 'safe' || hotspot.id === 'window' || hotspot.id === 'clock' || hotspot.id === 'notes') audio.click();
      return;
    }
  } else if (world.state.scene === SCENE.DIAL) {
    for (let index = 0; index < DIAL_FIELDS.length; index += 1) {
      if (inside(point, DIAL_FIELDS[index])) {
        world.state.dialCursor = index;
        world.turnDial(1);
        return;
      }
    }
  } else if (world.state.scene !== SCENE.TITLE && world.state.scene !== SCENE.WIN) {
    if (point.x < 300 || point.x > 1000 || point.y < 80 || point.y > 640) world.closeOverlay();
  }
}

function handleKey(key) {
  if (key.key === 'Escape') {
    if (world.state.scene === SCENE.ROOM) world.openScene(SCENE.HINT);
    else if (world.state.scene !== SCENE.TITLE && world.state.scene !== SCENE.WIN) world.closeOverlay();
    return;
  }
  if (key.key === 'h' || key.key === 'H') {
    if (world.state.scene === SCENE.HINT) {
      hintText = world.nextHint();
    } else {
      hintText = world.nextHint();
      world.openScene(SCENE.HINT);
    }
    announce(`Hint: ${hintText}`);
    return;
  }
  if (world.state.scene === SCENE.TITLE && (key.key === 'Enter' || key.key === ' ')) {
    audio.unlock();
    world.start();
    return;
  }
  if (world.state.scene === SCENE.DIAL) {
    if (key.key === 'ArrowLeft') world.state.dialCursor = (world.state.dialCursor + 2) % 3;
    else if (key.key === 'ArrowRight') world.state.dialCursor = (world.state.dialCursor + 1) % 3;
    else if (key.key === 'ArrowUp') world.turnDial(1);
    else if (key.key === 'ArrowDown') world.turnDial(-1);
    else if (key.key === 'Enter' || key.key === ' ') world.submitDial();
    else if (key.key >= '1' && key.key <= '3') world.state.dialCursor = Number(key.key) - 1;
    else if (key.key >= '0' && key.key <= '9') {
      world.state.dial[world.state.dialCursor] = Number(key.key);
      world.state.dialCursor = (world.state.dialCursor + 1) % 3;
    }
    return;
  }
  if (world.state.scene === SCENE.KEYPAD) {
    if (key.key >= '0' && key.key <= '9') world.pressKeypad(key.key);
    else if (key.key === 'Backspace') world.backspaceKeypad();
    else if (key.key === 'Enter' || key.key === ' ') world.submitKeypad();
    return;
  }
  if (world.state.scene === SCENE.WIN && (key.key === 'Enter' || key.key === ' ')) {
    world.restart();
    world.state.scene = SCENE.ROOM;
  }
}

world.on((type, detail) => {
  if (type === 'pickup') {
    audio.pickup();
    if (detail && ITEM_META[detail]) announce(`Picked up ${ITEM_META[detail].name}.`);
  } else if (type === 'dial') audio.dial();
  else if (type === 'dial-ok') audio.success();
  else if (type === 'key') audio.key();
  else if (type === 'wrong') audio.wrong();
  else if (type === 'power') audio.power();
  else if (type === 'bell') audio.bell();
  else if (type === 'keypad-ok') { audio.success(); world.state.flash = 0.7; }
  else if (type === 'win') audio.win();
  else if (type === 'clapper') audio.step();
});

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  elapsed += dt;
  world.tick(dt);

  const click = input.takeClick();
  if (click) handleClick(click);
  let key = input.takeKey();
  while (key) {
    handleKey(key);
    key = input.takeKey();
  }

  const point = { x: input.pointer.x, y: input.pointer.y };
  hoverId = null;
  hoverHotspot = null;
  if (input.pointer.inside) {
    const button = buttonAt(point);
    if (button) hoverId = button.id;
    else hoverHotspot = findHotspot(point);
  }
  world.state.hover = hoverHotspot ? hoverHotspot.id : null;
  canvas.style.cursor = hoverId || hoverHotspot ? 'pointer' : 'default';

  context.setTransform(1, 0, 0, 1, 0, 0);
  context.fillStyle = '#080b10';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.setTransform(input.view.scale, 0, 0, input.view.scale, input.view.x, input.view.y);

  const shake = world.state.shake > 0 ? Math.sin(now * 0.06) * world.state.shake * 6 : 0;
  if (shake) context.translate(shake, 0);
  drawScene(context, world.state, elapsed, hintText, hoverId, hoverHotspot);
}

function runShot(name) {
  const shots = {
    start: () => ({ scene: SCENE.TITLE }),
    room: () => {
      world.state.scene = SCENE.ROOM;
      world.state.powerOn = true;
      world.state.fuseTaken = true;
      world.state.fuseInstalled = true;
      world.state.drawerOpen = true;
      world.state.drawerLooted = true;
      world.state.safeUnlocked = true;
      world.state.inventory = [ITEM.BRASS_KEY, ITEM.LENS];
      world.state.selectedItem = ITEM.BRASS_KEY;
      world.state.notice = 'The clock is lit. Three tide marks glow in the window.';
      world.state.noticeKind = 'clue';
      world.state.noticeTimer = 9;
    },
    dial: () => {
      world.state.scene = SCENE.DIAL;
      world.state.powerOn = true;
      world.state.dial = [3, 7, 0];
      world.state.dialCursor = 2;
      world.state.inventory = [ITEM.BRASS_KEY, ITEM.LENS];
      world.state.noticeTimer = 0;
    },
    keypad: () => {
      world.state.scene = SCENE.KEYPAD;
      world.state.powerOn = true;
      world.state.safeUnlocked = true;
      world.state.bellOpen = true;
      world.state.clapperInstalled = true;
      world.state.bellRung = true;
      world.state.keypadEntry = '184';
      world.state.inventory = [ITEM.BRASS_KEY, ITEM.LENS];
      world.state.noticeTimer = 0;
    },
    win: () => {
      world.state.scene = SCENE.WIN;
      world.state.powerOn = true;
      world.state.safeUnlocked = true;
      world.state.bellRung = true;
      world.state.doorUnlocked = true;
      world.state.elapsed = 214;
    },
  };
  const setup = shots[name] ?? shots.room;
  setup();
  const paint = () => {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#080b10';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(input.view.scale, 0, 0, input.view.scale, input.view.x, input.view.y);
    drawScene(context, world.state, 1.4, hintText, null, null);
    window.__shotReady = true;
  };
  requestAnimationFrame(paint);
}

window.__lastBell = { world, drawScene, VIEW };
const shot = params.get('shot');
if (shot) runShot(shot);
else {
  announce('The Last Bell. Press Enter or click to enter the tower.');
  requestAnimationFrame(frame);
}
