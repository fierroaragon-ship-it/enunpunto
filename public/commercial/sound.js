const preferenceKey = 'enunpunto-commercial-sound';
const sequenceLength = 3.8;
const introCues = [
  [.38, 154, 80, .085, .28, 'triangle'],
  [.67, 195.99, 261.63, .055, .44, 'sine'],
  [.98, 261.63, 293.66, .042, .46, 'sine'],
  [1.24, 329.63, 392, .035, .47, 'sine'],
  [1.73, 196, 196, .075, .55, 'sine'],
  [1.77, 293.66, 293.66, .041, .48, 'sine'],
  [1.81, 392, 392, .032, .48, 'sine']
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
  let texture;
  let scheduledIntro;
  let replayTimer;
  let navigating = false;

  try {
    enabled = localStorage.getItem(preferenceKey) === 'on';
  } catch {
    // Sound is still available in memory.
  }
  toggle.setAttribute('aria-pressed', String(enabled));
  replay.hidden = false;

  function available() {
    return enabled && !motion.matches && Boolean(Context);
  }

  async function unlock() {
    if (!available() || navigator.userActivation?.hasBeenActive === false) return false;
    try {
      if (!audio || audio.state === 'closed') {
        audio = new Context();
        output = audio.createGain();
        output.connect(audio.destination);
        texture = audio.createBuffer(1, Math.ceil(audio.sampleRate * .8), audio.sampleRate);
        const samples = texture.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      output.gain.value = 1;
      if (audio.state !== 'running') await audio.resume();
      return available() && audio.state === 'running';
    } catch {
      return false;
    }
  }

  function envelope(at, volume, duration, attack) {
    const gain = audio.createGain();
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
    gain.connect(output);
    return gain;
  }

  function tone(at, from, to, volume, duration, type) {
    const oscillator = audio.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, at);
    oscillator.frequency.exponentialRampToValueAtTime(to, at + duration);
    oscillator.connect(envelope(at, volume, duration, duration * .2));
    oscillator.start(at);
    oscillator.stop(at + duration + .01);
  }

  function noise(at, volume, duration, from, to, attack) {
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    source.buffer = texture;
    filter.type = 'bandpass';
    filter.Q.value = .7;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + duration);
    source.connect(filter).connect(envelope(at, volume, duration, attack));
    source.start(at);
    source.stop(at + duration + .01);
  }

  async function clickSound() {
    if (!await unlock()) return;
    const at = audio.currentTime + .005;
    noise(at, .17, .047, 1650, 690, .004);
    tone(at, 410, 240, .055, .041, 'sine');
  }

  async function playIntro() {
    const clock = mark.getAnimations?.().find(animation => animation.animationName === 'intro-clock');
    if (!clock || clock === scheduledIntro || clock.playState === 'finished' || !await unlock()) return false;
    if (clock === scheduledIntro || clock.playState === 'finished') return false;
    const elapsed = (clock.currentTime ?? 0) / 1000;
    if (elapsed > sequenceLength - .27) return false;
    scheduledIntro = clock;
    const start = audio.currentTime - elapsed;
    for (const [time,...sound] of introCues) {
      if (time > elapsed + .008) tone(start + time,...sound);
    }
    if (elapsed < 2.76) noise(start + 2.76, .18, .73, 410, 1680, .24);
    return true;
  }

  toggle.addEventListener('click', async event => {
    if (!event.isTrusted) return;
    enabled = !enabled;
    toggle.setAttribute('aria-pressed', String(enabled));
    try {
      localStorage.setItem(preferenceKey, enabled ? 'on' : 'off');
    } catch {
      // Preference remains valid for this page.
    }
    if (output) output.gain.value = available() ? 1 : 0;
    if (enabled && !await playIntro()) void clickSound();
  });

  replay.addEventListener('click', event => {
    if (!event.isTrusted || motion.matches || curtain.classList.contains('is-replaying')) return;
    curtain.classList.add('intro-reset');
    void curtain.offsetWidth;
    curtain.classList.remove('intro-reset');
    curtain.classList.add('is-replaying');
    replayTimer = setTimeout(endReplay, sequenceLength * 1000 + 100);
    void playIntro();
  });
  function endReplay() {
    clearTimeout(replayTimer);
    curtain.classList.remove('is-replaying');
  }
  mark.addEventListener('animationend', event => {
    if (event.target === mark && event.animationName === 'intro-clock') endReplay();
  });
  motion.addEventListener('change', () => {
    if (output) output.gain.value = available() ? 1 : 0;
    if (motion.matches) endReplay();
  });

  document.addEventListener('keydown', event => {
    if (event.isTrusted && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey) void playIntro();
  });

  document.addEventListener('click', event => {
    if (!event.isTrusted || !available() || event.defaultPrevented || event.button !== 0) return;
    const control = event.target.closest('button, summary, a[href], select');
    if (control?.matches('.sound, [data-intro-replay], :disabled, [aria-disabled="true"]')) return;
    void playIntro();
    if (!control) return;
    void clickSound();

    if (!control.matches('a[href]') || control.target || control.hasAttribute('download') ||
      event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const url = new URL(control.href);
    if (url.origin !== location.origin || url.pathname === location.pathname && url.search === location.search) return;
    event.preventDefault();
    if (navigating) return;
    navigating = true;
    setTimeout(() => location.assign(url.href), 78);
  });
  addEventListener('pageshow', () => { navigating = false; });
}
