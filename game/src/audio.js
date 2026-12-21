export function createAudio() {
  let context = null;
  let master = null;
  let enabled = true;
  let ambient = null;

  function ensure() {
    if (!enabled) return null;
    try {
      if (!context) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
          enabled = false;
          return null;
        }
        context = new AudioContextClass();
        master = context.createGain();
        master.gain.value = 0.16;
        master.connect(context.destination);
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
      return context;
    } catch {
      enabled = false;
      return null;
    }
  }

  function tone(frequency, duration, type = 'sine', gain = 0.5, slideTo = null) {
    const audio = ensure();
    if (!audio) return;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, audio.currentTime + duration);
    volume.gain.setValueAtTime(0.0001, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(gain, audio.currentTime + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration);
    oscillator.connect(volume);
    volume.connect(master);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration + 0.03);
  }

  function noise(duration = 0.12, gain = 0.2) {
    const audio = ensure();
    if (!audio) return;
    const length = Math.floor(audio.sampleRate * duration);
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / length);
    const source = audio.createBufferSource();
    const volume = audio.createGain();
    volume.gain.value = gain;
    source.buffer = buffer;
    source.connect(volume);
    volume.connect(master);
    source.start();
  }

  function startAmbient() {
    const audio = ensure();
    if (!audio || ambient) return;
    try {
      ambient = audio.createOscillator();
      const gain = audio.createGain();
      ambient.type = 'sine';
      ambient.frequency.value = 55;
      gain.gain.value = 0.0001;
      gain.gain.exponentialRampToValueAtTime(0.03, audio.currentTime + 2);
      ambient.connect(gain);
      gain.connect(master);
      ambient.start();
    } catch {
      ambient = null;
    }
  }

  return {
    unlock() { ensure(); startAmbient(); },
    click() { tone(420, 0.045, 'square', 0.16); },
    step() { tone(140, 0.08, 'sine', 0.28, 96); },
    pickup() { tone(520, 0.11, 'triangle', 0.38, 760); tone(780, 0.18, 'sine', 0.2, 920); },
    dial() { tone(260, 0.04, 'square', 0.2, 220); },
    key() { tone(600, 0.035, 'square', 0.18, 520); },
    wrong() { tone(190, 0.17, 'sawtooth', 0.28, 110); noise(0.08, 0.09); },
    success() { tone(392, 0.12, 'triangle', 0.3); tone(523, 0.15, 'triangle', 0.3); tone(659, 0.26, 'sine', 0.26); },
    power() { tone(80, 0.5, 'sawtooth', 0.18, 240); tone(480, 0.35, 'sine', 0.16, 720); noise(0.16, 0.12); },
    bell() { tone(146, 1.8, 'sine', 0.46); tone(292, 1.6, 'sine', 0.22); tone(438, 1.4, 'triangle', 0.12); noise(0.22, 0.16); },
    door() { tone(110, 0.8, 'sawtooth', 0.2, 58); noise(0.35, 0.13); },
    win() { [392, 494, 587, 784].forEach((frequency, index) => setTimeout(() => tone(frequency, 0.6, 'sine', 0.26), index * 130)); },
  };
}
