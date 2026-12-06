import { copy } from './content.mjs';

export const routes = { es: '/', en: '/en', de: '/de', ru: '/ru' };
const anchors = ['services', 'engineering', 'automation', 'residential', 'business', 'ecosystem', 'contact'];
const languages = { es: 'Español', en: 'English', de: 'Deutsch', ru: 'Русский' };

const symbol = `<svg viewBox="0 0 400 400" aria-hidden="true" class="symbol">
  <defs><linearGradient id="iris" x2="1" y2="1"><stop stop-color="#a0f4ff"/><stop offset="1" stop-color="#178ee4"/></linearGradient></defs>
  <circle class="pupil" cx="200" cy="200" r="35" fill="#071b3b"/>
  <path class="iris" d="M200 125a75 75 0 1 1 0 150 75 75 0 0 1 0-150m0 36a39 39 0 1 0 0 78 39 39 0 0 0 0-78" fill="url(#iris)" fill-rule="evenodd"/>
  <path class="blade upper" d="M99 178C118 96 217 62 289 108c35 22 56 56 62 93h-48c-3-36-23-65-54-82-49-27-120-9-150 59Z" fill="#101e3b"/>
  <path class="blade lower" d="M301 222c-19 82-118 116-190 70-35-22-56-56-62-93h48c3 36 23 65 54 82 49 27 120 9 150-59Z" fill="#15549e"/>
  <circle class="glint" cx="173" cy="179" r="15" fill="#fff"/>
</svg>`;

function map(technical = false) {
  const id = technical ? 'tech' : 'simple';
  return `<svg class="map" viewBox="0 0 550 304" aria-hidden="true">
    <defs>
      <clipPath id="plan-${id}"><path d="M25 25H525V228H413V278H25Z"/></clipPath>
      <radialGradient id="coverage-${id}"><stop stop-color="#c2f8ff"/><stop offset=".2" stop-color="#55ecce"/><stop offset=".45" stop-color="#138cc7"/><stop offset=".72" stop-color="#453ac0" stop-opacity=".55"/><stop offset="1" stop-color="#453ac0" stop-opacity="0"/></radialGradient>
      <pattern id="grid-${id}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#a1dafa" stroke-opacity=".24"/></pattern>
    </defs>
    <g clip-path="url(#plan-${id})">
      <rect width="550" height="304" fill="#121c49"/>
      <ellipse cx="130" cy="104" rx="176" ry="148" fill="url(#coverage-${id})"/>
      <ellipse cx="342" cy="178" rx="173" ry="141" fill="url(#coverage-${id})"/>
      <ellipse cx="459" cy="66" rx="103" ry="94" fill="url(#coverage-${id})"/>
      <rect width="550" height="304" fill="url(#grid-${id})"/>
    </g>
    <path d="M25 25H525V228H413V278H25ZM199 25V128M25 160H156M199 170V278M199 146H302M328 25V103M414 113H525M414 158V228M258 220H370" fill="none" stroke="#c1e4ff" stroke-width="2" opacity=".76"/>
    ${[[130,104],[342,178],[459,66]].map(([x,y],index) => `<g transform="translate(${x} ${y})"><circle r="15" fill="#101f45" stroke="#d2f9ff"/><circle r="4" fill="#bafcff"/><text x="22" y="5" fill="#effaff" font-size="14">${technical ? ['−48 dBm','−53 dBm','−59 dBm'][index] : 'AP ' + (index+1)}</text></g>`).join('')}
    ${technical ? '<path d="M130 104Q210 200 342 178T459 66" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 6" opacity=".84"/>' : ''}
  </svg>`;
}

