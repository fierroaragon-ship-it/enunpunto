import { senior } from './senior.mjs';
import { contactCopy, optionalNote, assistance } from './contact-copy.mjs';
import { copy } from './content.mjs';
import { editorial, sections } from './editorial.mjs';
import { homes, languages, pathForPage, careDestination } from './navigation.mjs';
import { opening, polish, infrastructureArt, rfArt, serviceCta } from './polish.mjs';
import { sceneCopy } from './scene-copy.mjs';
import { refinement } from './refinement-copy.mjs';
import { automationExperience, seniorExperience, careExperience, businessExperience, rfDetails } from './experiences.mjs';
import { map, symbol } from './visuals.mjs';
import { technologyBelts } from './technology-belts.mjs';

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

const menuPages = ['home','services','ecosystem','contact'];
const categoryNames = {
  es: 'Cuidado residencial y adultos mayores',
  en: 'Residential care and older adults',
  de: 'Gebäudebetreuung und Technik für ältere Menschen',
  ru: 'Обслуживание дома и технологии для пожилых людей'
};

function serviceCatalog(lang,e,r) {
  const local = polish[lang];
  const photo = path => `<img src="${path}" alt="" loading="lazy" decoding="async">`;
  const senior = pathForPage(lang,'senior');
  return [
    { name: e.titles[1], anchor: 'infraestructura', services: [
      [1, e.titles[1], pathForPage(lang,'engineering'), `${local.infrastructure} ${e.summaries[1]}`, rfArt(6,local.signal,lang)]
    ] },
    { name: e.titles[2], services: [
      [2, e.titles[2], pathForPage(lang,'automation'), e.summaries[2], photo('/images/discreet-technology.jpg')]
    ] },
    { name: categoryNames[lang], services: [
      [4, e.titles[3], careDestination(lang), e.summaries[3], photo('/images/senior-safe-home.jpg')],
      [5, r.senior[1], senior, r.senior[2], photo('/commercial/older-adults.webp')],
      [6, r.inquiry[6], senior+'#maintenance-support', e.details[3][0][1], photo('/images/maintenance-detail.jpg')]
    ] },
    { name: r.inquiry[3], services: [
      [3, r.inquiry[3], pathForPage(lang,'business'), e.summaries[4], photo('/commercial/enterprise-rack.webp')]
    ] }
  ];
}

function navLink(lang,page,key,text,className = '') {
  return `<a${className ? ` class="${className}"` : ''} href="${pathForPage(lang,key)}"${key === page ? ' aria-current="page"' : ''}>${text}</a>`;
}

function header(lang,page,e,catalog) {
  const currentPath = pathForPage(lang,page);
  const groupedLinks = prefix => catalog.map(({name,services},index) => `
    <div class="service-menu-group" role="group" aria-labelledby="${prefix}-service-group-${index}">
      <span id="${prefix}-service-group-${index}">${name}</span>
      ${services.map(([,title,href]) => `<a href="${href}"${href === currentPath ? ' aria-current="page"' : ''}>${title}</a>`).join('')}
    </div>`).join('');
  const serviceCurrent = page === 'services' || page !== 'senior' && catalog.some(({services}) => services.some(service => service[2] === currentPath));
  const nav = mobile => `${navLink(lang,page,'home',e.labels.home)}
    <details class="service-menu${serviceCurrent ? ' is-current' : ''}">
      <summary>${e.titles[0]}</summary>
      <div class="dropdown service-dropdown">
        ${navLink(lang,page,'services',e.labels.services)}
        ${groupedLinks(mobile ? 'mobile' : 'desktop')}
      </div>
    </details>
    ${navLink(lang,page,'senior',senior[lang].nav,'senior-link')}
    ${navLink(lang,page,'ecosystem',e.titles[5])}
    ${navLink(lang,page,'contact',e.titles[6],'header-contact')}`;
  return `<header class="masthead"><div class="wrap header-bar">${brand(lang)}
    <nav class="desktop-nav" aria-label="${e.labels.nav}">${nav(false)}</nav>
    <div class="tools">
      <button class="sound round" type="button" aria-pressed="false" aria-label="${e.labels.sound}" title="${e.labels.sound}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="mute-mark" d="m16 9 5 6m0-6-5 6"/><path class="sound-wave" d="M16 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/></svg></button>
      <details class="languages"><summary class="round" aria-label="${e.labels.languages}">${lang.toUpperCase()}</summary><div class="dropdown">${languageLinks(lang,page)}</div></details>
      <details class="mobile-nav"><summary class="round" aria-label="${e.labels.nav}"><i></i></summary><nav class="dropdown" aria-label="${e.labels.nav}">${nav(true)}</nav></details>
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
    <nav aria-label="${e.labels.nav}">${menuPages.map(key => navLink(lang,page,key,titleFor(lang,key))).join('')}</nav>
    <nav class="footer-languages" aria-label="${e.labels.languages}">${languageLinks(lang,page)}</nav>
    </div><div class="wrap footer-bottom"><span>© ENUNPUNTO</span><button type="button" class="intro-replay" data-intro-replay hidden>${polish[lang].replay}</button><a href="/aviso-de-privacidad">${contactCopy[lang][2]}</a><a href="/terminos-y-condiciones">${contactCopy[lang][6]}</a><a href="/cookies">Cookies</a></div></footer>`;
}

