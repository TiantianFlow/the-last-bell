import { DIAL_CODE, ITEM, ITEM_META, KEYPAD_CODE, PALETTE, SANS } from './config.js';
import { drawPixelText, drawRune } from './fonts.js';
import {
  drawBackdrop,
  drawBell,
  drawDoor,
  drawDust,
  drawInventory,
  drawItemIcon,
  drawItemLabel,
  drawNotes,
  drawRoom,
  drawRoomLabels,
  drawSafe,
  drawVignette,
  drawWindow,
  line,
  roundedRect,
} from './scenery.js';

export const DIAL_BUTTONS = [
  { id: 'dial-up-0', x: 420, y: 226, width: 76, height: 54, label: '▲' },
  { id: 'dial-down-0', x: 420, y: 382, width: 76, height: 54, label: '▼' },
  { id: 'dial-up-1', x: 602, y: 226, width: 76, height: 54, label: '▲' },
  { id: 'dial-down-1', x: 602, y: 382, width: 76, height: 54, label: '▼' },
  { id: 'dial-up-2', x: 784, y: 226, width: 76, height: 54, label: '▲' },
  { id: 'dial-down-2', x: 784, y: 382, width: 76, height: 54, label: '▼' },
  { id: 'dial-submit', x: 540, y: 506, width: 200, height: 58, label: 'TRY THE DIAL' },
  { id: 'close', x: 1112, y: 100, width: 104, height: 46, label: 'BACK' },
];

export const DIAL_FIELDS = [
  { id: 'dial-field-0', x: 434, y: 264, width: 116, height: 136 },
  { id: 'dial-field-1', x: 616, y: 264, width: 116, height: 136 },
  { id: 'dial-field-2', x: 798, y: 264, width: 116, height: 136 },
];

export const KEYPAD_BUTTONS = [
  { id: 'key-1', digit: '1', x: 530, y: 282, width: 76, height: 62 },
  { id: 'key-2', digit: '2', x: 622, y: 282, width: 76, height: 62 },
  { id: 'key-3', digit: '3', x: 714, y: 282, width: 76, height: 62 },
  { id: 'key-4', digit: '4', x: 530, y: 360, width: 76, height: 62 },
  { id: 'key-5', digit: '5', x: 622, y: 360, width: 76, height: 62 },
  { id: 'key-6', digit: '6', x: 714, y: 360, width: 76, height: 62 },
  { id: 'key-7', digit: '7', x: 530, y: 438, width: 76, height: 62 },
  { id: 'key-8', digit: '8', x: 622, y: 438, width: 76, height: 62 },
  { id: 'key-9', digit: '9', x: 714, y: 438, width: 76, height: 62 },
  { id: 'key-clear', digit: 'C', x: 530, y: 516, width: 76, height: 62 },
  { id: 'key-0', digit: '0', x: 622, y: 516, width: 76, height: 62 },
  { id: 'key-enter', digit: '✓', x: 714, y: 516, width: 76, height: 62 },
  { id: 'close', x: 1112, y: 100, width: 104, height: 46, label: 'BACK' },
];

export const SAFE_BUTTONS = [
  { id: 'safe-key', x: 510, y: 486, width: 260, height: 66, label: 'TAKE BRASS KEY' },
  { id: 'close', x: 1112, y: 100, width: 104, height: 46, label: 'BACK' },
];

export const BELL_BUTTONS = [
  { id: 'bell-action', x: 500, y: 508, width: 280, height: 64, label: 'PULL THE ROPE' },
  { id: 'close', x: 1112, y: 100, width: 104, height: 46, label: 'BACK' },
];

export const WIN_BUTTONS = [
  { id: 'replay', x: 540, y: 512, width: 200, height: 58, label: 'PLAY AGAIN' },
];

export const HINT_BUTTONS = [
  { id: 'hint-next', x: 468, y: 476, width: 158, height: 56, label: 'ANOTHER HINT' },
  { id: 'close', x: 654, y: 476, width: 158, height: 56, label: 'BACK TO ROOM' },
];

