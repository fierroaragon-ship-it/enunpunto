import { copy } from './content.mjs';
import { editorial, sections } from './editorial.mjs';
import { homes, languages, pathForPage, pageKeys } from './navigation.mjs';
import { opening, polish, infrastructureArt, rfArt, serviceCta } from './polish.mjs';
import { sceneCopy } from './scene-copy.mjs';
import { refinement } from './refinement-copy.mjs';
import { automationExperience, seniorExperience, careExperience, businessExperience, rfDetails } from './experiences.mjs';
import { map, symbol } from './visuals.mjs';

const photos = {
  home: 'modern-home',
  services: 'editorial-home',
  automation: 'discreet-technology'
};
const featurePhotos = { senior: '/commercial/older-adults.webp', business: '/commercial/enterprise-rack.webp' };
const photoPath = page => featurePhotos[page] ?? (photos[page] ? `/images/${photos[page]}.jpg` : undefined);
const titleFor = (lang, page) => page === 'home' ? editorial[lang].labels.home : page === 'senior' ? refinement[lang].senior[1] : editorial[lang].titles[sections.indexOf(page)];
const demoNames = ['home','residence','central'];
const localeTags = { es: 'es_MX', en: 'en_US', de: 'de_DE', ru: 'ru_RU' };

function brand(lang) {
  return `<a class="brand" href="${homes[lang]}" aria-label="ENUNPUNTO"><img src="/brand/enunpunto-symbol-clean.png" alt="" width="263" height="150"><span>ENUNPUNTO</span></a>`;
}

function header(lang, page, e) {
  const nav = pageKeys.filter(key => key !== 'contact').map(key =>
    `<a href="${pathForPage(lang,key)}" ${key === page ? 'aria-current="page"' : ''}>${titleFor(lang,key)}</a>`
  ).join('');
  const links = languageLinks(lang, page);
  return `<header class="masthead"><div class="wrap header-bar">${brand(lang)}
    <nav class="desktop-nav" aria-label="${e.labels.nav}">${nav}</nav>
    <div class="tools">
      <button class="sound round" type="button" aria-pressed="false" aria-label="${e.labels.sound}" title="${e.labels.sound}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="mute-mark" d="m16 9 5 6m0-6-5 6"/><path class="sound-wave" d="M16 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/></svg></button>
      <details class="languages"><summary class="round" aria-label="${e.labels.languages}">${lang.toUpperCase()}</summary><div class="dropdown">${links}</div></details>
      <details class="mobile-nav"><summary class="round" aria-label="${e.labels.nav}"><i></i></summary><nav class="dropdown" aria-label="${e.labels.nav}">${nav}<a href="${pathForPage(lang,'contact')}">${e.titles[6]}</a></nav></details>
      <a class="header-contact" href="${pathForPage(lang, 'contact')}" ${page === 'contact' ? 'aria-current="page"' : ''}>${e.titles[6]}</a>
    </div></div></header>`;
}

function languageLinks(lang, page) {
  return Object.entries(languages).map(([key, name]) =>
    `<a href="${pathForPage(key,page)}" lang="${key}" hreflang="${key}" ${key === lang ? 'aria-current="page"' : ''}>${name}</a>`
  ).join('');
}

function footer(lang, page, e) {
  return `<footer class="site-footer"><div class="wrap footer-grid">
    <div>${brand(lang)}<p>${e.intro}</p></div>
    <nav aria-label="${e.labels.nav}">${pageKeys.slice(1).map(key => `<a href="${pathForPage(lang,key)}">${titleFor(lang,key)}</a>`).join('')}</nav>
    <nav class="footer-languages" aria-label="${e.labels.languages}">${languageLinks(lang,page)}</nav>
    </div><div class="wrap footer-bottom"><span>© ENUNPUNTO</span><button type="button" class="intro-replay" data-intro-replay hidden>${polish[lang].replay}</button><a href="${pathForPage(lang,'contact')}#inquiry-privacy">${e.labels.privacy}</a></div></footer>`;
}

function action(lang, page, text, secondary = false) {
  return `<a class="button ${secondary ? 'secondary' : 'primary'}" href="${pathForPage(lang,page)}">${text}</a>`;
}

function eye() {
  return `<div class="eye-stage" aria-hidden="true"><i></i><i></i><i></i>${symbol}</div>`;
}

