import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { GLYPHS } from '../game/src/fonts.js';

const CRC_TABLE = new Uint32Array(256);
for (let index = 0; index < 256; index += 1) {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  CRC_TABLE[index] = value >>> 0;
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let index = 0; index < bytes.length; index += 1) crc = CRC_TABLE[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, 'ascii');
  data.copy(out, 8);
  const crcInput = out.subarray(4, 8 + data.length);
  out.writeUInt32BE(crc32(crcInput), 8 + data.length);
  return out;
}

export function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  header[10] = 0;
  header[11] = 0;
  header[12] = 0;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    rgba.copy(raw, row + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    chunk('IHDR', header),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function parseColor(value) {
  if (typeof value !== 'string') return [255, 255, 255, 1];
  const text = value.trim().toLowerCase();
  if (text.startsWith('#')) {
    let hex = text.slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    const r = Number.parseInt(hex.slice(0, 2), 16) || 0;
    const g = Number.parseInt(hex.slice(2, 4), 16) || 0;
    const b = Number.parseInt(hex.slice(4, 6), 16) || 0;
    return [r, g, b, 1];
  }
  const match = text.match(/^rgba?\(([^)]+)\)$/);
  if (match) {
    const parts = match[1].split(',').map((part) => Number.parseFloat(part.trim()));
    return [parts[0] || 0, parts[1] || 0, parts[2] || 0, parts.length > 3 ? parts[3] : 1];
  }
  const named = {
    black: [0, 0, 0, 1], white: [255, 255, 255, 1], red: [255, 0, 0, 1], green: [0, 128, 0, 1], blue: [0, 0, 255, 1], transparent: [0, 0, 0, 0],
  };
  return named[text] ?? [255, 255, 255, 1];
}

export class Gradient {
  constructor(type, values) {
    this.type = type;
    this.values = values;
    this.stops = [];
  }
  addColorStop(offset, color) {
    this.stops.push({ offset, color: parseColor(color) });
    this.stops.sort((a, b) => a.offset - b.offset);
  }
  sample(t) {
    if (this.stops.length === 0) return [255, 255, 255, 1];
    const clamped = Math.max(0, Math.min(1, t));
    if (clamped <= this.stops[0].offset) return this.stops[0].color;
    if (clamped >= this.stops[this.stops.length - 1].offset) return this.stops[this.stops.length - 1].color;
    for (let index = 1; index < this.stops.length; index += 1) {
      const a = this.stops[index - 1];
      const b = this.stops[index];
      if (clamped <= b.offset) {
        const span = b.offset - a.offset || 1;
        const u = (clamped - a.offset) / span;
        return [
          a.color[0] + (b.color[0] - a.color[0]) * u,
          a.color[1] + (b.color[1] - a.color[1]) * u,
          a.color[2] + (b.color[2] - a.color[2]) * u,
          a.color[3] + (b.color[3] - a.color[3]) * u,
        ];
      }
    }
    return this.stops[this.stops.length - 1].color;
  }
  colorAt(x, y) {
    if (this.type === 'linear') {
      const [x0, y0, x1, y1] = this.values;
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len2 = dx * dx + dy * dy || 1;
      return this.sample(((x - x0) * dx + (y - y0) * dy) / len2);
    }
    const [x0, y0, r0, x1, y1, r1] = this.values;
    const dist = Math.hypot(x - x1, y - y1);
    return this.sample((dist - r0) / (r1 - r0 || 1));
  }
}

function matMul(a, b) {
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
}

function matInv(m) {
  const det = m[0] * m[3] - m[1] * m[2];
  if (Math.abs(det) < 1e-9) return [1, 0, 0, 1, 0, 0];
  const inv = [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det, 0, 0];
  inv[4] = -(inv[0] * m[4] + inv[2] * m[5]);
  inv[5] = -(inv[1] * m[4] + inv[3] * m[5]);
  return inv;
}