export const HUD_BUTTONS = [
  { id: 'hint', x: 1042, y: 22, width: 104, height: 40, label: 'HINT  H' },
  { id: 'restart', x: 1156, y: 22, width: 96, height: 40, label: 'RESET' },
];

export function drawButton(context, button, state, hovered, disabled = false) {
  const active = hovered && !disabled;
  const base = disabled ? '#293139' : active ? '#c79b4c' : '#8e6a2f';
  const textColor = disabled ? '#6c7579' : active ? '#17120c' : PALETTE.cream;
  context.save();
  context.shadowColor = active ? 'rgba(242, 196, 95, 0.42)' : 'rgba(0, 0, 0, 0.35)';
  context.shadowBlur = active ? 18 : 8;
  context.fillStyle = base;
  roundedRect(context, button.x, button.y, button.width, button.height, 8);
  context.fill();
  context.shadowBlur = 0;
  context.strokeStyle = active ? PALETTE.white : 'rgba(242, 205, 128, 0.55)';
  context.lineWidth = active ? 2.5 : 1.5;
  roundedRect(context, button.x, button.y, button.width, button.height, 8);
  context.stroke();
  context.font = `bold 14px ${SANS}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = textColor;
  context.fillText(button.label, button.x + button.width / 2, button.y + button.height / 2 + 1);
  context.restore();
}

export function drawOverlayFrame(context, title, subtitle, bounds = { x: 320, y: 118, width: 640, height: 486 }) {
  context.save();
  context.fillStyle = 'rgba(4, 7, 11, 0.76)';
  context.fillRect(0, 0, 1280, 720);
  context.fillStyle = '#101820';
  context.shadowColor = 'rgba(0, 0, 0, 0.7)';
  context.shadowBlur = 28;
  roundedRect(context, bounds.x, bounds.y, bounds.width, bounds.height, 14);
  context.fill();
  context.shadowBlur = 0;
  context.strokeStyle = PALETTE.brass;
  context.lineWidth = 3;
  roundedRect(context, bounds.x + 8, bounds.y + 8, bounds.width - 16, bounds.height - 16, 10);
  context.stroke();
  context.strokeStyle = 'rgba(242, 196, 95, 0.22)';
  context.lineWidth = 1;
  roundedRect(context, bounds.x + 16, bounds.y + 16, bounds.width - 32, bounds.height - 32, 8);
  context.stroke();
  context.font = `bold 34px Georgia, "Times New Roman", serif`;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.fillStyle = PALETTE.cream;
  context.fillText(title, bounds.x + bounds.width / 2, bounds.y + 64);
  drawFitText(context, subtitle, bounds.x + bounds.width / 2, bounds.y + 87, bounds.width - 80, 13, 'rgba(241, 228, 199, 0.66)');
  context.restore();
}

function drawFitText(context, value, x, y, maxWidth, size, color, weight = 'normal', family = SANS) {
  context.save();
  let current = size;
  context.font = `${weight} ${current}px ${family}`;
  while (current > 9 && context.measureText(value).width > maxWidth) {
    current -= 1;
    context.font = `${weight} ${current}px ${family}`;
  }
  context.fillStyle = color;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(value, x, y);
  context.restore();
}

export function drawTopBar(context, state) {
  context.save();
  context.fillStyle = 'rgba(7, 11, 16, 0.86)';
  context.fillRect(0, 0, 1280, 72);
  context.strokeStyle = 'rgba(180, 134, 60, 0.5)';
  context.lineWidth = 2;
  line(context, 0, 72, 1280, 72, 'rgba(180, 134, 60, 0.5)', 2);
  drawPixelText(context, 'THE LAST BELL', 34, 22, 8, PALETTE.cream);
  context.font = `11px ${SANS}`;
  context.fillStyle = 'rgba(241, 228, 199, 0.58)';
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  context.fillText('CLOCKTOWER  ·  MIDNIGHT', 244, 38);

  const locks = [
    ['LAMP', state.powerOn],
    ['SAFE', state.safeUnlocked],
    ['DOOR', state.doorUnlocked],
  ];
  let lx = 664;
  for (const [label, done] of locks) {
    context.fillStyle = done ? 'rgba(104, 188, 143, 0.2)' : 'rgba(255, 255, 255, 0.04)';
    roundedRect(context, lx, 18, 108, 36, 18);
    context.fill();
    context.strokeStyle = done ? '#7ac79d' : 'rgba(190, 205, 206, 0.25)';
    context.lineWidth = 1.5;
    roundedRect(context, lx, 18, 108, 36, 18);
    context.stroke();
    context.fillStyle = done ? '#9be0b7' : 'rgba(241, 228, 199, 0.62)';
    context.font = `bold 11px ${SANS}`;
    context.textAlign = 'center';
    context.fillText(`${done ? '●' : '○'}  ${label}`, lx + 54, 37);
    lx += 120;
  }
  context.restore();
}

export function drawHud(context, state, hoverId) {
  drawTopBar(context, state);
  for (const button of HUD_BUTTONS) drawButton(context, button, state, hoverId === button.id);
  drawInventory(context, state);
  drawItemLabel(context, state.selectedItem);

  if (state.noticeTimer > 0 && state.scene === 'room') {
    const colors = {
      info: '#d6c9ad',
      clue: '#f0cf85',
      pickup: '#8dd4c7',
      success: '#93d9a9',
      warn: '#e5907a',
      story: '#f0cf85',
      hint: '#d7b9ef',
    };
    const alpha = Math.min(1, state.noticeTimer * 1.8);
    context.save();
    context.globalAlpha = alpha;
    context.font = `15px Georgia, "Times New Roman", serif`;
    const width = Math.min(650, Math.max(360, context.measureText(state.notice).width + 70));
    const x = 640 - width / 2;
    context.fillStyle = 'rgba(8, 12, 17, 0.88)';
    roundedRect(context, x, 548, width, 38, 19);
    context.fill();
    context.strokeStyle = 'rgba(180, 134, 60, 0.45)';
    context.lineWidth = 1.5;
    roundedRect(context, x, 548, width, 38, 19);
    context.stroke();
    context.fillStyle = colors[state.noticeKind] ?? colors.info;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(state.notice, 640, 568);
    context.restore();
  }
}

export function drawTitleScreen(context, state, time, hoverId) {
  drawBackdrop(context, state, time);
  drawDust(context, time);
  context.save();
  context.globalAlpha = 0.24;
  context.translate(640, 360);
  context.scale(0.86, 0.86);
  context.translate(-640, -360);
  drawRoom(context, { ...state, powerOn: true, safeUnlocked: true, bellOpen: true, clapperInstalled: true, bellRung: true, inventory: ['brass_key', 'lens'] }, time, null);
  context.restore();
  context.save();
  context.fillStyle = 'rgba(4, 7, 11, 0.48)';
  context.fillRect(0, 0, 1280, 720);
  context.restore();

  context.save();
  context.fillStyle = 'rgba(8, 12, 17, 0.9)';
  roundedRect(context, 330, 148, 620, 424, 18);
  context.fill();
  context.strokeStyle = PALETTE.brass;
  context.lineWidth = 3;
  roundedRect(context, 342, 160, 596, 400, 12);
  context.stroke();
  context.strokeStyle = 'rgba(242, 196, 95, 0.25)';
  context.lineWidth = 1;
  roundedRect(context, 354, 172, 572, 376, 8);
  context.stroke();
  drawPixelText(context, 'THE LAST BELL', 640, 204, 13, PALETTE.cream, { align: 'center' });
  context.font = `italic 19px Georgia, "Times New Roman", serif`;
  context.fillStyle = PALETTE.brassLight;
  context.textAlign = 'center';
  context.fillText('A clocktower escape in one room', 640, 326);
  context.font = `14px ${SANS}`;
  context.fillStyle = 'rgba(241, 228, 199, 0.72)';
  const lines = [
    'The clock is dark. The tower door is locked.',
    'Three locks stand between you and dawn.',
    'Inspect the room, collect what you find, and read the tide.',
  ];
  for (let index = 0; index < lines.length; index += 1) context.fillText(lines[index], 640, 370 + index * 26);
  drawButton(context, { id: 'start', x: 530, y: 478, width: 220, height: 58, label: 'ENTER THE TOWER' }, state, hoverId === 'start');
  context.font = `11px ${SANS}`;
  context.fillStyle = 'rgba(241, 228, 199, 0.48)';
  context.fillText('MOUSE TO INSPECT  ·  KEYS 1-9 / ARROWS  ·  H FOR A HINT  ·  ESC TO CLOSE', 640, 554);
  context.restore();
  drawVignette(context, state);
}

export function drawDialOverlay(context, state, time, hoverId) {
  drawOverlayFrame(context, 'The Tide Dial', 'Match the three glowing marks hidden in the window.');
  context.save();
  for (let index = 0; index < 3; index += 1) {
    const cx = 492 + index * 182;
    const cy = 332;
    const selected = state.dialCursor === index;
    context.fillStyle = selected ? 'rgba(242, 196, 95, 0.12)' : 'rgba(255, 255, 255, 0.03)';
    roundedRect(context, cx - 58, cy - 68, 116, 136, 12);
    context.fill();
    context.strokeStyle = selected ? PALETTE.gold : 'rgba(180, 134, 60, 0.38)';
    context.lineWidth = selected ? 3 : 1.5;
    roundedRect(context, cx - 58, cy - 68, 116, 136, 12);
    context.stroke();
    context.fillStyle = '#0b1016';
    context.beginPath();
    context.arc(cx, cy, 44, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 4;
    context.beginPath();
    context.arc(cx, cy, 44, 0, Math.PI * 2);
    context.stroke();
    drawPixelText(context, String(state.dial[index]), cx, cy - 19, 11, selected ? PALETTE.gold : PALETTE.cream, { align: 'center' });
    for (let notch = 0; notch < 10; notch += 1) {
      const angle = (notch / 10) * Math.PI * 2 - Math.PI / 2;
      const inner = 50;
      const outer = notch % 5 === 0 ? 60 : 55;
      line(context, cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner, cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer, PALETTE.brassLight, notch % 5 === 0 ? 2 : 1);
    }
  }
  context.restore();
  for (const button of DIAL_BUTTONS) drawButton(context, button, state, hoverId === button.id);
  context.save();
  context.font = `12px ${SANS}`;
  context.fillStyle = 'rgba(241, 228, 199, 0.54)';
  context.textAlign = 'center';
  context.fillText('Click a dial, use ▲ ▼, or press 1 2 3 and ARROW KEYS. ENTER submits.', 640, 578);
  context.restore();
}

export function drawKeypadOverlay(context, state, time, hoverId) {
  drawOverlayFrame(context, 'Tower Door Lock', 'A four-digit brass keypad. The bell keeps the code.', { x: 380, y: 74, width: 520, height: 624 });
  context.save();
  context.fillStyle = '#080c11';
  roundedRect(context, 520, 205, 240, 58, 8);
  context.fill();
  context.strokeStyle = state.shake > 0 ? PALETTE.red : PALETTE.brass;
  context.lineWidth = 2;
  roundedRect(context, 520, 205, 240, 58, 8);
  context.stroke();
  for (let index = 0; index < 4; index += 1) {
    const digit = state.keypadEntry[index] ?? '';
    const x = 540 + index * 52;
    context.fillStyle = 'rgba(255, 255, 255, 0.035)';
    roundedRect(context, x, 214, 40, 40, 5);
    context.fill();
    if (digit) drawPixelText(context, digit, x + 20, 225, 6, PALETTE.gold, { align: 'center' });
    else {
      context.fillStyle = 'rgba(241, 228, 199, 0.25)';
      context.beginPath();
      context.arc(x + 20, 234, 3, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
  for (const button of KEYPAD_BUTTONS) {
    if (button.digit) {
      context.save();
      const hovered = hoverId === button.id;
      context.fillStyle = hovered ? '#c79b4c' : '#5f4827';
      roundedRect(context, button.x, button.y, button.width, button.height, 8);
      context.fill();
      context.strokeStyle = hovered ? PALETTE.white : 'rgba(242, 205, 128, 0.48)';
      context.lineWidth = 1.5;
      roundedRect(context, button.x, button.y, button.width, button.height, 8);
      context.stroke();
      context.font = `bold 25px Georgia, "Times New Roman", serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = hovered ? '#17120c' : PALETTE.cream;
      context.fillText(button.digit, button.x + button.width / 2, button.y + button.height / 2 + 1);
      context.restore();
    } else {
      drawButton(context, button, state, hoverId === button.id);
    }
  }
  context.save();
  context.font = `12px ${SANS}`;
  context.fillStyle = 'rgba(241, 228, 199, 0.54)';
  context.textAlign = 'center';
  context.fillText('Type digits or click the keypad. BACKSPACE clears. ENTER submits.', 640, 624);
  context.restore();
}

