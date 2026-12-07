import { rfArt } from './polish.mjs';
import { pathForPage } from './navigation.mjs';

const automationImages = [
  '/images/lived-home.jpg',
  '/images/property-service.jpg',
  '/images/editorial-home.jpg',
  '/images/discreet-technology.jpg'
];

function cards(items, labels) {
  const articles = items.map(([title, description], index) => `<article>${labels
    ? `<img class="belt-photo" src="${automationImages[index]}" loading="lazy" decoding="async" draggable="false" alt="">`
    : ''}<h3>${title}</h3><p>${description}</p></article>`).join('');
  return labels ? carousel(articles, labels) : `<div class="experience-cards reveal">${articles}</div>`;
}

function carousel(articles, [label,previous,next], className = '') {
  return `<div class="card-belt" data-card-belt role="region" aria-label="${label}">
    <div class="belt-viewport" data-belt-viewport>
      <div class="experience-cards ${className}" data-belt-track>${articles}</div>
    </div>
    <div class="belt-controls" hidden>
      <button type="button" data-belt-step="-1" aria-label="${previous}">‹</button>
      <output aria-live="polite" data-belt-progress></output>
      <button type="button" data-belt-step="1" aria-label="${next}">›</button>
    </div>
    </div>`;
}

const routineStates = [
  [72,90,22,1],
  [8,20,26,.53],
  [83,68,22,1.02],
  [24,5,21,.46],
  [14,0,23,.40],
  [38,15,27,.57]
];

function selection(labels,type) {
  return `<div class="experience-controls">${labels.map((label,index) => `<button type="button" data-${type}="${index}" aria-pressed="${index === 0}">${label}</button>`).join('')}</div>`;
}

function roomOverlay() {
  return `<svg class="room-overlay" viewBox="0 0 1200 800">
    <defs>
      <clipPath id="room-blind-clip"><path d="M0 56 194 147V493L0 557ZM350 189H645V451H350Z"/></clipPath>
      <pattern id="room-slats" width="12" height="14" patternUnits="userSpaceOnUse">
        <path fill="#d1c7b6" d="M0 0H12V14H0Z"/><path stroke="#817564" stroke-width="2" d="M0 13H12"/>
      </pattern>
      <radialGradient id="room-lamp"><stop stop-color="#fff0bb" stop-opacity=".8"/><stop offset="1" stop-color="#ffcb62" stop-opacity="0"/></radialGradient>
      <linearGradient id="room-screen" x2="1" y2="1"><stop stop-color="#133443"/><stop offset=".58" stop-color="#2e7d9f"/><stop offset="1" stop-color="#a9ecf9"/></linearGradient>
    </defs>
    <g clip-path="url(#room-blind-clip)">
      <path class="room-blind room-blind-left" fill="url(#room-slats)" d="M0 52H195V558H0Z"/>
      <path class="room-blind room-blind-center" fill="url(#room-slats)" d="M349 185H646V453H349Z"/>
    </g>
    <g class="room-light">
      <ellipse cx="405" cy="387" rx="195" ry="175" fill="url(#room-lamp)"/>
      <ellipse cx="965" cy="390" rx="174" ry="135" fill="url(#room-lamp)"/>
      <ellipse cx="1170" cy="450" rx="155" ry="163" fill="url(#room-lamp)"/>
    </g>
    <g class="room-cinema">
      <path d="M1007 281 1179 267 1179 358 1007 361Z" fill="#071323" stroke="#aed7e8" stroke-width="2"/>
      <path d="M1014 287 1172 275 1172 351 1014 354Z" fill="url(#room-screen)"/>
      <path d="m1080 298 31 17-31 19Z" fill="#f1fdff"/>
    </g>
    <g class="room-access" transform="translate(738 343)">
      <circle r="26"/>
      <path class="room-lock-closed" d="M-7 0v-5a7 7 0 0 1 14 0v5"/>
      <path class="room-lock-open" d="M-7 0v-5a7 7 0 0 1 12-5"/>
      <rect x="-9" y="-1" width="18" height="15" rx="3"/>
    </g>
    <g class="room-audio" transform="translate(407 495)"><circle r="24"/><path d="M1 5v-15l9-2v14M1 5c-8-4-13 5-6 7 4 1 6-2 6-7m9-3c-8-4-13 5-6 7 4 1 6-2 6-7"/></g>
    <path class="room-pathlight" d="M722 518 807 497 1002 652 867 689Z" fill="url(#room-lamp)"/>
  </svg>`;
}