function action(lang, page, text, secondary = false) {
  return `<a class="button ${secondary ? 'secondary' : 'primary'}" href="${pathForPage(lang,page)}">${text}</a>`;
}

function eye() {
  return `<div class="eye-stage" aria-hidden="true"><i></i><i></i><i></i>${symbol}</div>`;
}

function home(lang, e, t, catalog) {
  return `<section class="hero">
    <img class="hero-photo" src="/images/${photos.home}.jpg" alt="" fetchpriority="high" width="1200" height="800">
    <div class="wrap hero-grid"><div class="hero-copy">
    <p class="eyebrow">${e.intro}</p><h1>${e.headline[0]} <em>${e.headline[1]}</em></h1><p class="lead">${e.lead}</p>
    <div class="actions">${action(lang,'services',e.labels.services)}${action(lang,'contact',e.labels.talk,true)}</div>
    </div>${eye()}</div></section>
    ${technologyBelts(lang)}
    <section class="wrap section page-content home-service-directory">
      <h2>${e.titles[0]}</h2>
      ${solutionGrid(catalog.flatMap(({services}) => services),e)}
    </section>
    <section class="process-band"><div class="wrap section"><h2 class="reveal">${e.labels.process}</h2><ol class="process reveal" data-process>
    ${t.process.map(([name,text],index) => `<li><span class="process-icon" aria-hidden="true">${processIcons[index]}</span><h3>${name}</h3><p>${text}</p></li>`).join('')}</ol></div></section>
    <section class="wrap section editorial-pair reveal">
      <div><h2>${e.titles[5]}</h2><p>${e.summaries[5]}</p>
      <ul class="capability-list">${e.details[5].map(([name]) => `<li>ENUNPUNTO ${name}</li>`).join('')}</ul>
      <div class="actions">${action(lang,'ecosystem',e.labels.explore,true)}</div></div>
      <img src="/commercial/enunpunto-demo-central.webp" width="1160" height="740" loading="lazy" alt="">
    </section>
    ${contactStrip(lang,e)}`;
}