export function drawSafeOverlay(context, state, time, hoverId) {
  drawOverlayFrame(context, 'The Brass Safe', state.safeUnlocked ? 'The latch is open. Something heavy rests inside.' : 'Enter the tide numbers on the clock dial.');
  context.save();
  context.fillStyle = '#080d12';
  roundedRect(context, 460, 176, 360, 272, 12);
  context.fill();
  context.strokeStyle = PALETTE.brass;
  context.lineWidth = 4;
  roundedRect(context, 460, 176, 360, 272, 12);
  context.stroke();
  context.fillStyle = '#20170e';
  roundedRect(context, 492, 208, 296, 204, 8);
  context.fill();
  if (state.safeUnlocked) {
    context.fillStyle = 'rgba(242, 196, 95, 0.15)';
    roundedRect(context, 492, 208, 296, 204, 8);
    context.fill();
    drawItemIcon(context, ITEM.BRASS_KEY, 640, 310, 2.4);
    context.font = `italic 17px Georgia, "Times New Roman", serif`;
    context.fillStyle = PALETTE.brassLight;
    context.textAlign = 'center';
    context.fillText('A brass key with a wave-cut bow', 640, 386);
  } else {
    drawPixelText(context, 'LOCKED', 640, 292, 11, '#7d6237', { align: 'center' });
  }
  context.restore();
  for (const button of SAFE_BUTTONS) {
    if (button.id === 'safe-key' && (!state.safeUnlocked || state.inventory.includes(ITEM.BRASS_KEY))) continue;
    drawButton(context, button, state, hoverId === button.id);
  }
}

