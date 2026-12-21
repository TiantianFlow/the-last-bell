import { VIEW } from './config.js';

export function createInput(canvas) {
  const pointer = { x: -1, y: -1, down: false, inside: false };
  const clicks = [];
  const keys = [];
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / VIEW.width, height / VIEW.height);
    view.x = (width - VIEW.width * view.scale) / 2;
    view.y = (height - VIEW.height * view.scale) / 2;
  }

  function toLogical(clientX, clientY) {
    const ratio = window.devicePixelRatio || 1;
    const pixelX = clientX * ratio;
    const pixelY = clientY * ratio;
    return {
      x: (pixelX - view.x) / view.scale,
      y: (pixelY - view.y) / view.scale,
    };
  }

  function updatePointer(event) {
    const point = toLogical(event.clientX, event.clientY);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = point.x >= 0 && point.x <= VIEW.width && point.y >= 0 && point.y <= VIEW.height;
  }

  canvas.addEventListener('pointermove', updatePointer);
  canvas.addEventListener('pointerenter', (event) => {
    pointer.inside = true;
    updatePointer(event);
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    pointer.x = -1;
    pointer.y = -1;
  });
  canvas.addEventListener('pointerdown', (event) => {
    updatePointer(event);
    pointer.down = true;
    clicks.push({ x: pointer.x, y: pointer.y, button: event.button });
    event.preventDefault();
  });
  window.addEventListener('pointerup', () => { pointer.down = false; });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.push({ key: event.key, code: event.code });
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Enter', 'Backspace', 'Escape'].includes(event.key)) event.preventDefault();
  });

  window.addEventListener('blur', () => {
    pointer.down = false;
  });

  resize();
  window.addEventListener('resize', resize);

  return {
    pointer,
    view,
    resize,
    takeClick() { return clicks.shift() ?? null; },
    takeKey() { return keys.shift() ?? null; },
    clearClicks() { clicks.length = 0; },
    clearKeys() { keys.length = 0; },
  };
}