function applyMatrix(m, x, y) {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

export class SoftwareContext2D {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.pixels = Buffer.alloc(width * height * 4);
    this.pixels.fill(255);
    this.matrix = [1, 0, 0, 1, 0, 0];
    this.stack = [];
    this.fillStyle = '#000000';
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.lineCap = 'butt';
    this.lineJoin = 'miter';
    this.globalAlpha = 1;
    this.font = '16px serif';
    this.textAlign = 'left';
    this.textBaseline = 'alphabetic';
    this.shadowColor = 'rgba(0,0,0,0)';
    this.shadowBlur = 0;
    this.path = [];
    this.dash = [];
  }

  save() {
    this.stack.push({
      matrix: [...this.matrix], fillStyle: this.fillStyle, strokeStyle: this.strokeStyle, lineWidth: this.lineWidth,
      lineCap: this.lineCap, lineJoin: this.lineJoin, globalAlpha: this.globalAlpha, font: this.font,
      textAlign: this.textAlign, textBaseline: this.textBaseline, shadowColor: this.shadowColor, shadowBlur: this.shadowBlur, dash: [...this.dash],
    });
  }
  restore() {
    const saved = this.stack.pop();
    if (!saved) return;
    Object.assign(this, saved);
  }
  setTransform(a, b, c, d, e, f) { this.matrix = [a, b, c, d, e, f]; }
  resetTransform() { this.matrix = [1, 0, 0, 1, 0, 0]; }
  transform(a, b, c, d, e, f) { this.matrix = matMul(this.matrix, [a, b, c, d, e, f]); }
  translate(x, y) { this.matrix = matMul(this.matrix, [1, 0, 0, 1, x, y]); }
  scale(x, y) { this.matrix = matMul(this.matrix, [x, 0, 0, y, 0, 0]); }
  rotate(angle) { const c = Math.cos(angle); const s = Math.sin(angle); this.matrix = matMul(this.matrix, [c, s, -s, c, 0, 0]); }
  setLineDash(values) { this.dash = [...values]; }
  createLinearGradient(x0, y0, x1, y1) { return new Gradient('linear', [x0, y0, x1, y1]); }
  createRadialGradient(x0, y0, r0, x1, y1, r1) { return new Gradient('radial', [x0, y0, r0, x1, y1, r1]); }

  beginPath() { this.path = []; }
  moveTo(x, y) { this.path.push({ op: 'M', x, y }); }
  lineTo(x, y) { this.path.push({ op: 'L', x, y }); }
  closePath() { this.path.push({ op: 'Z' }); }
  rect(x, y, w, h) { this.path.push({ op: 'M', x, y }, { op: 'L', x: x + w, y }, { op: 'L', x: x + w, y: y + h }, { op: 'L', x, y: y + h }, { op: 'Z' }); }
  arc(cx, cy, radius, start, end, counterclockwise = false) {
    const delta = end - start;
    let sweep = delta;
    if (!counterclockwise && delta < 0) sweep = delta + Math.PI * 2;
    if (counterclockwise && delta > 0) sweep = delta - Math.PI * 2;
    const steps = Math.max(8, Math.ceil(Math.abs(sweep) / (Math.PI / 18)));
    for (let index = 0; index <= steps; index += 1) {
      const angle = start + (sweep * index) / steps;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      if (index === 0) this.path.push({ op: 'M', x, y });
      else this.path.push({ op: 'L', x, y });
    }
  }
  arcTo(x1, y1, x2, y2, radius) {
    const current = this.currentPoint();
    if (!current) { this.moveTo(x1, y1); return; }
    const [x0, y0] = current;
    const v1x = x0 - x1; const v1y = y0 - y1;
    const v2x = x2 - x1; const v2y = y2 - y1;
    const l1 = Math.hypot(v1x, v1y) || 1; const l2 = Math.hypot(v2x, v2y) || 1;
    const u1x = v1x / l1; const u1y = v1y / l1; const u2x = v2x / l2; const u2y = v2y / l2;
    const dot = Math.max(-1, Math.min(1, u1x * u2x + u1y * u2y));
    const angle = Math.acos(dot);
    if (angle < 1e-4) { this.lineTo(x1, y1); return; }
    const tangent = radius / Math.tan(angle / 2);
    const p1x = x1 + u1x * tangent; const p1y = y1 + u1y * tangent;
    const p2x = x1 + u2x * tangent; const p2y = y1 + u2y * tangent;
    this.lineTo(p1x, p1y);
    const bisX = u1x + u2x; const bisY = u1y + u2y;
    const bisLen = Math.hypot(bisX, bisY) || 1;
    const cx = x1 + (bisX / bisLen) * (radius / Math.sin(angle / 2));
    const cy = y1 + (bisY / bisLen) * (radius / Math.sin(angle / 2));
    const a1 = Math.atan2(p1y - cy, p1x - cx);
    const a2 = Math.atan2(p2y - cy, p2x - cx);
    let sweep = a2 - a1;
    if (sweep > Math.PI) sweep -= Math.PI * 2;
    if (sweep < -Math.PI) sweep += Math.PI * 2;
    const steps = Math.max(4, Math.ceil(Math.abs(sweep) / (Math.PI / 16)));
    for (let index = 1; index <= steps; index += 1) {
      const a = a1 + (sweep * index) / steps;
      this.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    }
  }
  ellipse(cx, cy, rx, ry, rotation, start, end) {
    const steps = 24;
    for (let index = 0; index <= steps; index += 1) {
      const angle = start + ((end - start) * index) / steps;
      const ex = Math.cos(angle) * rx;
      const ey = Math.sin(angle) * ry;
      const x = cx + ex * Math.cos(rotation) - ey * Math.sin(rotation);
      const y = cy + ex * Math.sin(rotation) + ey * Math.cos(rotation);
      if (index === 0) this.path.push({ op: 'M', x, y });
      else this.path.push({ op: 'L', x, y });
    }
  }
  currentPoint() {
    for (let index = this.path.length - 1; index >= 0; index -= 1) {
      const entry = this.path[index];
      if (entry.op !== 'Z') return [entry.x, entry.y];
    }
    return null;
  }

  flattenPath() {
    const subpaths = [];
    let current = null;
    for (const entry of this.path) {
      if (entry.op === 'M') {
        current = { points: [[entry.x, entry.y]], closed: false };
        subpaths.push(current);
      } else if (entry.op === 'L' && current) {
        current.points.push([entry.x, entry.y]);
      } else if (entry.op === 'Z' && current) {
        current.closed = true;
        current = null;
      }
    }
    return subpaths;
  }

  blendPixel(x, y, color) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const alpha = Math.max(0, Math.min(1, color[3] * this.globalAlpha));
    if (alpha <= 0) return;
    const offset = (y * this.width + x) * 4;
    this.pixels[offset] = Math.round(this.pixels[offset] * (1 - alpha) + color[0] * alpha);
    this.pixels[offset + 1] = Math.round(this.pixels[offset + 1] * (1 - alpha) + color[1] * alpha);
    this.pixels[offset + 2] = Math.round(this.pixels[offset + 2] * (1 - alpha) + color[2] * alpha);
    this.pixels[offset + 3] = 255;
  }

  scanPolygon(points, callback) {
    if (points.length < 2) return;
    let minY = Infinity; let maxY = -Infinity;
    for (const [, y] of points) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(this.height - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y += 1) {
      const crossings = [];
      for (let index = 0; index < points.length; index += 1) {
        const a = points[index];
        const b = points[(index + 1) % points.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          const t = (y - a[1]) / (b[1] - a[1]);
          crossings.push(a[0] + (b[0] - a[0]) * t);
        }
      }
      crossings.sort((a, b) => a - b);
      for (let index = 0; index + 1 < crossings.length; index += 2) {
        const start = Math.max(0, Math.ceil(crossings[index]));
        const end = Math.min(this.width - 1, Math.floor(crossings[index + 1]));
        callback(y, start, end);
      }
    }
  }

  fill() {
    for (const subpath of this.flattenPath()) {
      const world = subpath.points.map(([x, y]) => applyMatrix(this.matrix, x, y));
      this.scanPolygon(world, (y, start, end) => {
        for (let x = start; x <= end; x += 1) {
          const color = this.fillStyle instanceof Gradient ? this.fillStyle.colorAt(x, y) : parseColor(this.fillStyle);
          this.blendPixel(x, y, color);
        }
      });
    }
  }

  stroke() {
    const half = Math.max(0.5, this.lineWidth / 2);
    for (const subpath of this.flattenPath()) {
      const pts = subpath.points.map(([x, y]) => applyMatrix(this.matrix, x, y));
      const segments = [];
      for (let index = 0; index + 1 < pts.length; index += 1) segments.push([pts[index], pts[index + 1]]);
      if (subpath.closed && pts.length > 2) segments.push([pts[pts.length - 1], pts[0]]);
      for (const [a, b] of segments) {
        const dx = b[0] - a[0]; const dy = b[1] - a[1];
        const len = Math.hypot(dx, dy);
        if (len < 0.01) continue;
        const nx = (-dy / len) * half; const ny = (dx / len) * half;
        const quad = [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
        this.scanPolygon(quad, (y, start, end) => {
          for (let x = start; x <= end; x += 1) {
            const color = this.strokeStyle instanceof Gradient ? this.strokeStyle.colorAt(x, y) : parseColor(this.strokeStyle);
            this.blendPixel(x, y, color);
          }
        });
      }
    }
  }

  fillRect(x, y, width, height) {
    const corners = [[x, y], [x + width, y], [x + width, y + height], [x, y + height]].map(([px, py]) => applyMatrix(this.matrix, px, py));
    this.scanPolygon(corners, (row, start, end) => {
      for (let col = start; col <= end; col += 1) {
        const color = this.fillStyle instanceof Gradient ? this.fillStyle.colorAt(col, row) : parseColor(this.fillStyle);
        this.blendPixel(col, row, color);
      }
    });
  }
  strokeRect(x, y, width, height) {
    const previous = this.path;
    this.beginPath();
    this.rect(x, y, width, height);
    this.stroke();
    this.path = previous;
  }
  clearRect(x, y, width, height) {
    const previous = this.fillStyle;
    this.fillStyle = '#000000';
    this.fillRect(x, y, width, height);
    this.fillStyle = previous;
  }
  clip() {}

  measureText(text) {
    const size = Number.parseFloat((this.font.match(/(\d+(?:\.\d+)?)px/) ?? [])[1] ?? 16);
    const cell = Math.max(1, size / 8);
    const gap = Math.max(1, Math.round(cell));
    const content = String(text);
    return { width: content.length * (5 * cell + gap) - gap };
  }

  fillText(text, x, y) {
    const match = this.font.match(/(\d+(?:\.\d+)?)px/);
    const size = Math.max(8, Number.parseFloat(match ? match[1] : '16'));
    const [px, py] = applyMatrix(this.matrix, x, y);
    const scale = Math.hypot(this.matrix[0], this.matrix[1]);
    const cell = Math.max(1, (size * scale) / 8);
    const gap = Math.max(1, Math.round(cell));
    const content = String(text).toUpperCase();
    const width = content.length * (5 * cell + gap) - gap;
    let startX = px;
    if (this.textAlign === 'center') startX = px - width / 2;
    else if (this.textAlign === 'right') startX = px - width;
    const glyphHeight = 7 * cell;
    let startY = py - glyphHeight;
    if (this.textBaseline === 'top') startY = py;
    else if (this.textBaseline === 'middle') startY = py - glyphHeight / 2;
    const color = parseColor(this.fillStyle);
    for (let index = 0; index < content.length; index += 1) {
      const glyph = GLYPHS[content[index]] ?? GLYPHS['?'];
      const gx = startX + index * (5 * cell + gap);
      for (let row = 0; row < 7; row += 1) {
        for (let col = 0; col < 5; col += 1) {
          if (glyph[row][col] !== '1') continue;
          const left = Math.round(gx + col * cell);
          const right = Math.max(left + 1, Math.round(gx + (col + 1) * cell));
          const top = Math.round(startY + row * cell);
          const bottom = Math.max(top + 1, Math.round(startY + (row + 1) * cell));
          for (let yy = top; yy < bottom; yy += 1) {
            for (let xx = left; xx < right; xx += 1) this.blendPixel(xx, yy, color);
          }
        }
      }
    }
  }

  toPng() {
    return encodePng(this.width, this.height, this.pixels);
  }
  writePng(path) {
    writeFileSync(path, this.toPng());
  }
}