export function drawBellOverlay(context, state, time, hoverId) {
  drawOverlayFrame(context, 'The Last Bell', state.bellRung ? 'The note has revealed the door code: 1 8 4 7.' : 'One bell, one dawn. Its clapper is missing.');
  context.save();
  context.translate(640, 326);
  context.scale(1.22, 1.22);
  drawBell(context, { ...state, bellRung: state.bellRung, bellOpen: state.bellOpen }, time);
  context.restore();
  if (state.bellRung) {
    context.save();
    context.globalAlpha = 0.8 + Math.sin(time * 4) * 0.15;
    drawPixelText(context, '1  8  4  7', 640, 438, 9, PALETTE.gold, { align: 'center' });
    context.restore();
  } else if (!state.clapperInstalled) {
    context.save();
    context.font = `13px ${SANS}`;
    context.fillStyle = 'rgba(241, 228, 199, 0.62)';
    context.textAlign = 'center';
    context.fillText(state.hasItem(ITEM.BELL_CLAPPER) ? 'Use the Bell Clapper on the open bell frame.' : 'Lift the casing to see what the bell is missing.', 640, 448);
    context.restore();
  }
  for (const button of BELL_BUTTONS) {
    if (button.id === 'bell-action') {
      if (!state.bellOpen) button.label = 'LIFT THE CASING';
      else if (!state.clapperInstalled) button.label = state.inventory.includes(ITEM.BELL_CLAPPER) ? 'FIT THE CLAPPER' : 'SEARCH THE CASING';
      else if (!state.bellRung) button.label = 'PULL THE ROPE';
      else button.label = 'RING AGAIN';
    }
    drawButton(context, button, state, hoverId === button.id);
  }
}

