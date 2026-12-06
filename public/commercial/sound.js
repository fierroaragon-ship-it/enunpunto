import { mouseClickWav } from './mouse-click.js';

const preferenceKey = 'enunpunto-commercial-sound';
// Timing and pitches recovered from the opening in 588ea99, with a softer mix.
const openingCues = [
  [.38,154,80,.045,.28,'triangle'],
  [.67,195.99,261.63,.032,.44,'sine'],
  [.98,261.63,293.66,.027,.46,'sine'],
  [1.24,329.63,392,.023,.47,'sine'],
  [1.73,196,196,.045,.55,'sine'],
  [1.77,293.66,293.66,.028,.48,'sine'],
  [1.81,392,392,.020,.48,'sine'],
  [2.76,165,123,.029,.62,'sine']
];

export function bindSound(motion) {
  const toggle = document.querySelector('.sound');
  const curtain = document.querySelector('.curtain');
  const mark = curtain.querySelector('.intro-mark');
  const replay = document.querySelector('[data-intro-replay]');
  const Context = window.AudioContext || window.webkitAudioContext;
  let enabled = false;
  let audio;
  let output;
  let recording;
  let scheduledIntro;
  const introTracks = new Set();
  let replayTimer;
  let navigating = false;

  try {
    enabled = localStorage.getItem(preferenceKey) === 'on';
  } catch {
    // The preference still works in memory.
  }
  toggle.setAttribute('aria-pressed', String(enabled));
  replay.hidden = false;

  function available() {
    return enabled && !motion.matches && Boolean(Context);
  }

  function initialize() {
    if (audio && audio.state !== 'closed') return;
    audio = new Context();
    output = audio.createGain();
    output.gain.value = .65;
    output.connect(audio.destination);
    const bytes = Uint8Array.from(atob(mouseClickWav), char => char.charCodeAt(0));
    recording = audio.decodeAudioData(bytes.buffer).catch(() => null);
  }

  async function unlock() {
    if (!available() || navigator.userActivation?.hasBeenActive === false) return null;
    try {
      initialize();
      const [, buffer] = await Promise.all([
        audio.state === 'running' ? undefined : audio.resume(),
        recording
      ]);
      return available() && audio.state === 'running' ? buffer : null;
    } catch {
      return null;
    }
  }

  function play(buffer, when) {
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    source.onended = () => source.disconnect();
    source.start(when);
    return source;
  }

  async function interactionClick() {
    const buffer = await unlock();
    if (buffer) play(buffer, audio.currentTime);
  }

  function softTone(when, from, to, volume, duration, type) {
    const oscillator = audio.createOscillator();
    const level = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from,when);
    oscillator.frequency.exponentialRampToValueAtTime(to,when + duration);
    level.gain.setValueAtTime(.0001,when);
    level.gain.exponentialRampToValueAtTime(volume,when + duration * .22);
    level.gain.exponentialRampToValueAtTime(.0001,when + duration);
    oscillator.connect(level).connect(output);
    oscillator.onended = () => {
      introTracks.delete(oscillator);
      oscillator.disconnect();
      level.disconnect();
    };
    oscillator.start(when);
    oscillator.stop(when + duration);
    return oscillator;
  }

  async function openingSound(autoplay = false) {
    const clock = mark.getAnimations?.().find(animation => animation.animationName === 'intro-clock');
    if (!clock || clock === scheduledIntro || (clock.currentTime ?? 0) >= 2750) return false;
    if (autoplay ? audio?.state !== 'running' : !await unlock()) return false;
    if (clock === scheduledIntro || clock.playState === 'idle' || !available()) return false;
    const elapsed = (clock.currentTime ?? 0) / 1000;
    const cues = openingCues.filter(([time]) => time > elapsed + .01);
    if (!cues.length) return false;
    scheduledIntro = clock;
    const zero = audio.currentTime - elapsed;
    for (const [time,...cue] of cues) introTracks.add(softTone(zero + time, ...cue));
    return true;
  }

  function updateMute() {
    if (output) output.gain.value = available() ? .65 : 0;
    if (!available()) {
      for (const oscillator of introTracks) oscillator.stop();
      introTracks.clear();
    }
  }

  function selection() {
    if (available() && audio?.state === 'running') {
      softTone(audio.currentTime + .004, 485, 420, .039, .071, 'sine');
    }
  }

  toggle.addEventListener('click', async event => {
    if (!event.isTrusted) return;
    enabled = !enabled;
    toggle.setAttribute('aria-pressed', String(enabled));
    try {
      localStorage.setItem(preferenceKey, enabled ? 'on' : 'off');
    } catch {
      // The preference remains available for this page.
    }
    updateMute();
    if (enabled && !await openingSound()) void interactionClick();
  });

  replay.addEventListener('click', event => {
    if (!event.isTrusted || motion.matches || curtain.classList.contains('is-replaying')) return;
    curtain.classList.add('intro-reset');
    void curtain.offsetWidth;
    curtain.classList.remove('intro-reset');
    curtain.classList.add('is-replaying');
    replayTimer = setTimeout(endReplay, 3900);
    void openingSound();
  });
  function endReplay() {
    clearTimeout(replayTimer);
    curtain.classList.remove('is-replaying');
  }
  mark.addEventListener('animationend', event => {
    if (event.target === mark && event.animationName === 'intro-clock') endReplay();
  });
  motion.addEventListener('change', () => {
    updateMute();
    if (motion.matches) endReplay();
  });

  if (available() && document.documentElement.dataset.page === 'home') {
    try {
      // A suspended context stays silent until the browser accepts a user gesture.
      initialize();
      if (audio.state === 'running') void openingSound(true);
    } catch {
      // Replay can still be attempted from its explicit control.
    }
  }

  const interactive = 'button, summary, a[href], select';
  document.addEventListener('keydown', event => {
    if (event.isTrusted && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey &&
      !event.target.closest?.(interactive)) void openingSound();
  });

  document.addEventListener('click', event => {
    if (!event.isTrusted || !available() || event.defaultPrevented || event.button !== 0) return;
    const control = event.target.closest?.(interactive);
    if (!control) {
      void openingSound();
      return;
    }
    if (control.matches('.sound, [data-intro-replay], [data-belt-step], :disabled, [aria-disabled="true"]') || navigating) return;
    void interactionClick();

    if (!control.matches('a[href]') || control.target || control.hasAttribute('download') ||
      event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const url = new URL(control.href);
    if (url.origin !== location.origin || url.pathname === location.pathname && url.search === location.search) return;
    event.preventDefault();
    navigating = true;
    setTimeout(() => location.assign(url.href), 78);
  });
  addEventListener('pageshow', () => { navigating = false; });

  return { prime: () => { void unlock(); }, selection };
}