const processIcons = [
  '<circle cx="10" cy="10" r="5"/><path d="m14 14 5 5"/>',
  '<path d="M4 6h16v5H4zM4 14h16v5H4zM7 8.5h2m-2 8h2"/>',
  '<path d="M5 5h14v14H5zM5 10h14M10 10v9"/>',
  '<path d="M4 12l5 5L20 6"/>',
  '<path d="M4 13h4l3-7 3 12 2-5h4"/>'
].map(path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${path}</svg>`);

function solutionGrid(services,e) {
  return `<div class="solution-grid reveal">${services.map(([,title,href,description,visual]) =>
    `<a class="solution-card" href="${href}">
      <div class="solution-visual">${visual}</div>
      <div class="solution-copy"><h3>${title}</h3><p>${description}</p><span class="card-link">${e.labels.explore}</span></div>
    </a>`
  ).join('')}</div>`;
}

function servicesDirectory(catalog,e) {
  return `<div class="wrap section service-directory">${catalog.map(({name,anchor,services}) => `
    <section class="service-category"${anchor ? ` id="${anchor}"` : ''}><h2>${name}</h2>${solutionGrid(services,e)}</section>`).join('')}
  </div>`;
}

function breadcrumb(lang,e,index,title = e.titles[index]) {
  return `<nav class="breadcrumb" aria-label="${e.labels.nav}"><a href="${homes[lang]}">${e.labels.home}</a><span aria-hidden="true">/</span><span>${title}</span></nav>`;
}

function pageHero(lang, page, e, index) {
  const photo = photoPath(page);
  const title = titleFor(lang,page);
  const summary = page === 'senior' ? senior[lang].lead : e.summaries[index];
  return `<section class="subhero ${photo ? 'with-photo' : ''}"><div class="wrap subhero-grid">
    <div class="subhero-copy">${breadcrumb(lang,e,index,title)}
    <h1>${title}</h1><p class="lead">${summary}</p><div class="actions">${page === 'senior' ? seniorAction(lang) : action(lang,'contact',e.labels.talk)}</div></div>
    ${photo ? `<img src="${photo}" class="subhero-photo" alt="" fetchpriority="high">` : ''}
    </div></section>`;
}

function detailGrid(details,heading = 'h2') {
  return `<div class="detail-grid reveal">${details.map(([title,body]) => `<article><${heading}>${title}</${heading}><p>${body}</p></article>`).join('')}</div>`;
}

function infrastructureDetails(e,r) {
  const visuals = [
    '<img src="/commercial/enterprise-rack.webp" alt="" loading="lazy" decoding="async">',
    infrastructureArt(),
    '<img src="/images/maintenance-detail.jpg" alt="" loading="lazy" decoding="async">'
  ];
  return `<section class="wrap section page-content infrastructure-details" id="infraestructura">
    <h2>${r.inquiry[0]}</h2>
    <div class="detail-grid reveal">${e.details[0].map(([title,description],index) => `
      <article><div class="infrastructure-visual">${visuals[index]}</div><h3>${title}</h3><p>${description}</p></article>`).join('')}
    </div>
  </section>`;
}

function engineering(lang,e,t) {
  function buttons(names, attribute, selected, label) {
    return `<div class="switcher" role="group" aria-label="${label}">${names.map((name,i) => `<button type="button" data-${attribute}="${i}" aria-pressed="${i===selected}">${name}</button>`).join('')}</div>`;
  }
  const heading = e.titles[1].replace(/Wi-Fi|WLAN/,'<span class="heading-accent">$&</span>');
  return `<section class="rf-section"><div class="wrap section rf-grid">
    <div class="rf-copy">${breadcrumb(lang,e,1)}<h1>${heading}</h1><p class="lead">${t.rf}</p>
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

function contact(lang,e,t,r,recipient,catalog) {
  const [phone,callback,call,waiting,ok,duplicate,limit,hint] = assistance[lang];
  const channels = ['+52 56 2786 0899','+52 55 2170 2541'].map(number=>{
    const tel=number.replaceAll(' ','');
    return `<div class="contact-line"><a class="button secondary" data-channel="call" href="tel:${tel}">${call} ${number}</a>
      <a class="button primary" data-channel="whatsapp" aria-label="WhatsApp ${number}" href="https://wa.me/${tel.slice(1)}">WhatsApp</a></div>`;
  }).join('');
  const projectOptions = catalog.map(({name,services}) => `<optgroup label="${name}">${services.map(([topic]) =>
    `<option data-topic="${topic}">${topic === 1 ? e.titles[1] : r.inquiry[topic]}</option>`).join('')}</optgroup>`).join('') +
    `<option data-topic="7">${r.inquiry.at(-1)}</option>`;
  return `<section class="contact-panel"><div class="wrap section contact-grid">
    <div class="contact-copy">${breadcrumb(lang,e,6)}<h1>${e.titles[6]}</h1><p class="lead">${t.prompt}</p>
    <figure class="globe-object" data-globe><img class="globe" src="/commercial/globe.svg" alt="" width="540" height="492"><canvas hidden tabindex="0" aria-label="${r.globe}" width="540" height="540"></canvas><figcaption><span data-globe-active hidden>${r.globe}</span><span data-globe-static>${r.globeStatic}</span></figcaption></figure></div>
    <form id="inquiry" method="post" action="/api/contact" data-wait="${waiting}" data-duplicate="${duplicate}" data-ok="${ok}" data-error="${contactCopy[lang][4]}" data-limit="${limit}">
    <div class="direct-contact">${channels}<a data-channel="email" href="mailto:miguel@enunpunto.com">miguel@enunpunto.com</a></div>
    <label>${t.fields[0]}<input name="name" autocomplete="name" maxlength="100" required></label>
    <label>${t.fields[1]}<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
    <label>${phone}<input name="phone" type="tel" autocomplete="tel" maxlength="25" placeholder="+52 …" data-hint="${hint}"></label>
    <label class="consent"><input type="checkbox" name="callback">${callback}</label>
    <label>${t.fields[2]}<select name="project">${projectOptions}</select></label>
    <label>${optionalNote[lang]}<textarea name="message" rows="5" maxlength="500"></textarea></label>
    <label class="consent"><input type="checkbox" name="consent" required><span>${contactCopy[lang][1]} <a class="privacy-link" href="/aviso-de-privacidad" target="_blank" rel="noopener" id="inquiry-privacy">${contactCopy[lang][2]}</a></span></label>
    <div class="cf-turnstile" data-sitekey="0x4AAAAAAGzKou1fm-QaRgVz" data-action="contact" data-appearance="interaction-only" data-size="flexible"></div>
    <button class="button primary" type="submit" disabled>${contactCopy[lang][0]}</button>
    <p class="form-status" role="status"></p><div class="actions"><a class="button secondary" data-download hidden download="enunpunto.txt">${t.download}</a></div></form>
    </div></section>`;
}

function contactStrip(lang,e,page,topic = serviceCta[page]?.topic) {
  const cta = serviceCta[page];
  if (cta) return `<section class="contact-strip contact-strip-service"><div class="wrap reveal">
    <a class="button primary" href="${pathForPage(lang,'contact')}?project=${topic}#inquiry">${cta[lang]}</a>
    </div></section>`;
  return `<section class="contact-strip"><div class="wrap reveal"><h2>${e.labels.talk}</h2>${action(lang,'contact',e.titles[6])}</div></section>`;
}

function seniorAction(lang) {
  return `<a class="button primary" href="${pathForPage(lang,'contact')}?project=5#inquiry">${senior[lang].cta}</a>`;
}

function seniorGuide(lang,e) {
  const text = senior[lang];
  return `<section class="wrap section senior-guide" id="senior-options">
    <h2>${text.heading}</h2><p>${text.intro}</p>
    <div class="senior-links">${['engineering','automation'].map((page,i) =>
      navLink(lang,'senior',page,e.titles[i+1])).join('')}</div>
    <h2>${text.faq}</h2>
    ${text.questions.map(([q,a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
    <div class="actions">${seniorAction(lang)}</div>
  </section>`;
}

function body(lang,page,e,t,r,recipient,catalog) {
  if (page === 'home') return home(lang,e,t,catalog);
  const index = sections.indexOf(page);
  if (page === 'contact') return contact(lang,e,t,r,recipient,catalog);
  const hero = page === 'engineering' ? engineering(lang,e,t) : pageHero(lang,page,e,index);
  if (page === 'senior') return hero + seniorExperience(r,sceneCopy[lang].incident) +
    `<div class="wrap section page-content">${detailGrid(e.details[3].slice(1))}</div>` + seniorGuide(lang,e) +
    `<section id="residential-care" aria-labelledby="residential-care-title">
      <div class="wrap section page-content"><h2 id="residential-care-title">${e.titles[3]}</h2><p>${e.summaries[3]}</p>
      ${detailGrid(e.details[3].slice(0,1),'h3')}
      <div class="senior-links"><a href="#senior-options">${senior[lang].related}</a></div></div>${careExperience(r,`<a class="button primary" href="${pathForPage(lang,'contact')}?project=5#inquiry">${e.labels.talk}</a>`)}
    </section>` + contactStrip(lang,e,'care',5);
  if (page === 'ecosystem') return hero + ecosystem(e) + contactStrip(lang,e,page);
  if (page === 'services') return hero + servicesDirectory(catalog,e) + contactStrip(lang,e,page);
  const additions = {
    engineering: () => infrastructureDetails(e,r) + rfDetails(r,polish[lang],lang),
    automation: () => automationExperience(r,sceneCopy[lang],polish[lang]),
    business: () => businessExperience(r)
  };
  return `${hero}<section class="wrap section page-content">${detailGrid(e.details[index])}</section>${additions[page]?.() ?? ''}${['engineering','automation'].includes(page) ?
    `<div class="wrap senior-links">${navLink(lang,page,'senior',senior[lang].related)}</div>` : ''}${contactStrip(lang,e,page)}`;
}

export function render(lang, origin, recipient, page = 'home') {
  const e = editorial[lang], t = copy[lang], r = refinement[lang];
  const catalog = serviceCatalog(lang,e,r);
  const index = sections.indexOf(page);
  const name = page === 'home' ? e.intro : titleFor(lang,page);
  const description = page === 'senior' ? senior[lang].description : index === -1 ? t.description : e.summaries[index];
  const title = `${page === 'senior' ? senior[lang].title : name} | ENUNPUNTO`;
  const path = pathForPage(lang,page);
  const alternate = origin ? [
    `<link rel="canonical" href="${origin}${path}">`,
    ...Object.keys(languages).map(key => `<link rel="alternate" hreflang="${key}" href="${origin}${pathForPage(key,page)}">`),
    `<link rel="alternate" hreflang="x-default" href="${origin}${pathForPage('es',page)}">`,
    `<meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}${page === 'contact' ? '/images/property-service.jpg' : photoPath(page) ?? photoPath('home')}">`
  ].join('\n') : '<meta name="robots" content="noindex">';
  const html = `<!doctype html><html lang="${lang}" data-page="${page}"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#071323">
    <title>${title}</title><meta name="description" content="${description}">
    <meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
    <meta property="og:locale" content="${localeTags[lang]}"><meta property="og:type" content="website">
    ${alternate}${origin ? `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': page === 'home' ? 'WebSite' : 'WebPage',
      name: title, description, url: origin + path, inLanguage: lang,
      ...(page === 'senior' && {
        mainEntity: {
          '@type': 'Service', '@id': origin + path + '#service', name, description,
          serviceType: senior[lang].heading, url: origin + path,
          provider: { '@type':'Organization', name:'ENUNPUNTO', url:origin }
        },
        breadcrumb: {
          '@type':'BreadcrumbList', itemListElement:[
            { '@type':'ListItem', position:1, name:e.labels.home, item:origin + homes[lang] },
            { '@type':'ListItem', position:2, name, item:origin + path }
          ]
        }
      }),
      publisher: { '@type':'Organization', name:'ENUNPUNTO', url: origin, logo: origin + '/brand/enunpunto-symbol-clean.png' }
    })}</script>` : ''}<link rel="icon" type="image/png" href="/icons/favicon.png?v=2"><link rel="apple-touch-icon" href="/icons/favicon.png?v=2"><link rel="stylesheet" href="/commercial/site.css">
    <link rel="modulepreload" href="/commercial/mouse-click.js">
    <link rel="modulepreload" href="/commercial/sound.js">
    <script type="module" src="/commercial/site.js"></script></head><body>
    <a class="skip" href="#main">${t.skip}</a>${opening()}
    ${header(lang,page,e,catalog)}<main id="main">${body(lang,page,e,t,r,recipient,catalog)}</main>${footer(lang,page,e)}</body></html>`;
  const topic = serviceCta[page]?.topic;
  const target = pathForPage(lang,'contact');
  return topic ? html.replaceAll(`href="${target}"`,`href="${target}?project=${topic}#inquiry"`) : html;
}