export function drawHintOverlay(context, state, hint, hoverId) {
  drawOverlayFrame(context, 'A Nudge From the Tower', 'The room only offers a hint after you have paused a while.', { x: 360, y: 186, width: 560, height: 374 });
  context.save();
  context.font = `18px Georgia, "Times New Roman", serif`;
  context.fillStyle = PALETTE.cream;
  context.textAlign = 'center';
  const words = hint.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > 48) {
      lines.push(current.trim());
      current = word;
    } else current += ' ' + word;
  }
  if (current.trim()) lines.push(current.trim());
  for (let index = 0; index < lines.length; index += 1) context.fillText(lines[index], 640, 306 + index * 30);
  context.restore();
  for (const button of HINT_BUTTONS) drawButton(context, button, state, hoverId === button.id);
}

export function drawWinOverlay(context, state, time, hoverId) {
  context.save();
  const dawn = context.createLinearGradient(0, 0, 0, 720);
  dawn.addColorStop(0, '#f0b65a');
  dawn.addColorStop(0.45, '#b85f3e');
  dawn.addColorStop(1, '#2b1d24');
  context.fillStyle = dawn;
  context.fillRect(0, 0, 1280, 720);
  context.fillStyle = 'rgba(255, 241, 196, 0.32)';
  context.beginPath();
  context.arc(640, 290, 230, 0, Math.PI * 2);
  context.fill();
  context.restore();
  drawVignette(context, state);
  context.save();
  context.fillStyle = 'rgba(12, 10, 14, 0.86)';
  roundedRect(context, 300, 168, 680, 404, 18);
  context.fill();
  context.strokeStyle = PALETTE.brassLight;
  context.lineWidth = 3;
  roundedRect(context, 312, 180, 656, 380, 12);
  context.stroke();
  drawPixelText(context, 'DAWN BREAKS', 640, 220, 13, PALETTE.cream, { align: 'center' });
  context.font = `italic 21px Georgia, "Times New Roman", serif`;
  context.fillStyle = PALETTE.brassLight;
  context.textAlign = 'center';
  context.fillText('The last bell falls silent.', 640, 326);
  drawFitText(context, 'You read the tide, woke the clock, opened the safe and rang the bell.', 640, 370, 600, 14, 'rgba(241, 228, 199, 0.78)');
  drawFitText(context, `Escaped in ${Math.max(1, Math.round(state.elapsed))} seconds.`, 640, 398, 600, 14, 'rgba(241, 228, 199, 0.78)');
  context.font = `12px ${SANS}`;
  context.fillStyle = 'rgba(241, 228, 199, 0.54)';
  context.fillText('The clocktower is yours to leave.', 640, 442);
  context.restore();
  drawButton(context, WIN_BUTTONS[0], state, hoverId === 'replay');
}

export function drawScene(context, state, time, hintText, hoverId, activeHotspot) {
  if (state.scene === 'title') {
    drawTitleScreen(context, state, time, hoverId);
    return;
  }
  if (state.scene === 'win') {
    drawWinOverlay(context, state, time, hoverId);
    return;
  }
  drawBackdrop(context, state, time);
  drawRoom(context, state, time, activeHotspot);
  drawDust(context, time);
  drawVignette(context, state);
  drawRoomLabels(context, state);
  drawHud(context, state, hoverId);
  if (state.scene === 'dial') drawDialOverlay(context, state, time, hoverId);
  else if (state.scene === 'keypad') drawKeypadOverlay(context, state, time, hoverId);
  else if (state.scene === 'safe') drawSafeOverlay(context, state, time, hoverId);
  else if (state.scene === 'bell') drawBellOverlay(context, state, time, hoverId);
  else if (state.scene === 'hint') drawHintOverlay(context, state, hintText, hoverId);
  if (state.flash > 0) {
    context.save();
    context.globalAlpha = Math.min(0.34, state.flash * 0.34);
    context.fillStyle = PALETTE.white;
    context.fillRect(0, 0, 1280, 720);
    context.restore();
  }
}
