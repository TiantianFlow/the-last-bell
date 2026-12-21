import { DIAL_CODE, ITEM, ITEM_USE, KEYPAD_CODE, SCENE, TIMING } from './config.js';

export const HOTSPOTS = [
  { id: 'window', x: 70, y: 112, width: 236, height: 242, label: 'Tide Window' },
  { id: 'clock', x: 366, y: 48, width: 252, height: 300, label: 'Clock Face' },
  { id: 'drawer', x: 366, y: 428, width: 252, height: 118, label: 'Desk Drawer' },
  { id: 'safe', x: 694, y: 386, width: 196, height: 168, label: 'Brass Safe' },
  { id: 'fuse', x: 908, y: 176, width: 138, height: 190, label: 'Fuse Cabinet' },
  { id: 'bell', x: 1038, y: 94, width: 162, height: 274, label: 'Bell Frame' },
  { id: 'door', x: 936, y: 378, width: 264, height: 316, label: 'Tower Door' },
  { id: 'notes', x: 48, y: 498, width: 250, height: 152, label: 'Keeper Notes' },
];

export function createWorld(options = {}) {
  const state = {
    scene: options.scene ?? SCENE.TITLE,
    previousScene: SCENE.ROOM,
    inventory: [],
    selectedItem: ITEM.NONE,
    dial: [0, 0, 0],
    dialCursor: 0,
    keypadEntry: '',
    safeUnlocked: false,
    drawerOpen: false,
    drawerLooted: false,
    lensTaken: false,
    fuseTaken: false,
    fuseInstalled: false,
    powerOn: false,
    bellOpen: false,
    clapperInstalled: false,
    bellRung: false,
    doorUnlocked: false,
    solvedLocks: 0,
    elapsed: 0,
    hintTimer: 0,
    hintIndex: 0,
    notice: 'Click a part of the room to inspect it.',
    noticeKind: 'info',
    noticeTimer: 3.8,
    shake: 0,
    flash: 0,
    hover: null,
    lastAction: '',
    actionPulse: 0,
  };

  const listeners = new Set();

  function emit(type, detail) {
    for (const listener of listeners) listener(type, detail);
  }

  function notify(text, kind = 'info') {
    state.notice = text;
    state.noticeKind = kind;
    state.noticeTimer = TIMING.noticeSeconds;
  }

  function hasItem(item) {
    return state.inventory.includes(item);
  }

  function addItem(item) {
    if (!item || item === ITEM.NONE || state.inventory.includes(item)) return false;
    if (state.inventory.length >= 6) {
      notify('Your inventory is full.', 'warn');
      return false;
    }
    state.inventory.push(item);
    state.selectedItem = item;
    emit('pickup', item);
    return true;
  }

  function removeItem(item) {
    const index = state.inventory.indexOf(item);
    if (index === -1) return false;
    state.inventory.splice(index, 1);
    if (state.selectedItem === item) state.selectedItem = state.inventory[0] ?? ITEM.NONE;
    return true;
  }

  function selectItem(item) {
    state.selectedItem = state.selectedItem === item ? ITEM.NONE : item;
    emit('select', state.selectedItem);
  }

  function openScene(scene) {
    if (scene === SCENE.ROOM) {
      state.scene = SCENE.ROOM;
      return;
    }
    state.previousScene = state.scene === SCENE.TITLE ? SCENE.ROOM : state.scene;
    state.scene = scene;
    if (scene === SCENE.KEYPAD) state.keypadEntry = '';
  }

  function closeOverlay() {
    state.scene = SCENE.ROOM;
  }

  function start() {
    if (state.scene === SCENE.TITLE) {
      state.scene = SCENE.ROOM;
      state.elapsed = 0;
      state.hintTimer = 0;
      notify('The last bell tolls at midnight. Find a way out.', 'story');
      emit('start');
    }
  }

  function restart() {
    const fresh = createWorld({ scene: SCENE.ROOM });
    Object.assign(state, fresh.snapshot());
    notify('The room resets. Three locks still stand between you and dawn.', 'story');
    emit('restart');
  }

  function snapshot() {
    return {
      ...state,
      inventory: [...state.inventory],
      dial: [...state.dial],
    };
  }

  function interactWindow() {
    const dialHint = state.powerOn ? 'The three tide marks now burn on the glass: 3, 7, 1.' : 'Three tide notches are cut into the sill. A brass dial waits below the clock.';
    notify(dialHint, 'clue');
    emit('inspect', 'window');
  }

  function interactClock() {
    if (!state.powerOn) {
      notify('The clock is dark and silent. Its brass dial is still cold.', 'info');
      state.scene = SCENE.DIAL;
      return;
    }
    notify('The clock face is lit. The hands stop at 3, 7 and 1.', 'clue');
    state.scene = SCENE.DIAL;
  }

  function interactDrawer() {
    state.drawerOpen = true;
    if (!state.drawerLooted) {
      state.drawerLooted = true;
      state.lensTaken = true;
      addItem(ITEM.LENS);
      notify('You find a warm amber lens in the drawer. It fits the wall fitting.', 'pickup');
      emit('pickup', ITEM.LENS);
    } else {
      notify('The drawer is empty now, save for a pressed moth.', 'info');
    }
    emit('drawer');
  }

  function interactSafe() {
    if (!state.safeUnlocked) {
      state.scene = SCENE.SAFE;
      notify('A four-digit brass safe. The keypad hums faintly.', 'info');
      return;
    }
    state.scene = SCENE.SAFE;
    if (!hasItem(ITEM.BRASS_KEY)) {
      addItem(ITEM.BRASS_KEY);
      notify('Inside the safe lies a heavy brass key with a wave-cut bow.', 'pickup');
      emit('pickup', ITEM.BRASS_KEY);
      return;
    }
    notify('The safe is empty. Its door hangs open.', 'info');
  }

  function interactFuse() {
    if (!state.fuseTaken && !state.fuseInstalled) {
      state.fuseTaken = true;
      addItem(ITEM.FUSE);
      notify('A glass fuse sits loose in the cabinet. The empty socket beside it is marked LAMP.', 'pickup');
      emit('pickup', ITEM.FUSE);
      return;
    }
    if (hasItem(ITEM.FUSE) && !state.fuseInstalled) {
      state.fuseInstalled = true;
      state.powerOn = true;
      state.solvedLocks = Math.max(state.solvedLocks, 1);
      removeItem(ITEM.FUSE);
      notify('The fuse seats with a click. Light floods the window and the clock face.', 'success');
      emit('power');
      return;
    }
    if (!state.powerOn) {
      notify('The fuse cabinet is empty, its socket waiting for a glass fuse.', 'info');
      return;
    }
    notify('Power hums through the cabinet. The tide marks glow on the window.', 'clue');
  }

  function interactBell() {
    if (!state.bellOpen) {
      state.bellOpen = true;
      if (!hasItem(ITEM.BELL_CLAPPER)) {
        addItem(ITEM.BELL_CLAPPER);
        notify('You lift the bell casing and find its missing clapper resting inside.', 'pickup');
        emit('pickup', ITEM.BELL_CLAPPER);
      } else {
        notify('The bell casing is open. The clapper waits to be seated.', 'info');
      }
      return;
    }
    if (hasItem(ITEM.BELL_CLAPPER) && !state.clapperInstalled) {
      state.clapperInstalled = true;
      removeItem(ITEM.BELL_CLAPPER);
      notify('The clapper slides into the bell. A deep note hangs in the air.', 'success');
      emit('clapper');
      return;
    }
    if (state.clapperInstalled && !state.bellRung) {
      state.bellRung = true;
      state.solvedLocks = Math.max(state.solvedLocks, 2);
      notify('You pull the bell rope. The room shakes; a hidden code clicks into view: 1 8 4 7.', 'success');
      state.shake = 1;
      emit('bell');
      return;
    }
    notify('The bell is silent now. Its note has revealed the door code.', 'clue');
  }

  function interactDoor() {
    if (state.doorUnlocked) {
      state.scene = SCENE.WIN;
      notify('The last bell falls silent as the tower door swings open.', 'success');
      emit('win');
      return;
    }
    if (hasItem(ITEM.BRASS_KEY)) {
      state.doorUnlocked = true;
      state.solvedLocks = 3;
      notify('The brass key turns in the tower lock. Click the door to leave.', 'success');
      emit('keypad-ok');
      return;
    }
    state.scene = SCENE.KEYPAD;
    state.keypadEntry = '';
    notify('A four-digit lock guards the tower door.', 'info');
  }

  function interactNotes() {
    if (!state.powerOn) {
      notify('A keeper’s note: “When the fuse wakes the glass, read the tide. The safe opens to its numbers.”', 'clue');
    } else {
      notify('A second line glows under the lamp: “One bell, one dawn. Pull the rope only when the clapper is home.”', 'clue');
    }
    emit('inspect', 'notes');
  }

  function interact(id) {
    state.lastAction = id;
    state.actionPulse = 1;
    if (id === 'window') interactWindow();
    else if (id === 'clock') interactClock();
    else if (id === 'drawer') interactDrawer();
    else if (id === 'safe') interactSafe();
    else if (id === 'fuse') interactFuse();
    else if (id === 'bell') interactBell();
    else if (id === 'door') interactDoor();
    else if (id === 'notes') interactNotes();
  }

  function turnDial(direction) {
    const index = state.dialCursor;
    state.dial[index] = (state.dial[index] + direction + 10) % 10;
    emit('dial');
  }

  function submitDial() {
    if (state.dial.every((value, index) => value === DIAL_CODE[index])) {
      state.scene = SCENE.SAFE;
      state.safeUnlocked = true;
      state.solvedLocks = Math.max(state.solvedLocks, 1);
      notify('The dial yields. The safe door unlatches with a brass sigh.', 'success');
      emit('dial-ok');
      return true;
    }
    state.shake = 0.7;
    notify('The dial resists. Its three numbers must match the tide marks.', 'warn');
    emit('wrong');
    return false;
  }

  function pressKeypad(digit) {
    if (!/^\d$/.test(digit) || state.keypadEntry.length >= 4) return;
    state.keypadEntry += digit;
    emit('key');
    if (state.keypadEntry.length === 4) submitKeypad();
  }

  function backspaceKeypad() {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    emit('key');
  }

  function submitKeypad() {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.doorUnlocked = true;
      state.solvedLocks = 3;
      notify('The lock releases. Pull the handle to leave the clocktower.', 'success');
      emit('keypad-ok');
      return true;
    }
    state.keypadEntry = '';
    state.shake = 0.7;
    notify('Wrong code. The lock resets with a dull click.', 'warn');
    emit('wrong');
    return false;
  }

  function nextHint() {
    const hints = [];
    if (!state.powerOn) {
      hints.push(hasItem(ITEM.FUSE) ? 'Use the Glass Fuse on the fuse cabinet on the right wall.' : 'Search the fuse cabinet beside the bell frame for a glass fuse.');
    }
    if (!state.safeUnlocked) {
      hints.push(state.powerOn ? 'Read the three glowing tide marks on the window, then set the clock dial to match them.' : 'The clock dial wants three numbers; the window will reveal them once the lamp is lit.');
    }
    if (state.safeUnlocked && !hasItem(ITEM.BRASS_KEY)) {
      hints.push('The safe is open. Take the brass key from inside.');
    }
    if (!state.bellOpen) hints.push('Lift the bell casing at the top right to see what is missing.');
    if (state.bellOpen && hasItem(ITEM.BELL_CLAPPER) && !state.clapperInstalled) hints.push('Use the Bell Clapper on the open bell frame.');
    if (state.clapperInstalled && !state.bellRung) hints.push('Pull the bell rope to ring the bell.');
    if (state.bellRung && !state.doorUnlocked) hints.push(hasItem(ITEM.BRASS_KEY) ? 'The brass key opens the tower door; click the door to use it.' : 'The bell revealed a code. Use the door keypad and enter 1 8 4 7.');
    if (state.doorUnlocked) hints.push('The door is unlocked. Click the tower door to escape.');
    if (hints.length === 0) return 'The room is quiet. Trust what you have already found.';
    const hint = hints[state.hintIndex % hints.length];
    state.hintIndex += 1;
    state.hintTimer = 0;
    return hint;
  }

  function tick(dt) {
    state.elapsed += dt;
    state.hintTimer += dt;
    if (state.noticeTimer > 0) state.noticeTimer = Math.max(0, state.noticeTimer - dt);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2.2);
    if (state.actionPulse > 0) state.actionPulse = Math.max(0, state.actionPulse - dt * 2.5);
    if (state.hintTimer > TIMING.hintAfterSeconds && state.scene === SCENE.ROOM) {
      state.notice = 'Stuck? Press H for a nudge.';
      state.noticeKind = 'hint';
      state.noticeTimer = 2.5;
      state.hintTimer = 0;
    }
  }

  function useItemOn(hotspotId) {
    const item = state.selectedItem;
    if (!item || item === ITEM.NONE) return false;
    if (ITEM_USE[item] === hotspotId) {
      if (item === ITEM.BRASS_KEY && hotspotId === 'door' && state.doorUnlocked) {
        interactDoor();
        return true;
      }
      if (item === ITEM.LENS && hotspotId === 'window') {
        notify(state.powerOn ? 'The tide marks sharpen under the amber lens: 3, 7, 1.' : 'The lens would sharpen the tide marks, but the lamp is still dark.', state.powerOn ? 'clue' : 'info');
        return true;
      }
      interact(hotspotId);
      return true;
    }
    if (hotspotId === 'window' && item === ITEM.LENS) {
      notify('The tide window has no fitting for the lens.', 'info');
      return true;
    }
    if (hotspotId === 'drawer' && item === ITEM.LENS) {
      notify('The amber lens belongs in the empty wall fitting, not the drawer.', 'info');
      return true;
    }
    return false;
  }

  return {
    state,
    on(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    emit,
    notify,
    hasItem,
    addItem,
    removeItem,
    selectItem,
    openScene,
    closeOverlay,
    start,
    restart,
    snapshot,
    interact,
    turnDial,
    submitDial,
    pressKeypad,
    backspaceKeypad,
    submitKeypad,
    nextHint,
    tick,
    useItemOn,
  };
}
