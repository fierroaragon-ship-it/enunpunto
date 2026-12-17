import { mouseClickWav } from './mouse-click.js';

const preferenceKey = 'enunpunto-commercial-sound';
const interactionWindow = 78;
// Restored opening score, aligned to the approved 3.8-second CSS timeline.
const openingCues = [
  [.344,154,80,.027,.26,'triangle'],
  [.50,154,80,.045,.28,'triangle'],
  [.646,195.99,261.63,.032,.44,'sine'],
  [.95,261.63,293.66,.027,.46,'sine'],
  [1.178,329.63,392,.023,.47,'sine'],
  [1.786,196,196,.045,.55,'sine'],
  [1.82,293.66,293.66,.028,.48,'sine'],
  [1.86,392,392,.020,.48,'sine'],
  [2.774,165,123,.029,.68,'sine']
];

export function bindSound(motion) {
  const toggle = document.querySelector('.sound');
  const curtain = document.querySelector('.curtain');
  const mark = curtain.querySelector('.intro-mark');
  const replay = document.querySelector('[data-intro-replay]');
  const Context = window.AudioContext || window.webkitAudioContext;
  const home = document.documentElement.dataset.page === 'home';
  let enabled = false;
  let audio;
  let output;
  let openingOutput;
  let recording;
  let decoding;
  let scheduledIntro;
  let gestureResume;
  let detent;
  let playingDetent;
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
    return enabled && Boolean(Context);
  }

  function initialize() {
    if (audio && audio.state !== 'closed') return;
    audio = new Context();
    detent = createDetent();
    recording = undefined;
    output = audio.createGain();
    output.gain.value = .65;
    output.connect(audio.destination);
    openingOutput = audio.createGain();
    openingOutput.gain.value = .65;
    openingOutput.connect(audio.destination);
    const bytes = Uint8Array.from(atob(mouseClickWav), char => char.charCodeAt(0));
    decoding = audio.decodeAudioData(bytes.buffer).then(buffer => {
      recording = buffer;
      return buffer;
    },() => null);
  }

  async function unlock() {
    if (!available()) return false;
    try {
      initialize();
      if (audio.state !== 'running') await audio.resume();
      return available() && audio.state === 'running';
    } catch {
      return false;
    }
  }

  function tryInitialOpening() {
    if (home && !curtain.classList.contains('is-replaying')) openingSound();
  }

  function prime() {
    // Ask again inside the gesture even when the autoplay request is still pending.
    gestureResume = unlock();
    void gestureResume.then(allowed => {
      if (allowed) tryInitialOpening();
    });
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
    if (!available()) return;
    const clicked = performance.now();
    if (audio?.state !== 'running' && !await (gestureResume ?? unlock())) return;
    const buffer = recording ?? await decoding;
    if (buffer && performance.now() - clicked <= interactionWindow && available() && audio.state === 'running') {
      play(buffer, audio.currentTime);
    }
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
    oscillator.connect(level).connect(openingOutput);
    oscillator.onended = () => {
      introTracks.delete(oscillator);
      oscillator.disconnect();
      level.disconnect();
    };
    oscillator.start(when);
    oscillator.stop(when + duration);
    return oscillator;
  }

  function cancelOpening() {
    for (const oscillator of introTracks) oscillator.stop();
    introTracks.clear();
  }

  function openingSound(replayStart) {
    const replay = replayStart !== undefined;
    if (!available() || audio?.state !== 'running' || document.hidden) return false;
    const clock = mark.getAnimations?.().find(animation => animation.animationName === 'intro-clock');
    if (!replay && (!clock || clock === scheduledIntro || clock.playState === 'finished')) return false;
    const elapsed = (clock?.currentTime ?? (replay ? performance.now()-replayStart : 0)) / 1000;
    if (replay && elapsed > openingCues[0][0]) return false;
    const cues = replay ? openingCues : openingCues.filter(([time]) => time >= elapsed - .04);
    if (!cues.length) return false;
    scheduledIntro = clock;
    cancelOpening();
    const now = audio.currentTime;
    for (const [time,...cue] of cues) {
      introTracks.add(softTone(now + Math.max(0,time-elapsed),...cue));
    }
    return true;
  }

  function stopDetent() {
    if (playingDetent) {
      playingDetent.stop();
      playingDetent = undefined;
    }
  }

  function updateMute() {
    if (output) output.gain.value = available() ? .65 : 0;
    if (!available()) {
      cancelOpening();
      stopDetent();
    }
  }

  function createDetent() {
    // Exact detent waveform and direct output from Katri's beltSound.js.
    const buffer = audio.createBuffer(1,Math.floor(audio.sampleRate*.038),audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i=0;i<data.length;i++) {
      const time = i/audio.sampleRate;
      const envelope = Math.min(1,time/.0015) * Math.exp(-time*148) * (1-i/data.length);
      data[i] = .16 * envelope * (Math.sin(2*Math.PI*(930*time-2600*time*time)) +
        .32*Math.sin(2*Math.PI*1580*time));
    }
    return buffer;
  }

  async function selection() {
    if (!available()) return;
    if (audio?.state !== 'running') {
      const selected = performance.now();
      if (!await gestureResume || performance.now() - selected > interactionWindow || !available() || audio?.state !== 'running') return;
    }
    stopDetent();
    const source = audio.createBufferSource();
    source.buffer = detent;
    source.connect(audio.destination);
    playingDetent = source;
    source.onended = () => {
      source.disconnect();
      if (playingDetent === source) playingDetent = undefined;
    };
    source.start();
  }

  toggle.addEventListener('click', event => {
    if (!event.isTrusted) return;
    enabled = !enabled;
    toggle.setAttribute('aria-pressed', String(enabled));
    try {
      localStorage.setItem(preferenceKey, enabled ? 'on' : 'off');
    } catch {
      // The preference remains available for this page.
    }
    updateMute();
    if (enabled) {
      gestureResume = unlock();
      void gestureResume.then(ready => { if (ready) void interactionClick(); });
    }
  });

  replay.addEventListener('click', event => {
    if (!event.isTrusted || motion.matches || curtain.classList.contains('is-replaying')) return;
    // Resume only on the trusted click. The first cue leaves time for Safari to resume.
    const authorization = unlock();
    curtain.classList.add('intro-reset');
    void curtain.offsetWidth;
    curtain.classList.remove('intro-reset');
    const started = performance.now();
    curtain.classList.add('is-replaying');
    const timer = setTimeout(endReplay,3900);
    replayTimer = timer;
    void authorization.then(allowed => {
      if (allowed && replayTimer === timer && curtain.classList.contains('is-replaying')) openingSound(started);
    });
  });
  function endReplay() {
    clearTimeout(replayTimer);
    curtain.classList.remove('is-replaying');
    cancelOpening();
  }
  mark.addEventListener('animationend', event => {
    if (event.target === mark && event.animationName === 'intro-clock') endReplay();
  });
  motion.addEventListener('change', () => {
    updateMute();
    if (motion.matches) endReplay();
  });

  mark.addEventListener('animationstart', event => {
    if (event.target === mark && event.animationName === 'intro-clock') tryInitialOpening();
  });
  if (available()) {
    void unlock().then(allowed => {
      if (allowed) tryInitialOpening();
    });
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelOpening(); });

  function primeFromGesture(event) {
    if (!event.isTrusted || (event.type === 'pointerdown' && event.pointerType !== 'mouse')) return;
    if (event.target.closest?.('[data-intro-replay], .sound')) return;
    if (audio?.state !== 'running') prime();
  }

  for (const type of ['pointerdown','pointerup','touchend','keydown','click']) {
    document.addEventListener(type,primeFromGesture,{capture:true,passive:true});
  }

  const interactive = 'button, summary, a[href], select';
  document.addEventListener('click', event => {
    if (!event.isTrusted || !available() || event.defaultPrevented || event.button !== 0) return;
    const control = event.target.closest?.(interactive);
    if (!control) return;
    if (control.matches('.sound, [data-intro-replay], [data-belt-step], :disabled, [aria-disabled="true"]') || navigating) return;
    void interactionClick();

    if (!control.matches('a[href]') || control.target || control.hasAttribute('download') ||
      event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const url = new URL(control.href);
    if (url.origin !== location.origin || url.pathname === location.pathname && url.search === location.search) return;
    event.preventDefault();
    navigating = true;
    setTimeout(() => location.assign(url.href), interactionWindow);
  });
  addEventListener('pageshow', () => { navigating = false; });

  return { prime, selection };
}
