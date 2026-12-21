import { ITEM_META, PALETTE, SANS } from './config.js';
import { drawPixelText, drawRune } from './fonts.js';

export function roundedRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

export function line(context, x1, y1, x2, y2, color, width = 2) {
  context.save();
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
  context.restore();
}

export function drawGear(context, cx, cy, radius, teeth, rotation, color) {
  context.save();
  context.translate(cx, cy);
  context.rotate(rotation);
  context.fillStyle = color;
  context.beginPath();
  const steps = teeth * 4;
  for (let index = 0; index < steps; index += 1) {
    const angle = (index / steps) * Math.PI * 2;
    const r = index % 4 < 2 ? radius : radius * 0.78;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fill();
  context.fillStyle = PALETTE.ink;
  context.beginPath();
  context.arc(0, 0, radius * 0.26, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

export function drawBackdrop(context, state, time) {
  const gradient = context.createLinearGradient(0, 0, 0, 720);
  gradient.addColorStop(0, '#0a0f16');
  gradient.addColorStop(0.6, '#121b24');
  gradient.addColorStop(1, '#080b10');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1280, 720);

  context.save();
  context.globalAlpha = 0.25;
  context.strokeStyle = PALETTE.stoneLight;
  context.lineWidth = 1;
  for (let y = 36; y < 720; y += 54) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(1280, y + (Math.sin(y * 0.02) * 3));
    context.stroke();
  }
  for (let x = 40; x < 1280; x += 78) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + Math.sin(x * 0.01) * 8, 720);
    context.stroke();
  }
  context.restore();

  const glow = context.createRadialGradient(640, 300, 30, 640, 300, 650);
  if (state.powerOn) {
    glow.addColorStop(0, 'rgba(240, 198, 108, 0.16)');
    glow.addColorStop(0.5, 'rgba(206, 150, 65, 0.06)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else {
    glow.addColorStop(0, 'rgba(78, 143, 150, 0.12)');
    glow.addColorStop(0.55, 'rgba(33, 75, 87, 0.05)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  }
  context.fillStyle = glow;
  context.fillRect(0, 0, 1280, 720);

  const beamX = state.powerOn ? 820 : 220;
  const beam = context.createLinearGradient(beamX, 0, beamX - 140, 720);
  beam.addColorStop(0, state.powerOn ? 'rgba(244, 210, 133, 0.07)' : 'rgba(103, 177, 183, 0.04)');
  beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = beam;
  context.beginPath();
  context.moveTo(beamX - 120, 0);
  context.lineTo(beamX + 120, 0);
  context.lineTo(beamX - 260, 720);
  context.lineTo(beamX - 520, 720);
  context.closePath();
  context.fill();
}

export function drawWall(context, state) {
  context.fillStyle = PALETTE.stoneDark;
  context.fillRect(0, 72, 1280, 566);
  context.fillStyle = '#171f27';
  context.fillRect(0, 72, 1280, 18);
  context.fillStyle = PALETTE.stone;
  context.fillRect(0, 90, 1280, 8);

  context.save();
  context.globalAlpha = 0.38;
  for (let row = 0; row < 6; row += 1) {
    const y = 118 + row * 84;
    context.strokeStyle = row % 2 === 0 ? '#34414b' : '#222c35';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(1280, y);
    context.stroke();
    for (let col = 0; col < 8; col += 1) {
      const x = col * 176 + (row % 2 === 0 ? 48 : 0);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x, y + 84);
      context.stroke();
    }
  }
  context.restore();

  const floor = context.createLinearGradient(0, 604, 0, 720);
  floor.addColorStop(0, '#202a32');
  floor.addColorStop(1, '#0d1218');
  context.fillStyle = floor;
  context.fillRect(0, 604, 1280, 116);
  context.fillStyle = '#3c4850';
  context.fillRect(0, 600, 1280, 6);

  context.save();
  context.globalAlpha = 0.4;
  for (let index = 0; index < 9; index += 1) {
    context.strokeStyle = '#4a5760';
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(index * 160 + 20, 606);
    context.lineTo(index * 160 - 120, 720);
    context.stroke();
  }
  context.restore();
}

export function drawWindow(context, state, time) {
  const x = 70;
  const y = 112;
  const width = 236;
  const height = 242;
  context.save();
  context.fillStyle = '#121a22';
  roundedRect(context, x - 14, y - 14, width + 28, height + 28, 10);
  context.fill();
  context.fillStyle = '#26333c';
  roundedRect(context, x - 7, y - 7, width + 14, height + 14, 6);
  context.fill();

  const sky = context.createLinearGradient(x, y, x, y + height);
  if (state.powerOn) {
    sky.addColorStop(0, '#2f5f7c');
    sky.addColorStop(0.55, '#3b8d91');
    sky.addColorStop(1, '#163741');
  } else {
    sky.addColorStop(0, '#0d1722');
    sky.addColorStop(0.55, '#14252f');
    sky.addColorStop(1, '#0b141b');
  }
  context.fillStyle = sky;
  context.fillRect(x, y, width, height);

  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  const moonX = x + 170;
  const moonY = y + 52;
  context.fillStyle = state.powerOn ? '#f4e8c4' : '#c8d8d8';
  context.beginPath();
  context.arc(moonX, moonY, 24, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = state.powerOn ? '#3b8d91' : '#14252f';
  context.beginPath();
  context.arc(moonX + 9, moonY - 5, 21, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = state.powerOn ? 'rgba(240, 225, 182, 0.28)' : 'rgba(100, 148, 157, 0.16)';
  context.lineWidth = 1;
  for (let row = 0; row < 6; row += 1) {
    const yy = y + 130 + row * 18;
    context.beginPath();
    for (let xx = x; xx <= x + width; xx += 8) {
      const wave = Math.sin(xx * 0.05 + time * 0.8 + row) * 3;
      if (xx === x) context.moveTo(xx, yy + wave);
      else context.lineTo(xx, yy + wave);
    }
    context.stroke();
  }
  context.restore();

  context.strokeStyle = '#1c272f';
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(x + width / 2, y);
  context.lineTo(x + width / 2, y + height);
  context.moveTo(x, y + height * 0.52);
  context.lineTo(x + width, y + height * 0.52);
  context.stroke();

  context.fillStyle = '#1a242c';
  context.fillRect(x - 16, y + height + 8, width + 32, 14);
  context.fillStyle = '#50606a';
  context.fillRect(x - 12, y + height + 9, width + 24, 3);

  context.save();
  if (state.powerOn) {
    context.shadowColor = PALETTE.gold;
    context.shadowBlur = 14;
  }
  context.fillStyle = state.powerOn ? PALETTE.gold : '#39454b';
  for (let index = 0; index < 3; index += 1) {
    const nx = x + 52 + index * 66;
    const ny = y + height - 22;
    context.beginPath();
    context.moveTo(nx, ny - 8);
    context.lineTo(nx + 8, ny);
    context.lineTo(nx, ny + 8);
    context.lineTo(nx - 8, ny);
    context.closePath();
    context.fill();
  }
  context.restore();

  if (state.powerOn) {
    context.save();
    context.globalAlpha = 0.85;
    drawPixelText(context, '3 7 1', x + width / 2, y + height - 54, 7.5, PALETTE.gold, { align: 'center' });
    context.restore();
  }

  context.fillStyle = '#b9924a';
  context.fillRect(x - 2, y + height - 2, 5, 12);
  context.fillRect(x + width - 3, y + height - 2, 5, 12);
  context.restore();
}

export function drawClock(context, state, time) {
  const cx = 492;
  const cy = 196;
  const radius = 108;
  context.save();
  context.fillStyle = '#1d252d';
  context.beginPath();
  context.arc(cx, cy, radius + 20, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = PALETTE.brassDark;
  context.lineWidth = 8;
  context.beginPath();
  context.arc(cx, cy, radius + 13, 0, Math.PI * 2);
  context.stroke();
  context.strokeStyle = PALETTE.brass;
  context.lineWidth = 3;
  context.beginPath();
  context.arc(cx, cy, radius + 6, 0, Math.PI * 2);
  context.stroke();

  const face = context.createRadialGradient(cx - 20, cy - 26, 8, cx, cy, radius);
  face.addColorStop(0, state.powerOn ? '#efe0b8' : '#c7c3af');
  face.addColorStop(0.72, state.powerOn ? '#d4bb86' : '#8d918e');
  face.addColorStop(1, '#8e764a');
  context.fillStyle = face;
  context.beginPath();
  context.arc(cx, cy, radius, 0, Math.PI * 2);
  context.fill();

  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = radius - (index % 3 === 0 ? 18 : 10);
    const outer = radius - 3;
    context.strokeStyle = '#352a1d';
    context.lineWidth = index % 3 === 0 ? 4 : 2;
    context.beginPath();
    context.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    context.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    context.stroke();
  }

  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2 - Math.PI / 2;
    const tx = cx + Math.cos(angle) * (radius - 36);
    const ty = cy + Math.sin(angle) * (radius - 36);
    drawPixelText(context, String(index === 0 ? 12 : index), tx, ty - 5, 4.5, '#2b241b', { align: 'center' });
  }

  const hourAngle = ((3 + 7 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = (7 / 60) * Math.PI * 2 - Math.PI / 2;
  context.strokeStyle = '#231c14';
  context.lineWidth = 7;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(cx, cy);
  context.lineTo(cx + Math.cos(hourAngle) * 52, cy + Math.sin(hourAngle) * 52);
  context.stroke();
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(cx, cy);
  context.lineTo(cx + Math.cos(minuteAngle) * 78, cy + Math.sin(minuteAngle) * 78);
  context.stroke();
  context.fillStyle = PALETTE.brassLight;
  context.beginPath();
  context.arc(cx, cy, 8, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = state.powerOn ? 'rgba(255, 225, 139, 0.35)' : 'rgba(0, 0, 0, 0.2)';
  context.beginPath();
  context.arc(cx - 22, cy - 30, 18, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = PALETTE.brassDark;
  roundedRect(context, cx - 78, cy + radius + 12, 156, 34, 6);
  context.fill();
  context.fillStyle = PALETTE.brass;
  roundedRect(context, cx - 68, cy + radius + 18, 136, 20, 4);
  context.fill();
  context.fillStyle = '#2b2217';
  for (let index = 0; index < 3; index += 1) {
    context.fillRect(cx - 42 + index * 34, cy + radius + 21, 18, 14);
  }
  context.restore();
}

export function drawDrawer(context, state) {
  const x = 366;
  const y = 428;
  const width = 252;
  const height = 118;
  context.save();
  context.fillStyle = '#172028';
  context.fillRect(x - 12, y - 10, width + 24, 12);
  context.fillStyle = '#5a3b22';
  roundedRect(context, x, y, width, height, 4);
  context.fill();
  context.fillStyle = '#7b502c';
  roundedRect(context, x + 8, y + 8, width - 16, height - 16, 3);
  context.fill();
  context.strokeStyle = '#3d2818';
  context.lineWidth = 3;
  context.strokeRect(x + 20, y + 20, width - 40, height - 40);
  context.fillStyle = PALETTE.brass;
  roundedRect(context, x + width / 2 - 28, y + 48, 56, 12, 5);
  context.fill();
  if (state.drawerOpen) {
    context.fillStyle = '#261a12';
    context.fillRect(x + 10, y + 24, width - 20, 64);
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 2;
    context.strokeRect(x + 10, y + 24, width - 20, 64);
    context.fillStyle = '#b98a3e';
    context.beginPath();
    context.arc(x + 54, y + 56, 15, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#e9c67a';
    context.beginPath();
    context.arc(x + 50, y + 51, 5, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

export function drawSafe(context, state) {
  const x = 694;
  const y = 386;
  const width = 196;
  const height = 168;
  context.save();
  context.fillStyle = '#131c24';
  context.fillRect(x - 8, y - 8, width + 16, height + 16);
  context.fillStyle = PALETTE.brassDark;
  roundedRect(context, x, y, width, height, 8);
  context.fill();
  context.fillStyle = '#7e5d2b';
  roundedRect(context, x + 10, y + 10, width - 20, height - 20, 5);
  context.fill();
  context.strokeStyle = '#d1a451';
  context.lineWidth = 3;
  context.strokeRect(x + 22, y + 22, width - 44, height - 44);
  context.fillStyle = '#2b2014';
  context.beginPath();
  context.arc(x + width / 2, y + height / 2, 28, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = PALETTE.brassLight;
  context.lineWidth = 4;
  context.beginPath();
  context.arc(x + width / 2, y + height / 2, 20, 0, Math.PI * 2);
  context.stroke();
  drawRune(context, 'key', x + width / 2 - 16, y + height / 2 - 17, 32, PALETTE.gold);
  if (state.safeUnlocked) {
    context.fillStyle = 'rgba(244, 196, 95, 0.22)';
    roundedRect(context, x + 18, y + 18, width - 36, height - 36, 5);
    context.fill();
    context.fillStyle = PALETTE.gold;
    context.beginPath();
    context.arc(x + width - 32, y + height / 2, 6, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

export function drawFuseCabinet(context, state) {
  const x = 908;
  const y = 176;
  const width = 138;
  const height = 190;
  context.save();
  context.fillStyle = '#111920';
  context.fillRect(x - 8, y - 8, width + 16, height + 16);
  context.fillStyle = '#35424b';
  roundedRect(context, x, y, width, height, 5);
  context.fill();
  context.fillStyle = '#1b262e';
  context.fillRect(x + 10, y + 10, width - 20, height - 20);
  context.fillStyle = state.powerOn ? '#f0c35c' : '#56757a';
  context.beginPath();
  context.arc(x + width / 2, y + 46, 18, 0, Math.PI * 2);
  context.fill();
  if (state.powerOn) {
    context.save();
    context.globalAlpha = 0.3 + Math.sin(Date.now() * 0.004) * 0.08;
    context.fillStyle = PALETTE.gold;
    context.beginPath();
    context.arc(x + width / 2, y + 46, 31, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
  context.strokeStyle = '#89928d';
  context.lineWidth = 2;
  context.strokeRect(x + 30, y + 86, 78, 44);
  if (!state.fuseInstalled) {
    context.fillStyle = '#0d1115';
    context.fillRect(x + 46, y + 98, 46, 20);
    context.strokeStyle = '#d3b16a';
    context.strokeRect(x + 46, y + 98, 46, 20);
  } else {
    context.fillStyle = '#7fc8c8';
    roundedRect(context, x + 46, y + 98, 46, 20, 8);
    context.fill();
    context.fillStyle = '#d7f2ef';
    context.fillRect(x + 62, y + 100, 4, 16);
    context.fillStyle = '#e5c468';
    context.fillRect(x + 44, y + 100, 5, 16);
    context.fillRect(x + 89, y + 100, 5, 16);
  }
  drawPixelText(context, 'LAMP', x + width / 2, y + 144, 5.5, '#b6c1b8', { align: 'center' });
  context.restore();
}

export function drawBell(context, state, time) {
  const x = 1038;
  const y = 94;
  const width = 162;
  const height = 274;
  context.save();
  context.fillStyle = '#141d25';
  roundedRect(context, x - 8, y - 8, width + 16, height + 16, 8);
  context.fill();
  context.strokeStyle = '#4b5a63';
  context.lineWidth = 4;
  context.strokeRect(x + 8, y + 8, width - 16, height - 16);
  context.strokeStyle = '#76633d';
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(x + 24, y + 24);
  context.lineTo(x + width - 24, y + 24);
  context.stroke();
  const sway = state.bellRung ? Math.sin(time * 5) * Math.max(0, 1 - (state.elapsed % 1)) * 4 : 0;
  context.translate(sway, 0);
  context.fillStyle = '#6d5227';
  context.beginPath();
  context.moveTo(x + width / 2, y + 26);
  context.lineTo(x + width / 2 + 38, y + 126);
  context.lineTo(x + width / 2 + 58, y + 170);
  context.lineTo(x + width / 2 - 58, y + 170);
  context.lineTo(x + width / 2 - 38, y + 126);
  context.closePath();
  context.fill();
  context.fillStyle = '#c59b4b';
  context.beginPath();
  context.moveTo(x + width / 2, y + 42);
  context.lineTo(x + width / 2 + 28, y + 126);
  context.lineTo(x + width / 2 + 45, y + 158);
  context.lineTo(x + width / 2 - 45, y + 158);
  context.lineTo(x + width / 2 - 28, y + 126);
  context.closePath();
  context.fill();
  context.fillStyle = '#e4be6e';
  context.beginPath();
  context.ellipse(x + width / 2 - 18, y + 104, 9, 30, -0.2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = state.bellOpen ? '#231a10' : '#8e6d37';
  context.beginPath();
  context.arc(x + width / 2, y + 172, 14, 0, Math.PI * 2);
  context.fill();
  if (state.bellOpen) {
    context.strokeStyle = '#c8a259';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(x + width / 2, y + 172, 14, 0, Math.PI * 2);
    context.stroke();
  }
  if (state.clapperInstalled) {
    context.fillStyle = '#e7d5a2';
    context.fillRect(x + width / 2 - 3, y + 172, 6, 32);
    context.beginPath();
    context.arc(x + width / 2, y + 206, 8, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  context.save();
  context.strokeStyle = state.bellRung ? PALETTE.gold : '#6d5227';
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(x + width / 2, y + 20);
  context.lineTo(x + width / 2, y + 56);
  context.stroke();
  context.fillStyle = state.bellRung ? PALETTE.gold : '#7b5e2e';
  context.beginPath();
  context.arc(x + width / 2, y + 18, 9, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

export function drawDoor(context, state, time) {
  const x = 936;
  const y = 378;
  const width = 264;
  const height = 316;
  context.save();
  context.fillStyle = '#111820';
  roundedRect(context, x - 10, y - 10, width + 20, height + 10, 10);
  context.fill();
  const opening = state.doorUnlocked ? Math.min(1, (time % 100) * 0.2) : 0;
  if (state.doorUnlocked) {
    const dawn = context.createLinearGradient(x, y, x, y + height);
    dawn.addColorStop(0, '#f4c56c');
    dawn.addColorStop(0.55, '#d98c4c');
    dawn.addColorStop(1, '#703a2f');
    context.fillStyle = dawn;
    context.fillRect(x, y, width, height);
    context.fillStyle = 'rgba(255, 245, 205, 0.45)';
    context.beginPath();
    context.arc(x + width / 2, y + 120, 76, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = '#3d2a1c';
  roundedRect(context, x, y, width, height, 5);
  context.fill();
  context.fillStyle = state.doorUnlocked ? '#5d3f28' : '#533820';
  roundedRect(context, x + 18, y + 18, width - 36, height - 24, 3);
  context.fill();
  context.strokeStyle = '#28190f';
  context.lineWidth = 5;
  for (let index = 1; index < 4; index += 1) {
    context.beginPath();
    context.moveTo(x + 30, y + index * 76);
    context.lineTo(x + width - 30, y + index * 76);
    context.stroke();
  }
  context.fillStyle = PALETTE.brass;
  context.fillRect(x + 16, y + 72, width - 32, 9);
  context.fillRect(x + 16, y + 226, width - 32, 9);
  context.fillStyle = '#9d7637';
  context.beginPath();
  context.arc(x + width - 52, y + 172, 13, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#e4bc6b';
  context.beginPath();
  context.arc(x + width - 56, y + 168, 5, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = '#1c252c';
  roundedRect(context, x + width / 2 - 42, y + 112, 84, 58, 6);
  context.fill();
  context.strokeStyle = state.doorUnlocked ? '#7fc5a0' : PALETTE.brass;
  context.lineWidth = 3;
  context.strokeRect(x + width / 2 - 42, y + 112, 84, 58);
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      context.fillStyle = state.doorUnlocked ? '#73b48c' : '#d6ad5c';
      context.fillRect(x + width / 2 - 30 + col * 15, y + 124 + row * 18, 9, 9);
    }
  }

  if (state.doorUnlocked) {
    context.fillStyle = 'rgba(255, 234, 177, 0.2)';
    context.fillRect(x, y, width * opening, height);
  }
  context.restore();
}

export function drawNotes(context, state) {
  const x = 48;
  const y = 498;
  context.save();
  context.fillStyle = '#1a222a';
  roundedRect(context, x, y, 250, 152, 4);
  context.fill();
  context.save();
  context.translate(x + 18, y + 16);
  context.rotate(-0.03);
  context.fillStyle = '#d8c59c';
  context.fillRect(0, 0, 212, 120);
  context.strokeStyle = 'rgba(75, 58, 38, 0.25)';
  context.lineWidth = 1;
  for (let index = 0; index < 7; index += 1) {
    context.beginPath();
    context.moveTo(12, 18 + index * 15);
    context.lineTo(196 - (index % 2) * 24, 18 + index * 15);
    context.stroke();
  }
  drawPixelText(context, 'THE TIDE', 16, 8, 4.2, '#4c3826');
  drawPixelText(context, state.powerOn ? 'KEEP THE BELL' : 'READ THE GLASS', 16, 82, 3.7, '#6e3c2b');
  context.fillStyle = 'rgba(107, 74, 41, 0.28)';
  context.beginPath();
  context.arc(174, 76, 18, 0, Math.PI * 2);
  context.fill();
  context.restore();
  context.restore();
}

export function drawHangingLamp(context, state) {
  const x = 654;
  const y = 0;
  context.save();
  context.strokeStyle = '#222b32';
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x, y + 92);
  context.stroke();
  context.fillStyle = '#303b43';
  context.beginPath();
  context.moveTo(x - 46, y + 122);
  context.lineTo(x - 18, y + 90);
  context.lineTo(x + 18, y + 90);
  context.lineTo(x + 46, y + 122);
  context.closePath();
  context.fill();
  context.fillStyle = state.powerOn ? '#ffe49a' : '#46545c';
  context.beginPath();
  context.arc(x, y + 122, 17, 0, Math.PI * 2);
  context.fill();
  if (state.powerOn) {
    context.save();
    context.globalAlpha = 0.16;
    context.fillStyle = '#ffd979';
    context.beginPath();
    context.moveTo(x - 30, y + 126);
    context.lineTo(x + 30, y + 126);
    context.lineTo(x + 170, 640);
    context.lineTo(x - 170, 640);
    context.closePath();
    context.fill();
    context.restore();
  }
  context.restore();
}

export function drawRoom(context, state, time, hover) {
  drawWall(context, state);
  drawWindow(context, state, time);
  drawHangingLamp(context, state);
  drawClock(context, state, time);
  drawDrawer(context, state);
  drawNotes(context, state);
  drawSafe(context, state);
  drawFuseCabinet(context, state);
  drawBell(context, state, time);
  drawDoor(context, state, time);

  if (hover) {
    context.save();
    context.strokeStyle = state.hover === hover ? 'rgba(242, 196, 95, 0.9)' : 'rgba(242, 196, 95, 0.38)';
    context.lineWidth = state.hover === hover ? 3 : 2;
    context.setLineDash(state.hover === hover ? [] : [7, 6]);
    roundedRect(context, hover.x, hover.y, hover.width, hover.height, 8);
    context.stroke();
    context.restore();
  }

  context.save();
  context.globalAlpha = 0.32;
  context.fillStyle = PALETTE.teal;
  context.beginPath();
  context.arc(292, 612, 140, Math.PI, Math.PI * 2);
  context.fill();
  context.restore();
}

export function drawRoomLabels(context, state) {
  const labels = [
    ['TIDE WINDOW', 188, 382],
    ['CLOCK DIAL', 492, 356],
    ['DRAWER', 492, 566],
    ['SAFE', 792, 574],
    ['FUSE', 977, 382],
    ['BELL', 1119, 382],
    ['TOWER DOOR', 1068, 704],
    ['NOTES', 173, 670],
  ];
  context.save();
  context.font = `10px ${SANS}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const [text, x, y] of labels) {
    context.fillStyle = 'rgba(7, 10, 15, 0.58)';
    roundedRect(context, x - 42, y - 9, 84, 18, 9);
    context.fill();
    context.fillStyle = 'rgba(241, 228, 199, 0.72)';
    context.fillText(text, x, y + 0.5);
  }
  context.restore();
}

export function drawInventory(context, state) {
  const x = 28;
  const y = 644;
  const slot = 64;
  const gap = 10;
  context.save();
  context.fillStyle = 'rgba(8, 12, 17, 0.78)';
  roundedRect(context, x - 10, y - 10, 6 * (slot + gap) + 12, slot + 20, 8);
  context.fill();
  context.strokeStyle = 'rgba(180, 134, 60, 0.45)';
  context.lineWidth = 1.5;
  roundedRect(context, x - 10, y - 10, 6 * (slot + gap) + 12, slot + 20, 8);
  context.stroke();
  for (let index = 0; index < 6; index += 1) {
    const sx = x + index * (slot + gap);
    const item = state.inventory[index];
    const selected = item && state.selectedItem === item;
    context.fillStyle = selected ? 'rgba(242, 196, 95, 0.22)' : 'rgba(255, 255, 255, 0.035)';
    roundedRect(context, sx, y, slot, slot, 6);
    context.fill();
    context.strokeStyle = selected ? PALETTE.gold : 'rgba(190, 205, 206, 0.18)';
    context.lineWidth = selected ? 2.5 : 1;
    roundedRect(context, sx, y, slot, slot, 6);
    context.stroke();
    if (item) drawItemIcon(context, item, sx + slot / 2, y + slot / 2, 0.75);
  }
  context.restore();
}

export function drawItemIcon(context, item, cx, cy, scale = 1) {
  context.save();
  context.translate(cx, cy);
  context.scale(scale, scale);
  if (item === 'brass_key') {
    context.strokeStyle = '#e0b358';
    context.lineWidth = 5;
    context.beginPath();
    context.arc(-10, 0, 11, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = '#e0b358';
    context.fillRect(0, -3, 28, 6);
    context.fillRect(17, 3, 5, 9);
    context.fillRect(25, 3, 5, 12);
  } else if (item === 'fuse') {
    context.fillStyle = '#7bc8c6';
    roundedRect(context, -22, -10, 44, 20, 8);
    context.fill();
    context.fillStyle = '#e5c468';
    context.fillRect(-24, -8, 7, 16);
    context.fillRect(17, -8, 7, 16);
    context.fillStyle = '#d9f3ee';
    context.fillRect(-3, -7, 4, 14);
  } else if (item === 'lens') {
    context.fillStyle = '#d78a3a';
    context.beginPath();
    context.arc(0, 0, 17, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#f5d38a';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(0, 0, 17, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = 'rgba(255, 241, 194, 0.55)';
    context.beginPath();
    context.arc(-5, -6, 5, 0, Math.PI * 2);
    context.fill();
  } else if (item === 'bell_clapper') {
    context.strokeStyle = '#e6d29a';
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(0, -22);
    context.lineTo(0, 12);
    context.stroke();
    context.fillStyle = '#e6d29a';
    context.beginPath();
    context.arc(0, 16, 9, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

export function drawVignette(context, state) {
  const vignette = context.createRadialGradient(640, 360, 250, 640, 360, 760);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.58)');
  context.fillStyle = vignette;
  context.fillRect(0, 0, 1280, 720);
  if (state.powerOn) {
    context.fillStyle = 'rgba(244, 196, 95, 0.035)';
    context.fillRect(0, 0, 1280, 720);
  }
}

export function drawDust(context, time) {
  context.save();
  for (let index = 0; index < 42; index += 1) {
    const x = (index * 197 + time * (6 + (index % 5))) % 1280;
    const y = (index * 89 + Math.sin(time * 0.4 + index) * 22) % 640;
    context.fillStyle = `rgba(242, 219, 166, ${0.05 + (index % 4) * 0.025})`;
    context.beginPath();
    context.arc(x, y, 1 + (index % 3) * 0.6, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

export function drawItemLabel(context, item) {
  if (!item) return;
  const meta = ITEM_META[item];
  if (!meta) return;
  context.save();
  context.font = `11px ${SANS}`;
  context.fillStyle = meta.color;
  context.textAlign = 'right';
  context.fillText(meta.name.toUpperCase(), 1256, 700);
  context.restore();
}
