import { pathForPage } from './navigation.mjs';

function cards(items) {
  return `<div class="experience-cards reveal">${items.map(([title, description]) => `<article><h3>${title}</h3><p>${description}</p></article>`).join('')}</div>`;
}

const routineStates = [[72,90,22],[8,20,26],[83,68,22],[24,5,21],[14,0,23],[16,15,27]];
function selection(labels,type) {
  return `<div class="experience-controls">${labels.map((label,index) => `<button type="button" data-${type}="${index}" aria-pressed="${index === 0}">${label}</button>`).join('')}</div>`;
}

export function automationExperience(r) {
  return `<section class="wrap section experience">
    <h2>${r.sceneTitle}</h2><p>${r.simulation}</p>
    <div class="scene-console" data-scenes>
      <div class="scene-stage" data-active="0" aria-hidden="true">
        <img src="/images/lived-home.jpg" width="1200" height="800" loading="lazy" alt="">
        <div class="scene-light"></div><div class="scene-shades"></div><i class="scene-sensor"></i>
      </div>
      <div class="scene-controls">${selection(r.scenes,'routine')}
        <div aria-live="polite" aria-atomic="true">${routineStates.map(([light,blinds,temp],index) =>
          `<dl class="scene-metrics" data-routine-state="${index}" ${index ? 'hidden' : ''}><div><dt>${r.states[0]}</dt><dd>${light}%</dd></div><div><dt>${r.states[1]}</dt><dd>${blinds}%</dd></div><div><dt>${r.states[2]}</dt><dd>${temp} °C</dd></div><div><dt>${r.states[3]}</dt><dd>${r.scenes[index]}</dd></div></dl>`
        ).join('')}</div>
      </div>
    </div>
    ${cards(r.automation)}
    <div class="editorial-photos reveal" aria-hidden="true"><img src="/images/editorial-home.jpg" loading="lazy" alt=""><img src="/images/modern-home.jpg" loading="lazy" alt=""><img src="/images/discreet-technology.jpg" loading="lazy" alt=""></div>
  </section>`;
}

export function seniorExperience(r) {
  const [title,...steps] = r.night;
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
          <g class="night-alert"><rect x="543" y="37" width="47" height="49" rx="8"/><path d="m552 48 15 12 14-12m-29 25h29"/></g>
        </svg>
      </div>
      ${selection(steps,'night-step')}
      <p class="night-status" aria-live="polite">${steps.map((step,index)=>`<span data-night-state="${index}" ${index ? 'hidden' : ''}>${step}</span>`).join('')}</p>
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

export function rfDetails(r) {
  const [title,network,materials,materialsText,...metrics] = r.rf;
  return `<section class="wrap section experience"><h2>${title}</h2><p>${network}</p>
  ${cards([[materials,materialsText],...metrics])}</section>`;
}
