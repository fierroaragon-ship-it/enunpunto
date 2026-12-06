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

async function chime() {
  if (!soundAvailable()) return;
  try {
    audio ??= new AudioContext();
    await audio.resume();
    if (!soundAvailable() || audio.state !== 'running') return;
    const start = audio.currentTime;
    for (const [index, frequency] of [261.63,392].entries()) {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const at = start + index * .025;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, at);
      gain.gain.exponentialRampToValueAtTime(index ? .010 : .017, at + .03);
      gain.gain.exponentialRampToValueAtTime(.0001, at + .18);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(at);
      oscillator.stop(at + .19);
    }
  } catch {
    // Some browsers only allow playback from a direct activation gesture.
  }
}

sound.addEventListener('click', () => {
  enabled = !enabled;
  sound.setAttribute('aria-pressed', String(enabled));
  try {
    localStorage.setItem(preferenceKey, enabled ? 'on' : 'off');
  } catch {
    // Session-only preference.
  }
  void chime();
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