function globe() {
  return `<svg class="globe" viewBox="0 0 460 430" aria-hidden="true"><defs>
  <radialGradient id="earth"><stop stop-color="#164b7f"/><stop offset="1" stop-color="#091934"/></radialGradient>
  <clipPath id="sphere"><circle cx="230" cy="215" r="160"/></clipPath>
  <pattern id="land" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#94ebff"/></pattern>
  </defs><circle cx="230" cy="215" r="181" fill="none" stroke="#639cc6" stroke-opacity=".26"/><circle cx="230" cy="215" r="160" fill="url(#earth)" stroke="#79d8ff"/>
  <g clip-path="url(#sphere)" fill="none" stroke="#82c6f0" opacity=".55">
    <ellipse cx="230" cy="215" rx="107" ry="160"/><ellipse cx="230" cy="215" rx="53" ry="160"/><path d="M70 215h320M230 55v320M90 137q140 65 280 0M90 293q140-65 280 0M130 85q100 48 200 0M130 345q100-48 200 0"/>
  </g><g clip-path="url(#sphere)" fill="url(#land)">
    <path d="m85 133 25-20 33-7 18 7 22-8 32 14-12 20-24 5-11 21-20 11 8 18 23 17-9 10-28-19-17-27-23-15Zm94 87 27 4 32 24-10 30-23 20-12 25-12-10 5-36-15-23Zm63-125 19-18 39 7 13 24-26 19-28-1Zm43 80 15-26 25-7 9-18 53 3 22 33-8 49-29-13-22 7-17-21-18 14-10 19-23-17Zm-5 39 29-5 15 14-8 40-19 25-16-23-4-26Zm70 73 23-17 30 13-2 25-29 3-20-6Z"/>
  </g><ellipse cx="230" cy="215" rx="215" ry="83" transform="rotate(-25 230 215)" fill="none" stroke="#9eeaff" stroke-opacity=".48"/><circle cx="129" cy="184" r="5" fill="#9cf3ff"/><circle cx="308" cy="191" r="5" fill="#9cf3ff"/><path d="M129 184Q218 91 308 191" fill="none" stroke="#b5f5ff" stroke-width="2" stroke-dasharray="5 6"/></svg>`;
}

