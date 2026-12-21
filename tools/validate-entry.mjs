import { lstatSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  buildDossier,
  htmlFacts,
  isRelativeRef,
  isRelativeSpecifier,
  resolveGamePath,
  sourceImports,
} from '../vendor/makefun-game.ts';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const errors = [];
function walk(dir, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const rel = relative(base, full).split('\\').join('/');
    const stat = lstatSync(full);
    out.push({ rel, full, stat, directory: stat.isDirectory(), file: stat.isFile(), symlink: stat.isSymbolicLink() });
    if (stat.isDirectory()) out.push(...walk(full, base));
  }
  return out;
}

function imageDimensions(path) {
  const bytes = readFileSync(path);
  if (bytes.length >= 24 && bytes.readUInt32BE(0) === 0x89504e47) {
    return { format: 'png', width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), bytes: bytes.length };
  }
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = bytes[offset + 1];
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      const length = bytes.readUInt16BE(offset + 2);
      const isFrame = (marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf);
      if (isFrame && offset + 9 <= bytes.length) {
        return { format: 'jpeg', height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7), bytes: bytes.length };
      }
      offset += 2 + length;
    }
  }
  return null;
}

const gameEntries = walk('out/game');
const gameFiles = gameEntries.filter((entry) => entry.file);
const gameBytes = gameFiles.reduce((sum, entry) => sum + entry.stat.size, 0);
if (gameEntries.length > caps.game_max_files) errors.push(`game/ has ${gameEntries.length} entries`);
if (gameBytes > caps.game_max_bytes) errors.push(`game/ has ${gameBytes} bytes`);
if (gameEntries.some((entry) => entry.symlink || (!entry.file && !entry.directory))) errors.push('game/ contains a symlink or special file');
for (const entry of gameEntries) if (Buffer.byteLength(entry.rel) > caps.game_path_max_bytes) errors.push(`path too long: ${entry.rel}`);
const indexStat = statSync('out/game/index.html');
if (indexStat.size > 1024 * 1024) errors.push('index.html too large');

const html = readFileSync('out/game/index.html', 'utf8');
const facts = htmlFacts(html);
function resolveRef(ref, from) {
  if (ref.startsWith('data:')) return null;
  if (ref.startsWith('/')) return resolveGamePath(ref, 'index.html');
  if (isRelativeRef(ref)) return resolveGamePath(ref, from);
  return null;
}
const scriptPaths = [];
for (const script of facts.scripts) {
  if (!script.src) continue;
  const resolved = resolveRef(script.src, 'index.html');
  if (!resolved) errors.push(`unresolved script: ${script.src}`);
  else scriptPaths.push(resolved);
}
for (const link of facts.links) {
  if (!link.href || link.href.startsWith('data:')) continue;
  const resolved = resolveRef(link.href, 'index.html');
  if (!resolved) errors.push(`unresolved link: ${link.href}`);
  else scriptPaths.push(resolved);
}
const reached = new Set();
const queue = [...scriptPaths];
while (queue.length > 0) {
  const path = queue.shift();
  if (reached.has(path)) continue;
  reached.add(path);
  if (!path.endsWith('.js') && !path.endsWith('.mjs')) continue;
  const source = readFileSync(join('out/game', path), 'utf8');
  for (const spec of sourceImports(source)) {
    if (spec.startsWith('data:')) continue;
    if (!isRelativeSpecifier(spec) && !isRelativeRef(spec)) {
      errors.push(`bare import in ${path}: ${spec}`);
      continue;
    }
    const resolved = resolveRef(spec, path);
    if (!resolved) errors.push(`unresolved import in ${path}: ${spec}`);
    else queue.push(resolved);
  }
  if (/https?:\/\//.test(source)) errors.push(`network URL in reachable source: ${path}`);
}

const shotEntries = walk('out/screenshots').filter((entry) => entry.file && !entry.rel.split('/').pop().startsWith('.'));
if (shotEntries.length < 3 || shotEntries.length > 4) errors.push(`screenshots count: ${shotEntries.length}`);
for (const shot of shotEntries) {
  if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(shot.rel)) errors.push(`bad screenshot name: ${shot.rel}`);
  if (shot.stat.size > 262144) errors.push(`screenshot too large: ${shot.rel}`);
  const dims = imageDimensions(shot.full);
  if (!dims) errors.push(`not a PNG or JPEG: ${shot.rel}`);
  else {
    const long = Math.max(dims.width, dims.height);
    const short = Math.min(dims.width, dims.height);
    if (long > 1280 || short < 480) errors.push(`bad dimensions ${dims.width}x${dims.height}: ${shot.rel}`);
  }
}

const dossier = buildDossier('out', caps);
const onDisk = readFileSync('out/dossier.json');
if (!Buffer.from(dossier).equals(onDisk)) errors.push('dossier.json does not match buildDossier output');
if (onDisk.length > 1.5 * 1024 * 1024) errors.push(`dossier too large: ${onDisk.length}`);

const vm = await import('node:vm');
const SourceTextModule = vm.SourceTextModule;
if (SourceTextModule) {
  for (const entry of gameFiles.filter((item) => item.rel.endsWith('.js') || item.rel.endsWith('.mjs'))) {
    try {
      new SourceTextModule(readFileSync(entry.full, 'utf8'), { identifier: entry.rel });
    } catch (error) {
      errors.push(`parse failed: ${entry.rel} (${error.message})`);
    }
  }
}

if (errors.length > 0) {
  console.error('ENTRY INVALID');
  for (const error of errors) console.error(' -', error);
  process.exit(1);
}
console.log(JSON.stringify({
  valid: true,
  gameEntries: gameEntries.length,
  gameFiles: gameFiles.length,
  gameBytes,
  reachedModules: reached.size,
  screenshots: shotEntries.map((entry) => entry.rel),
  dossierBytes: onDisk.length,
}, null, 2));
