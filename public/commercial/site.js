import { mountCardBelt } from './card-belt.js';
import { bindSound } from './sound.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const sound = bindSound(reducedMotion);
for (const belt of document.querySelectorAll('[data-card-belt]')) mountCardBelt(belt,reducedMotion,sound);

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
  });
}

const menus = [...document.querySelectorAll('.masthead details')];
for (const menu of menus) {
  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    for (const other of menus) {
      if (other !== menu && !other.contains(menu) && !menu.contains(other)) other.open = false;
    }
  });
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.stopPropagation();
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
  const project = new URLSearchParams(location.search).get('project');
  const topic = project === '0' ? '1' : project;
  const option = Array.from(form.elements.project.options).find(option => option.dataset.topic === topic);
  if (option) option.selected = true;

  const download = form.querySelector('[data-download]');
  const submit = form.querySelector('button[type=submit]');
  const status = form.querySelector('[role="status"]');
  let draftUrl;
  const consent = form.elements.consent;
  consent.addEventListener('change', () => {
    if (!consent.checked || document.querySelector('script[data-verification]')) return;
    const script = document.createElement('script');
    script.dataset.verification = 'true';
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.onerror = () => { status.textContent = form.dataset.error; script.remove(); };
    document.head.append(script);
  });

  function clearDraft() {
    if (draftUrl) URL.revokeObjectURL(draftUrl);
    draftUrl = undefined;
    download.removeAttribute('href');

    download.hidden = true;

    status.textContent = '';
  }

  for (const choice of document.querySelectorAll('[data-project]')) {
    choice.addEventListener('click', () => {
      form.elements.project.selectedIndex = Number(choice.value);
      clearDraft();
      form.elements.name.focus();
    });
  }

  form.addEventListener('input', event => { if (event.target.type !== 'hidden') clearDraft(); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    clearDraft();
    const fields = new FormData(form);
    const draft = ['name','email','project','message'].map(key =>
      form.elements.namedItem(key).labels[0].firstChild.textContent + ': ' + fields.get(key).trim()
    ).join('\n\n');
    draftUrl = URL.createObjectURL(new Blob([draft], {type: 'text/plain;charset=utf-8'}));
    download.href = draftUrl;
    download.hidden = false;
    submit.disabled = true;
    status.textContent = '…';
    let token;
    for (let attempt = 0; attempt < 60; attempt++) {
      if (!consent.checked || !draftUrl) { submit.disabled = false; return; }
      token = form.elements.namedItem('cf-turnstile-response')?.value;
      if (token) break;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    if (!token) { status.textContent = form.dataset.error; submit.disabled = false; return; }
    try {
      const response = await fetch('/api/contact', {
        method:'POST', signal:AbortSignal.timeout(20000), headers:{'Content-Type':'application/json'}, redirect:'error',
        body:JSON.stringify({name:fields.get('name'),email:fields.get('email'),
          project:form.elements.project.selectedOptions[0].dataset.topic,
          message:fields.get('message'),consent:fields.has('consent'),token})
      });
      status.textContent = response.status === 202 ? form.dataset.ok :
        [409,429].includes(response.status) ? form.dataset.limit : form.dataset.error;
      if (response.status === 202) form.reset();
    } catch { status.textContent = form.dataset.error; }
    finally { submit.disabled = false; window.turnstile?.reset(); }
  });
  submit.disabled = false;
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