function home(lang, e, t, r) {
  return `<section class="hero">
    <img class="hero-photo" src="/images/${photos.home}.jpg" alt="" fetchpriority="high" width="1200" height="800">
    <div class="wrap hero-grid"><div class="hero-copy">
    <p class="eyebrow">${e.intro}</p><h1>${e.headline[0]} <em>${e.headline[1]}</em></h1><p class="lead">${e.lead}</p>
    <div class="actions">${action(lang,'services',e.labels.services)}${action(lang,'contact',e.labels.talk,true)}</div>
    </div>${eye()}</div></section>
    <section class="feature-band"><div class="wrap feature-grid reveal">
    <div><p class="eyebrow">${e.titles[1]}</p><h2>${e.details[1][0][0]}</h2><p>${t.rf}</p><div class="actions">${action(lang,'engineering',e.labels.explore)}</div></div>
    <figure class="map-frame">${map()}<figcaption>${e.rf[0]}</figcaption></figure></div></section>
    <section class="wrap section editorial-pair reveal"><img src="/commercial/older-adults.webp" alt="" width="1280" height="853" loading="lazy"><div>
    <p class="eyebrow">${e.titles[3]}</p><h2>${e.details[3][2][0]}</h2><p>${e.details[3][2][1]}</p><div class="actions">${action(lang,'senior',r.senior[1])}</div></div></section>
    <section class="process-band"><div class="wrap section"><h2 class="reveal">${e.labels.process}</h2><ol class="process reveal" data-process>
    ${t.process.map(([name,text],index) => `<li><span class="process-icon" aria-hidden="true">${processIcons[index]}</span><h3>${name}</h3><p>${text}</p></li>`).join('')}</ol></div></section>
    ${contactStrip(lang,e)}`;
}