export function render(lang, origin, recipient) {
  const t = copy[lang];
  const alternate = origin ? [
    `<link rel="canonical" href="${origin}${routes[lang]}">`,
    ...Object.entries(routes).map(([key,path]) => `<link rel="alternate" hreflang="${key}" href="${origin}${path}">`),
    `<link rel="alternate" hreflang="x-default" href="${origin}/">`
  ].join('\n') : '<meta name="robots" content="noindex">';
  const nav = t.nav.map((label,index) => `<a href="#${anchors[index]}">${label}</a>`).join('');
  const capabilityNames = ['Connectivity & Infrastructure', 'Automation & Integrations', 'Enterprise Systems', 'Residential Care'];
  const detailSections = [
    ['automation','Smart Automation', t.automation, ['Lighting','Climate','Shades','Scenes']],
    ['residential','Residential Care', t.care, ['Maintenance','Support','Continuity']],
    ['business','Enterprise Systems', t.business, ['Networks','Monitoring','Dashboards']]
  ];
  return `<!doctype html><html lang="${lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>ENUNPUNTO | ${t.description.replace(/\.$/,'')}</title>
<meta name="description" content="${t.description}"><meta name="theme-color" content="#f4f8fc">
<meta property="og:title" content="ENUNPUNTO | Connectivity & Automation"><meta property="og:description" content="${t.description}">
<meta property="og:type" content="website"><link rel="icon" href="/icons/favicon.svg">
${alternate}<link rel="stylesheet" href="/commercial/site.css"><script type="module" src="/commercial/site.js"></script></head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<div class="curtain" aria-hidden="true"><i></i><i></i></div>
<header class="top"><div class="bar wrap">
<a class="brand" href="${routes[lang]}" aria-label="ENUNPUNTO"><span class="brand-eye" aria-hidden="true"></span>ENUNPUNTO</a>
<nav class="desktop-nav" aria-label="${t.nav[0]}">${nav}</nav>
<div class="tools">
<button class="sound" type="button" aria-pressed="false" aria-label="${t.sound}" title="${t.sound}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="mute-mark" d="m16 9 5 6m0-6-5 6"/><path class="sound-wave" d="M16 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/></svg></button>
<details class="languages"><summary aria-label="${languages[lang]}">${lang.toUpperCase()}</summary><div>${Object.entries(routes).map(([key,path]) => `<a href="${path}" hreflang="${key}" lang="${key}" ${key===lang?'aria-current="page"':''}>${languages[key]}</a>`).join('')}</div></details>
<details class="mobile-nav"><summary aria-label="${t.nav[0]}"><span></span></summary><nav aria-label="${t.nav[0]}">${nav}</nav></details>
</div></div></header>
<main id="main">
<section class="hero"><div class="wrap hero-grid">
<div class="hero-copy"><p class="eyebrow">NETWORK ENGINEERING & AUTOMATION</p>
<h1 lang="en">Everything starts with a <em>strong connection.</em></h1>
<p class="lede">${t.intro}</p><div class="actions"><a class="button primary" href="#contact">${t.contact}</a><a class="button secondary" href="#services">${t.explore}</a></div></div>
<div class="hero-art" aria-hidden="true"><div class="orbit orbit-outer"></div><div class="orbit orbit-mid"></div><div class="orbit orbit-inner"></div><div class="crosshair"></div>${symbol}<i class="point point-a"></i><i class="point point-b"></i><i class="point point-c"></i></div>
</div></section>
<section id="services" class="section wrap"><div class="heading"><h2 lang="en">Core capabilities</h2><p>${t.core}</p></div>
<div class="capabilities">${capabilityNames.map((name,index) => `<a class="capability" href="#${['engineering','automation','business','residential'][index]}"><span class="glyph" aria-hidden="true">${['⌁','✦','▦','◎'][index]}</span><h3>${name}</h3><p>${t.capabilities[index]}</p></a>`).join('')}</div></section>
<section id="engineering" class="engineering"><div class="wrap section engineering-grid">
<div><h2 lang="en">Wi-Fi Engineering</h2><p>${t.rf}</p><div class="switcher" aria-label="${t.nav[1]}">${t.views.map((name,index) => `<button type="button" aria-pressed="${index===0}" aria-controls="rf-view-${index}" data-view="${index}">${name}</button>`).join('')}</div>
${t.rfNotes.map((note,index) => `<p id="rf-view-${index}" data-note="${index}" ${index?'hidden':''}>${note}</p>`).join('')}</div>
<figure><figcaption>${t.sample}</figcaption><div data-map="0">${map()}</div><div data-map="1" hidden>${map(true)}</div><div class="legend"><span>${t.signalEnds[0]}</span><i role="img" aria-label="${t.signal}"></i><span>${t.signalEnds[1]}</span></div></figure>
</div></section>
<div class="wrap section details"><img class="property-photo" src="/images/modern-home.jpg" width="1200" height="800" alt="" loading="lazy" decoding="async">${detailSections.map(([id,title,body,tags],index) => `<section id="${id}" class="detail"><div class="detail-icon glyph" aria-hidden="true">${['✦','◎','▦'][index]}</div><div><h2 lang="en">${title}</h2><p>${body}</p></div><ul class="tags" lang="en">${tags.map(tag=>`<li>${tag}</li>`).join('')}</ul></section>`).join('')}</div>
<section id="ecosystem" class="ecosystem"><div class="wrap section"><div class="heading"><h2 lang="en">Selected work</h2><p>${t.ecosystem}</p></div><div class="demos">
${['Home','Residence','Central'].map((name,index) => `<article><div class="demo-screen demo-${index}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div><h3>${name}</h3><p>${t.demos[index]}</p></article>`).join('')}</div></div></section>
<section id="process" class="wrap section"><h2 lang="en">How we work</h2><ol class="process">${t.process.map(([name,body])=>`<li><h3>${name}</h3><p>${body}</p></li>`).join('')}</ol></section>
<section id="contact" class="contact"><div class="wrap section contact-grid">
<div><h2 lang="en">Let's connect.</h2><p>${t.prompt}</p>${globe()}</div>
<form data-recipient="${recipient}" data-ready="${t.ready}" data-mail-ready="${t.mailReady}">
<label>${t.fields[0]}<input name="name" autocomplete="name" maxlength="100" required></label>
<label>${t.fields[1]}<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
<label>${t.fields[2]}<select name="project">${t.options.map(option=>`<option>${option}</option>`).join('')}</select></label>
<label>${t.fields[3]}<textarea name="message" rows="4" maxlength="1500" required></textarea></label>
<button class="button primary" type="submit" disabled>${t.prepare}</button>
<p class="form-status" role="status"></p><div class="actions"><a class="button secondary" data-download hidden download="enunpunto-inquiry.txt">${t.download}</a><a class="button secondary" data-email hidden>${t.email}</a></div>
</form></div></section>
</main><footer class="wrap footer"><a class="brand" href="${routes[lang]}"><span class="brand-eye" aria-hidden="true"></span>ENUNPUNTO</a><a href="#contact">${t.nav[6]}</a></footer>
</body></html>`;
}
