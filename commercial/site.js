const sound = document.querySelector('.sound');
const soundKey = 'enunpunto-commercial-sound';
let enabled = false;
let audio;
try {
  enabled = localStorage.getItem(soundKey) === 'on';
} catch {
  // Preferences can still be changed for the current page.
}
sound.setAttribute('aria-pressed', String(enabled));

async function chime() {
  if (!enabled || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    await audio.resume();
    if (!enabled || audio.state !== 'running') return;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    const start = audio.currentTime;
    oscillator.frequency.setValueAtTime(440, start);
    oscillator.frequency.exponentialRampToValueAtTime(587, start + .17);
    volume.gain.setValueAtTime(.001, start);
    volume.gain.exponentialRampToValueAtTime(.045, start + .04);
    volume.gain.exponentialRampToValueAtTime(.001, start + .23);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + .24);
  } catch {
    // Audio is optional when the browser cannot start playback.
  }
}

sound.addEventListener('click', () => {
  enabled = !enabled;
  sound.setAttribute('aria-pressed', String(enabled));
  try {
    localStorage.setItem(soundKey, enabled ? 'on' : 'off');
  } catch {
    // Session-only preference.
  }
  void chime();
});

const views = [...document.querySelectorAll('[data-view]')];
for (const button of views) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    for (const view of views) {
      const selected = view === button;
      view.setAttribute('aria-pressed', String(selected));
      document.querySelector(`[data-note="${view.dataset.view}"]`).hidden = !selected;
      document.querySelector(`[data-map="${view.dataset.view}"]`).hidden = !selected;
    }
    void chime();
  });
}

for (const menu of document.querySelectorAll('.tools details')) {
  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    for (const other of document.querySelectorAll('.tools details[open]')) {
      if (other !== menu) other.open = false;
    }
  });
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) menu.open = false;
  });
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
}

const form = document.querySelector('form');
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
form.addEventListener('input', clearDraft);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearDraft();
  const draft = [...new FormData(form)].map(([key, value]) => {
    const label = form.elements.namedItem(key).labels[0].firstChild.textContent;
    return `${label}: ${value.trim()}`;
  }).join('\n\n');
  draftUrl = URL.createObjectURL(new Blob([draft], { type: 'text/plain;charset=utf-8' }));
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