const processIcons = [
  '<circle cx="10" cy="10" r="5"/><path d="m14 14 5 5"/>',
  '<path d="M4 6h16v5H4zM4 14h16v5H4zM7 8.5h2m-2 8h2"/>',
  '<path d="M5 5h14v14H5zM5 10h14M10 10v9"/>',
  '<path d="M4 12l5 5L20 6"/>',
  '<path d="M4 13h4l3-7 3 12 2-5h4"/>'
].map(path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${path}</svg>`);

function solutionGrid(lang,e,r) {
  const local = polish[lang];
  const photo = path => `<img src="${path}" alt="" fetchpriority="low" decoding="async">`;
  const cards = [
    ['services', r.inquiry[0], local.infrastructure, infrastructureArt()],
    ['engineering', e.titles[1], e.summaries[1], rfArt(6,local.signal,lang)],
    ['automation', e.titles[2], e.summaries[2], photo('/images/discreet-technology.jpg')],
    ['senior', r.senior[1], `${r.senior[2]} ${e.summaries[3]}`, photo('/commercial/older-adults.webp')],
    ['business', e.titles[4], e.summaries[4], photo('/commercial/enterprise-rack.webp')],
    ['ecosystem', e.titles[5], e.summaries[5], photo('/commercial/enunpunto-demo-central.webp')]
  ];
  return `<div class="solution-grid reveal">${cards.map(([section,title,description,visual]) =>
    `<a class="solution-card" href="${pathForPage(lang,section)}${section === 'services' ? '#infraestructura' : ''}">
      <div class="solution-visual">${visual}</div>
      <div class="solution-copy"><h3>${title}</h3><p>${description}</p><span class="card-link">${e.labels.explore}</span></div>
    </a>`
  ).join('')}</div>`;
}

function breadcrumb(lang,e,index,title = e.titles[index]) {
  return `<nav class="breadcrumb" aria-label="${e.labels.nav}"><a href="${homes[lang]}">${e.labels.home}</a><span aria-hidden="true">/</span><span>${title}</span></nav>`;
}

function pageHero(lang, page, e, index) {
  const photo = photoPath(page);
  const title = titleFor(lang,page);
  const summary = page === 'senior' ? refinement[lang].senior[2] : e.summaries[index];
  return `<section class="subhero ${photo ? 'with-photo' : ''}"><div class="wrap subhero-grid">
    <div class="subhero-copy">${breadcrumb(lang,e,index,title)}
    <h1>${title}</h1><p class="lead">${summary}</p><div class="actions">${action(lang,'contact',e.labels.talk)}</div></div>
    ${photo ? `<img src="${photo}" class="subhero-photo" alt="" fetchpriority="high">` : ''}
    </div></section>`;
}

function detailGrid(e,index,heading = 'h2') {
  return `<div class="detail-grid reveal">${e.details[index].map(([title,body]) => `<article><${heading}>${title}</${heading}><p>${body}</p></article>`).join('')}</div>`;
}

function engineering(lang,e,t) {
  function buttons(names, attribute, selected, label) {
    return `<div class="switcher" role="group" aria-label="${label}">${names.map((name,i) => `<button type="button" data-${attribute}="${i}" aria-pressed="${i===selected}">${name}</button>`).join('')}</div>`;
  }
  return `<section class="rf-section"><div class="wrap section rf-grid">
    <div class="rf-copy">${breadcrumb(lang,e,1)}<h1>${e.titles[1]}</h1><p class="lead">${t.rf}</p>
    ${buttons(t.views,'view',0,e.titles[1])}
    ${t.rfNotes.map((note,i)=>`<p data-note="${i}" ${i ? 'hidden' : ''}>${note}</p>`).join('')}
    </div>
    <figure class="map-frame"><div class="map-tools"><strong>${e.labels.coverage}</strong>
    ${buttons([e.labels.baseline,e.labels.planned],'scenario',1,e.labels.compare)}</div>
    ${[false,true].flatMap((technical,view) => [false,true].map((planned,scenario) =>
      `<div data-map="${view}-${scenario}" ${view === 0 && scenario === 1 ? '' : 'hidden'}>${map(technical,planned)}</div>`
    )).join('')}
    <div class="legend"><span>${t.signalEnds[0]}</span><i aria-hidden="true"></i><span>${t.signalEnds[1]}</span></div>
    <figcaption>${e.rf[0]} <span data-rf-caption="0" hidden>${e.rf[1]}</span><span data-rf-caption="1">${e.rf[2]}</span></figcaption></figure>
    </div></section>`;
}

function ecosystem(e) {
  return `<section class="wrap section demo-list">${e.details[5].map(([name,text],index) => `<article class="demo-item reveal" id="${demoNames[index]}">
    <div><p class="eyebrow">${e.labels.demo}</p><h2>${name}</h2><p>${text}</p></div>
    <figure class="screenshot"><img width="1160" height="740" loading="lazy" src="/commercial/enunpunto-demo-${demoNames[index]}.webp" alt="${name}"></figure>
    </article>`).join('')}</section>`;
}

function contact(lang,e,t,r,recipient) {
  return `<section class="contact-panel"><div class="wrap section contact-grid">
    <div class="contact-copy">${breadcrumb(lang,e,6)}<h1>${e.titles[6]}</h1><p class="lead">${t.prompt}</p>
    <div class="actions"><button class="button secondary" type="button" value="2" data-project>${e.labels.residential}</button><button class="button secondary" type="button" value="3" data-project>${e.labels.business}</button><button class="button secondary" type="button" value="5" data-project>${r.senior[1]}</button></div>
    <figure class="globe-object" data-globe><img class="globe" src="/commercial/globe.svg" alt="" width="540" height="492"><canvas hidden tabindex="0" aria-label="${r.globe}" width="540" height="540"></canvas><figcaption><span data-globe-active hidden>${r.globe}</span><span data-globe-static>${r.globeStatic}</span></figcaption></figure></div>
    <form id="inquiry" data-recipient="${recipient}" data-ready="${t.ready}" data-mail-ready="${t.mailReady}">
    <label>${t.fields[0]}<input name="name" autocomplete="name" maxlength="100" required></label>
    <label>${t.fields[1]}<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
    <label>${t.fields[2]}<select name="project">${r.inquiry.map(option=>`<option>${option}</option>`).join('')}</select></label>
    <label>${t.fields[3]}<textarea name="message" rows="5" maxlength="1500" required></textarea></label>
    <button class="button primary" type="submit" disabled>${t.prepare}</button>
    <p class="form-status" role="status"></p><div class="actions"><a class="button secondary" data-download hidden download="enunpunto.txt">${t.download}</a><a class="button secondary" data-email hidden>${t.email}</a></div><p class="privacy-note" id="inquiry-privacy">${recipient ? e.privacy : r.prep}</p><a class="contact-senior-link" href="${pathForPage(lang,'senior')}">${e.labels.explore} · ${r.senior[1]}</a></form>
    </div></section>`;
}

function contactStrip(lang,e,page) {
  const cta = serviceCta[page];
  if (cta) return `<section class="contact-strip contact-strip-service"><div class="wrap reveal">
    <a class="button primary" href="${pathForPage(lang,'contact')}?project=${cta.topic}#inquiry">${cta[lang]}</a>
    </div></section>`;
  return `<section class="contact-strip"><div class="wrap reveal"><h2>${e.labels.talk}</h2>${action(lang,'contact',e.titles[6])}</div></section>`;
}

function body(lang,page,e,t,r,recipient) {
  if (page === 'home') return home(lang,e,t,r);
  const index = sections.indexOf(page);
  if (page === 'contact') return contact(lang,e,t,r,recipient);
  const hero = page === 'engineering' ? engineering(lang,e,t) : pageHero(lang,page,e,index);
  if (page === 'senior') return hero + seniorExperience(r,sceneCopy[lang].incident) + contactStrip(lang,e,page) +
    `<section id="residential-care" aria-labelledby="residential-care-title">
      <div class="wrap section page-content"><h2 id="residential-care-title">${e.titles[3]}</h2><p>${e.summaries[3]}</p>
      ${detailGrid(e,3,'h3')}</div>${careExperience(r)}
    </section>` + contactStrip(lang,e,'care');
  if (page === 'ecosystem') return hero + ecosystem(e) + contactStrip(lang,e,page);
  const grid = page === 'services' ? solutionGrid(lang,e,r) : '';
  const additions = {
    engineering: () => rfDetails(r,polish[lang],lang),
    automation: () => automationExperience(r,sceneCopy[lang],polish[lang]),
    business: () => businessExperience(r)
  };
  const next = pageKeys[pageKeys.indexOf(page)+1];
  return `${hero}<section class="wrap section page-content"${page === 'services' ? ' id="infraestructura"' : ''}>${detailGrid(e,index)}${grid}</section>${additions[page]?.() ?? ''}
    <div class="wrap next-area"><span>${e.labels.next}</span>${action(lang,next,titleFor(lang,next),true)}</div>${contactStrip(lang,e,page)}`;
}

export function render(lang, origin, recipient, page = 'home') {
  const e = editorial[lang], t = copy[lang], r = refinement[lang];
  const index = sections.indexOf(page);
  const name = page === 'home' ? e.intro : titleFor(lang,page);
  const description = page === 'senior' ? r.senior[2] : index === -1 ? t.description : e.summaries[index];
  const title = `${name} | ENUNPUNTO`;
  const path = pathForPage(lang,page);
  const alternate = origin ? [
    `<link rel="canonical" href="${origin}${path}">`,
    ...Object.keys(languages).map(key => `<link rel="alternate" hreflang="${key}" href="${origin}${pathForPage(key,page)}">`),
    `<link rel="alternate" hreflang="x-default" href="${origin}${pathForPage('es',page)}">`,
    `<meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}${photoPath(page) ?? photoPath('home')}">`
  ].join('\n') : '<meta name="robots" content="noindex">';
  return `<!doctype html><html lang="${lang}" data-page="${page}"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#071323">
    <title>${title}</title><meta name="description" content="${description}">
    <meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
    <meta property="og:locale" content="${localeTags[lang]}"><meta property="og:type" content="website">
    ${alternate}${origin ? `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': page === 'home' ? 'WebSite' : 'WebPage',
      name: title, description, url: origin + path, inLanguage: lang,
      publisher: { '@type':'Organization', name:'ENUNPUNTO', url: origin, logo: origin + '/brand/enunpunto-symbol-clean.png' }
    })}</script>` : ''}<link rel="icon" href="/icons/favicon.svg"><link rel="stylesheet" href="/commercial/site.css">
    <script type="module" src="/commercial/site.js"></script></head><body>
    <a class="skip" href="#main">${t.skip}</a>${opening()}
    ${header(lang,page,e)}<main id="main">${body(lang,page,e,t,r,recipient)}</main>${footer(lang,page,e)}</body></html>`;
}
