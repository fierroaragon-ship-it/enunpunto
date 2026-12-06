const sound = document.querySelector('.sound');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const preferenceKey = 'enunpunto-commercial-sound';
let enabled = false;
let audio;
try {
  enabled = localStorage.getItem(preferenceKey) === 'on';
} catch {
  // The control remains available in memory.
}
sound.setAttribute('aria-pressed', String(enabled));

function soundAvailable() {
  return enabled && !reducedMotion.matches && Boolean(window.AudioContext);
}

let output;
let introScheduled = false;

async function unlockAudio() {
  if (!soundAvailable() || navigator.userActivation?.hasBeenActive === false) return false;
  try {
    if (!audio) {
      audio = new AudioContext();
      output = audio.createGain();
      output.connect(audio.destination);
    }
    if (audio.state !== 'running') await audio.resume();
    output.gain.value = soundAvailable() ? 1 : 0;
    return soundAvailable() && audio.state === 'running';
  } catch {
    return false;
  }
}

function tone(at, from, to, volume, length, type = 'sine') {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from,at);
  oscillator.frequency.exponentialRampToValueAtTime(to,at+length);
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(volume,at+length*.22);
  gain.gain.exponentialRampToValueAtTime(.0001,at+length);
  oscillator.connect(gain).connect(output);
  oscillator.start(at);
  oscillator.stop(at+length+.02);
}

async function chime() {
  if (!await unlockAudio()) return;
  const at = audio.currentTime;
  tone(at,261.63,261.63,.012,.16);
  tone(at+.025,392,392,.008,.18);
}

async function playRemainingIntro() {
  if (introScheduled || !soundAvailable()) return false;
  const intro = document.querySelector('.symbol .glint')?.getAnimations()[0];
  if (!intro || intro.currentTime === null || intro.currentTime > 2050) return false;
  if (!await unlockAudio() || introScheduled) return false;
  const elapsed = intro.currentTime / 1000;
  const origin = audio.currentTime - elapsed;
  const cues = [
    [.20,145,75,.016,.27,'triangle'],
    [.55,220,196,.025,.22],
    [.78,293.66,329.63,.014,.34],
    [.86,392,440,.011,.34],
    [1.03,493.88,523.25,.008,.40],
    [2.04,261.63,261.63,.020,.39],
    [2.075,392,392,.013,.43],
    [2.10,523.25,523.25,.009,.36]
  ];
  const remaining = cues.filter(([at]) => at >= elapsed + .012);
  if (!remaining.length) return false;
  introScheduled = true;
  for (const [at,...params] of remaining) tone(origin+at,...params);
  return true;
}

if (document.documentElement.dataset.page === 'home') {
  for (const type of ['click','keydown']) {
    document.addEventListener(type,event => {
      if (event.isTrusted && !event.target.closest('.sound')) void playRemainingIntro();
    },true);
  }
}

reducedMotion.addEventListener('change',() => {
  if (output) output.gain.value = soundAvailable() ? 1 : 0;
});

sound.addEventListener('click', async () => {
  enabled = !enabled;
  sound.setAttribute('aria-pressed', String(enabled));
  try {
    localStorage.setItem(preferenceKey, enabled ? 'on' : 'off');
  } catch {
    // Session-only preference.
  }
  if (output) output.gain.value = soundAvailable() ? 1 : 0;
  if (enabled && !await playRemainingIntro()) void chime();
});

let navigating = false;
document.addEventListener('click', (event) => {
  if (!soundAvailable() || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.target || link.hasAttribute('download')) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return;
  event.preventDefault();
  if (navigating) return;
  navigating = true;
  void chime();
  setTimeout(() => location.assign(url.href), 135);
});
addEventListener('pageshow', () => { navigating = false; });

const controls = [...document.querySelectorAll('[data-view],[data-scenario]')];
const notes = document.querySelectorAll('[data-note]');
const maps = document.querySelectorAll('[data-map]');
const captions = document.querySelectorAll('[data-rf-caption]');
const selection = { view: '0', scenario: '1' };
for (const button of controls) {
  button.addEventListener('click', () => {
    const dimension = button.hasAttribute('data-view') ? 'view' : 'scenario';
    const value = button.dataset[dimension];
    if (selection[dimension] === value) return;
    selection[dimension] = value;
    for (const option of controls) {
      if (option.hasAttribute(`data-${dimension}`)) {
        option.setAttribute('aria-pressed', String(option.dataset[dimension] === value));
      }
    }
    for (const note of notes) note.hidden = note.dataset.note !== selection.view;
    for (const map of maps) map.hidden = map.dataset.map !== `${selection.view}-${selection.scenario}`;
    for (const caption of captions) caption.hidden = caption.dataset.rfCaption !== selection.scenario;
    void chime();
  });
}

const menus = [...document.querySelectorAll('.tools details')];
for (const menu of menus) {
  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    for (const other of menus) if (other !== menu) other.open = false;
  });
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const {isIntersecting, target} of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('is-pending');
      observer.unobserve(target);
    }
  });
  for (const element of document.querySelectorAll('.reveal')) {
    if (element.getBoundingClientRect().top < innerHeight) continue;
    element.classList.add('is-pending');
    observer.observe(element);
  }
}

