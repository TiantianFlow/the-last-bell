export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  ink: '#080b10',
  night: '#0d131b',
  stoneDark: '#1b232b',
  stone: '#2a343d',
  stoneLight: '#414d56',
  brassDark: '#5e4520',
  brass: '#b4863c',
  brassLight: '#e5bd6a',
  cream: '#f1e4c7',
  paper: '#d9c79f',
  rust: '#9b472d',
  rustLight: '#d77a4a',
  teal: '#54a8a1',
  tealDark: '#245f63',
  gold: '#f2c45f',
  red: '#b94233',
  glass: '#8cc7cb',
  shadow: 'rgba(0, 0, 0, 0.42)',
  white: '#fff8e8',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const SANS = 'Verdana, Geneva, sans-serif';

export const TIMING = {
  noticeSeconds: 4.2,
  hintAfterSeconds: 75,
  keyFlashSeconds: 0.35,
  doorSeconds: 1.6,
};

export const INVENTORY_SLOTS = 6;

export const ITEM = {
  NONE: 'none',
  BRASS_KEY: 'brass_key',
  FUSE: 'fuse',
  LENS: 'lens',
  BELL_CLAPPER: 'bell_clapper',
};

export const ITEM_META = {
  [ITEM.BRASS_KEY]: { name: 'Brass Key', short: 'KEY', color: '#d8a94f' },
  [ITEM.FUSE]: { name: 'Glass Fuse', short: 'FUSE', color: '#75c8c7' },
  [ITEM.LENS]: { name: 'Amber Lens', short: 'LENS', color: '#d88a3d' },
  [ITEM.BELL_CLAPPER]: { name: 'Bell Clapper', short: 'CLAPPER', color: '#e4c78c' },
};

export const ITEM_USE = {
  [ITEM.FUSE]: 'fuse',
  [ITEM.BELL_CLAPPER]: 'bell',
  [ITEM.BRASS_KEY]: 'door',
  [ITEM.LENS]: 'window',
};

export const DIAL_CODE = [3, 7, 1];
export const KEYPAD_CODE = '1847';

export const SCENE = {
  TITLE: 'title',
  ROOM: 'room',
  DIAL: 'dial',
  KEYPAD: 'keypad',
  SAFE: 'safe',
  BELL: 'bell',
  WIN: 'win',
  HINT: 'hint',
};