export function automationExperience(r, copy, polish) {
  return `<section class="wrap section experience">
    <h2>${r.sceneTitle}</h2><p>${r.simulation}</p>
    <div class="scene-console" data-scenes>
      <div class="scene-stage" data-active="0" aria-hidden="true">
        <img src="/images/lived-home.jpg" width="1200" height="800" loading="lazy" alt="">
        ${roomOverlay()}
        <div class="room-temperature"><svg viewBox="0 0 24 24"><path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0Z"/><path d="M12 10v7"/></svg><strong data-room-temperature>22 °C</strong></div>
      </div>
      <div class="scene-controls">${selection(r.scenes,'routine')}
        <div class="scene-readout" aria-live="polite" aria-atomic="true">${routineStates.map(([light,blinds,temp,exposure],index) =>
          `<div data-routine-state="${index}" data-light="${light}" data-blinds="${blinds}" data-temperature="${temp}" data-exposure="${exposure}" ${index ? 'hidden' : ''}>
            <div class="scene-description"><strong>${r.scenes[index]}</strong><p>${copy.changes[index]}</p></div>
            <dl class="scene-metrics">
              <div><dt>${r.states[0]}</dt><dd>${light}%</dd></div><div><dt>${r.states[1]}</dt><dd>${blinds}%</dd></div>
              <div><dt>${r.states[2]}</dt><dd>${temp} °C</dd></div>
              <div><dt>${copy.labels[0]}</dt><dd>${copy.access[index]}</dd></div>
              <div><dt>${copy.labels[1]}</dt><dd>${copy.media[index]}</dd></div>
            </dl>
          </div>`
        ).join('')}</div>
      </div>
    </div>
    ${cards(r.automation,polish.carousel)}
    <div class="editorial-photos reveal" aria-hidden="true"><img src="/images/editorial-home.jpg" loading="lazy" alt=""><img src="/images/modern-home.jpg" loading="lazy" alt=""><img src="/images/discreet-technology.jpg" loading="lazy" alt=""></div>
  </section>`;
}

export function seniorExperience(r, incident) {
  const [title,...steps] = r.night;
  const incidentIndex = steps.length;
  return `<section class="wrap section experience">
    <h2>${title}</h2><p>${r.simulation}</p>
    <div class="night-console" data-night>
      <div class="night-stage" data-active="0" aria-hidden="true">
        <svg viewBox="0 0 680 285" role="presentation">
          <defs><radialGradient id="night-glow"><stop stop-color="#ffe1a0" stop-opacity=".72"/><stop offset="1" stop-color="#ffe1a0" stop-opacity="0"/></radialGradient></defs>
          <path d="M26 26h628v233H26zM218 26v69m0 99v65M454 26v69m0 99v65M26 95h152m80 0h156m80 0h160M26 194h152m80 0h156m80 0h160" class="night-plan"/>
          <path d="M100 63v83h468v75" class="night-route"/>
          <g class="night-lights"><ellipse cx="190" cy="145" rx="89" ry="55"/><ellipse cx="337" cy="145" rx="89" ry="55"/><ellipse cx="493" cy="145" rx="89" ry="55"/></g>
          <g class="night-person"><circle cx="100" cy="65" r="13"/><path d="M100 80v22m-15-12 15-7 15 7m-15 12-11 14m11-14 11 14"/></g>
          <g class="night-incident">
            <ellipse cx="346" cy="149" rx="104" ry="51" class="incident-floor"/>
            <path d="M309 150l29 14 32-4 22 14m-53-10 14 18 28-6m-70-25 19-14 20 5m-40 10-14 12" class="incident-person"/>
            <circle cx="294" cy="146" r="11" class="incident-person"/>
            <path d="M427 61h26v17h-26zM453 65l11-5v19l-11-5M434 80l-39 38m66-37-38 53" class="incident-sensor"/>
            <path d="M365 91h168l25-10" class="incident-signal"/>
          </g>
          <g class="night-alert"><rect x="543" y="37" width="47" height="49" rx="8"/><path d="m552 48 15 12 14-12m-29 25h29"/></g>
        </svg>
      </div>
      ${selection([...steps,incident.trigger],'night-step')}
      <div aria-live="polite" aria-atomic="true">
        <p class="night-status">${steps.map((step,index)=>`<span data-night-state="${index}" ${index ? 'hidden' : ''}>${step}</span>`).join('')}</p>
        <div class="incident-details" data-night-state="${incidentIndex}" hidden>
          <div><h3>${incident.title}</h3><p>${incident.detection}</p></div>
          <div class="incident-message"><strong>${incident.alert}</strong><p>${incident.message}</p></div>
          <p class="incident-note">${incident.disclaimer}</p>
        </div>
      </div>
    </div>
    ${cards(r.aging)}
  </section>`;
}