const form = document.querySelector('#inquiry');
if (form) {
  const download = form.querySelector('[data-download]');
  const email = form.querySelector('[data-email]');
  const status = form.querySelector('[role="status"]');
  let draftUrl;

  function clearDraft() {
    if (draftUrl) URL.revokeObjectURL(draftUrl);
    draftUrl = undefined;
    download.removeAttribute('href');
    email.removeAttribute('href');
    download.hidden = true;
    email.hidden = true;
    status.textContent = '';
  }

  for (const choice of document.querySelectorAll('[data-project]')) {
    choice.addEventListener('click', () => {
      form.elements.project.selectedIndex = Number(choice.value);
      clearDraft();
      form.elements.name.focus();
      void chime();
    });
  }

  form.addEventListener('input', clearDraft);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearDraft();
    const draft = [...new FormData(form)].map(([key, value]) => {
      const label = form.elements.namedItem(key).labels[0].firstChild.textContent;
      return `${label}: ${value.trim()}`;
    }).join('\n\n');
    draftUrl = URL.createObjectURL(new Blob([draft], {type: 'text/plain;charset=utf-8'}));
    download.href = draftUrl;
    download.hidden = false;
    const recipient = form.dataset.recipient;
    if (recipient) {
      email.href = `mailto:${recipient}?subject=ENUNPUNTO&body=${encodeURIComponent(draft)}`;
      email.hidden = false;
    }
    status.textContent = recipient ? form.dataset.mailReady : form.dataset.ready;
    void chime();
  });
  form.querySelector('button[type=submit]').disabled = false;
}

function bindExperience(wrapper, buttonAttribute, stateAttribute, stageClass) {
  if (!wrapper) return;
  const buttons = wrapper.querySelectorAll(`[data-${buttonAttribute}]`);
  const states = wrapper.querySelectorAll(`[data-${stateAttribute}]`);
  const stage = wrapper.querySelector(stageClass);
  let timers = [];
  function show(active) {
    stage.dataset.active = active;
    for (const button of buttons) button.setAttribute('aria-pressed',String(button.getAttribute(`data-${buttonAttribute}`) === active));
    for (const state of states) {
      state.hidden = state.getAttribute(`data-${stateAttribute}`) !== active;
      if (state.hidden || buttonAttribute !== 'routine') continue;
      const {light,blinds,temperature,exposure} = state.dataset;
      stage.style.setProperty('--room-light', Number(light) / 100);
      stage.style.setProperty('--room-blinds', 1 - Number(blinds) / 100);
      stage.style.setProperty('--room-exposure', exposure);
      stage.querySelector('[data-room-temperature]').textContent = `${temperature} °C`;
    }
  }
  for (const button of buttons) {
    button.addEventListener('click',() => {
      for (const timer of timers) clearTimeout(timer);
      timers = [];
      const active = button.getAttribute(`data-${buttonAttribute}`);
      if (active === stage.dataset.active) return;
      show(active);
      void chime();
      if (buttonAttribute === 'night-step' && active === '1' && !reducedMotion.matches) {
        timers = [setTimeout(() => show('2'),720),setTimeout(() => show('3'),1720)];
      }
    });
  }
}

bindExperience(document.querySelector('[data-scenes]'),'routine','routine-state','.scene-stage');
bindExperience(document.querySelector('[data-night]'),'night-step','night-state','.night-stage');

const steps = [...document.querySelectorAll('[data-process] li')];
if (steps.length) {
  const pending = new Set(steps);
  let queueUntil = 0;
  function activateVisibleSteps() {
    for (const target of pending) {
      const {top,bottom,height} = target.getBoundingClientRect();
      const visibleHeight = Math.min(innerHeight,bottom) - Math.max(0,top);
      if (!height || visibleHeight < height * .32) continue;
      pending.delete(target);
      const now = performance.now();
      queueUntil = Math.max(queueUntil,now);
      const wait = reducedMotion.matches ? 0 : queueUntil-now;
      queueUntil += 170;
      setTimeout(() => {
        target.dataset.stepActive = '';
        if (soundAvailable() && audio?.state === 'running' && document.visibilityState === 'visible') {
          const frequency = [220,246.94,261.63,293.66,329.63][steps.indexOf(target)];
          tone(audio.currentTime,frequency,frequency,.007,.15);
        }
      },wait);
    }
    if (!pending.size) {
      removeEventListener('scroll',activateVisibleSteps);
      removeEventListener('resize',activateVisibleSteps);
    }
  }
  addEventListener('scroll',activateVisibleSteps,{passive:true});
  addEventListener('resize',activateVisibleSteps,{passive:true});
  activateVisibleSteps();
}

const globe = document.querySelector('[data-globe]');
if (globe) import('./globe.js').then(({ mountGlobe }) => mountGlobe(globe,reducedMotion)).catch(() => {
  // The static globe remains available if the interactive module cannot load.
});
