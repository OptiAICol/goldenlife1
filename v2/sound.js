const settingsKey = 'iacademy_sound_settings';
const defaults = { soundEnabled: true, volume: 0.5 };
const floor = 1e-4;

function readSettings() {
  try {
    const settings = JSON.parse(localStorage.getItem(settingsKey));
    return {
      soundEnabled: typeof settings?.soundEnabled === 'boolean' ? settings.soundEnabled : defaults.soundEnabled,
      volume: Number.isFinite(settings?.volume) ? Math.max(0, settings.volume) : defaults.volume,
    };
  } catch {
    return { ...defaults };
  }
}

const settings = readSettings();
const effectiveVolume = () => Math.min(1, settings.volume * 1.35);

function preload(file) {
  try {
    const audio = new Audio(`/assets/sounds/${file}.mp3`);
    audio.preload = 'auto';
    audio.load();
    return audio;
  } catch {
    // Audio is optional for every interaction.
  }
}

const correct = preload('acerto');
const incorrect = preload('negative');
const next = preload('continue');
const reward = preload('medal-earned');

function playFile(audio) {
  if (!settings.soundEnabled || !audio) return;
  try {
    audio.currentTime = 0;
    audio.volume = effectiveVolume();
    audio.play().catch(() => {});
  } catch {
    // Allow the interaction to proceed if media playback fails.
  }
}

let context;

async function playTones(tones) {
  if (!settings.soundEnabled) return;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    context ??= new AudioContext();
    if (context.state === 'suspended') await context.resume();
    if (!settings.soundEnabled) return;

    const t0 = context.currentTime;
    const volume = effectiveVolume();
    for (const { frequency, start, duration, type, gain } of tones) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const time = t0 + start;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, time);
      envelope.gain.setValueAtTime(floor, time);
      envelope.gain.exponentialRampToValueAtTime(Math.max(floor, volume * gain), time + 0.01);
      envelope.gain.exponentialRampToValueAtTime(floor, time + duration);
      oscillator.connect(envelope).connect(context.destination);
      oscillator.start(time);
      oscillator.stop(time + duration + 0.02);
    }
  } catch {
    // Allow the interaction to proceed if Web Audio is unavailable.
  }
}

export const sound = {
  get enabled() { return settings.soundEnabled; },
  setEnabled(enabled) {
    settings.soundEnabled = enabled;
    try {
      localStorage.setItem(settingsKey, JSON.stringify(settings));
    } catch {
      // Keep the setting usable for the current page without storage.
    }
  },
  playCorrect: () => playFile(correct),
  playIncorrect: () => playFile(incorrect),
  playContinue: () => playFile(next),
  playReward: () => playFile(reward),
  playClick: () => playTones([
    { frequency: 620, start: 0, duration: 0.055, type: 'triangle', gain: 0.16 },
    { frequency: 880, start: 0.04, duration: 0.07, type: 'sine', gain: 0.11 },
  ]),
  playOpen: () => playTones([
    { frequency: 440, start: 0, duration: 0.07, type: 'triangle', gain: 0.14 },
    { frequency: 660, start: 0.055, duration: 0.09, type: 'triangle', gain: 0.16 },
    { frequency: 990, start: 0.125, duration: 0.07, type: 'sine', gain: 0.1 },
  ]),
  playBlocked: () => playTones([
    { frequency: 190, start: 0, duration: 0.085, type: 'square', gain: 0.1 },
    { frequency: 140, start: 0.065, duration: 0.12, type: 'triangle', gain: 0.13 },
  ]),
};