export function careExperience(lang,r) {
  const [title,...items] = r.care;
  const frequency = items.pop();
  return `<section class="wrap section editorial-pair reveal"><img src="/images/maintenance-detail.jpg" alt="" loading="lazy"><div>
    <h2>${title}</h2><ul class="capability-list">${items.map(item=>`<li>${item}</li>`).join('')}</ul>
    <p>${frequency}</p><div class="actions"><a class="button secondary" href="${pathForPage(lang,'senior')}">${r.senior[1]}</a></div>
    </div></section>`;
}

export function businessExperience(r) {
  const [title,...items] = r.business;
  const links = [[0,1],[1,2],[2,3],[2,4],[2,5],[3,6],[2,7],[7,8]];
  const layout = [[80,184],[235,184],[392,184],[545,56],[545,128],[545,207],[773,56],[545,291],[773,291]];
  const compact = [[49,43],[150,43],[251,43],[49,140],[150,140],[251,140],[49,234],[150,234],[251,234]];
  function connections(nodes, view, className) {
    const paths = links.map(([a,b]) => {
      const [x1,y1]=nodes[a], [x2,y2]=nodes[b];
      return `<path d="M${x1} ${y1}V${(y1+y2)/2}H${x2}V${y2}"/>`;
    }).join('');
    return `<svg class="${className}" viewBox="${view}" aria-hidden="true"><g>${paths}</g><g class="network-flow">${paths}</g></svg>`;
  }
  return `<section class="wrap section experience"><h2>${title}</h2><p>${r.enterprise}</p>
    <figure class="enterprise-network reveal">
      <div class="network-stage">${connections(layout,'0 0 860 350','network-wide')}${connections(compact,'0 0 300 277','network-compact')}
      <ol>${items.slice(0,9).map((name,index)=>`<li class="network-node node-${index}"><i></i>${name}</li>`).join('')}</ol></div>
      <figcaption>${items[9]}</figcaption>
    </figure><ul class="capability-list applications">${items.slice(10).map(item=>`<li>${item}</li>`).join('')}</ul>
    ${technologies(r)}
  </section>`;
}

function technologies(r) {
  const [title,...labels] = r.tech;
  const names = ['Ubiquiti · Hikvision','Home Assistant · Zigbee · Z-Wave · MQTT','UniFi · Control4 · Matter · Thread · Apple Home · Google Home · Amazon Alexa'];
  return `<div class="technology-block"><h2>${title}</h2><div class="experience-cards reveal">${names.map((name,i)=>`<article><h3>${labels[i]}</h3><strong>${name}</strong><p>${labels[i+3]}</p></article>`).join('')}</div></div>`;
}

export function rfDetails(r, polish, lang) {
  const [title,network,materials,materialsText,...metrics] = r.rf;
  return `<section class="wrap section experience"><h2>${title}</h2><p>${network}</p>
  <p class="rf-illustration-note">${polish.illustrative}</p>
  ${carousel([[materials,materialsText],...metrics].map(([concept,explanation],index) =>
    `<article>
      ${rfArt(index,polish.signal,lang)}
      <h3>${concept}</h3>
      <p>${polish.rf[index]}</p>
      <details><summary>${polish.more}</summary><p>${explanation}</p></details>
    </article>`
  ).join(''),polish.carousel,'rf-concept-cards')}</section>`;
}
