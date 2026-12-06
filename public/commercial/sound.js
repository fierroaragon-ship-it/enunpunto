import { mouseClickWav } from './mouse-click.js';

const preferenceKey = 'enunpunto-commercial-sound';
const eyeComplete = 3.8 * .47;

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
  let introClick;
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

  async function unlock() {
    if (!available() || navigator.userActivation?.hasBeenActive === false) return null;
    try {
      if (!audio || audio.state === 'closed') {
        audio = new Context();
        output = audio.createGain();
        output.gain.value = .65;
        output.connect(audio.destination);
        const bytes = Uint8Array.from(atob(mouseClickWav), char => char.charCodeAt(0));
        recording = audio.decodeAudioData(bytes.buffer);
      }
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
    source.onended = () => {
      source.disconnect();
      if (introClick === source) introClick = undefined;
    };
    source.start(when);
    return source;
  }

  async function interactionClick() {
    const buffer = await unlock();
    if (buffer) play(buffer, audio.currentTime);
  }

  async function openingClick() {
    const clock = mark.getAnimations?.().find(animation => animation.animationName === 'intro-clock');
    if (!clock || clock === scheduledIntro || (clock.currentTime ?? 0) >= eyeComplete * 1000) return false;
    const buffer = await unlock();
    if (!buffer || clock === scheduledIntro || clock.playState === 'idle') return false;
    const remaining = eyeComplete - (clock.currentTime ?? 0) / 1000;
    if (remaining <= 0) return false;
    scheduledIntro = clock;
    introClick = play(buffer, audio.currentTime + remaining);
    return true;
  }

  function updateMute() {
    if (output) output.gain.value = available() ? .65 : 0;
    if (!available() && introClick) {
      introClick.stop();
      introClick = undefined;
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
    if (enabled && !await openingClick()) void interactionClick();
  });

  replay.addEventListener('click', event => {
    if (!event.isTrusted || motion.matches || curtain.classList.contains('is-replaying')) return;
    curtain.classList.add('intro-reset');
    void curtain.offsetWidth;
    curtain.classList.remove('intro-reset');
    curtain.classList.add('is-replaying');
    replayTimer = setTimeout(endReplay, 3900);
    void openingClick();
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

  const interactive = 'button, summary, a[href], select';
  document.addEventListener('keydown', event => {
    if (event.isTrusted && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey &&
      !event.target.closest?.(interactive)) void openingClick();
  });

  document.addEventListener('click', event => {
    if (!event.isTrusted || !available() || event.defaultPrevented || event.button !== 0) return;
    const control = event.target.closest?.(interactive);
    if (!control) {
      void openingClick();
      return;
    }
    if (control.matches('.sound, [data-intro-replay], :disabled, [aria-disabled="true"]') || navigating) return;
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
}
