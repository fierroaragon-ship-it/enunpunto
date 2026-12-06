export const polish = {
  es: {
    carousel: ['Fichas informativas','Ficha anterior','Ficha siguiente'],
    replay: 'Repetir apertura', more: 'Conocer más', illustrative: 'Ejemplos ilustrativos',
    infrastructure: 'Cableado, topología y segmentación según el sitio.',
    rf: ['Muros y metales reducen la señal.', 'Potencia recibida en el dispositivo.', 'Diferencia entre señal y ruido.', 'Tres bandas con distintos alcances y capacidades.', 'El ancho influye en la ocupación del espectro.', 'Los equipos compiten por tiempo de transmisión.', 'El dispositivo cambia de punto de acceso.'],
    signal: ['Señal','Ruido','Material','AP 1','AP 2']
  },
  en: {
    carousel: ['Information cards','Previous card','Next card'],
    replay: 'Replay opening', more: 'Learn more', illustrative: 'Illustrative examples',
    infrastructure: 'Cabling, topology and segmentation designed for the site.',
    rf: ['Walls and metal weaken the signal.', 'Power received at the device.', 'The difference between signal and noise.', 'Three bands with different range and capacity.', 'Channel width affects spectrum occupancy.', 'Devices compete for airtime.', 'The device switches access points.'],
    signal: ['Signal','Noise','Material','AP 1','AP 2']
  },
  de: {
    carousel: ['Informationskarten','Vorherige Karte','Nächste Karte'],
    replay: 'Intro wiederholen', more: 'Mehr erfahren', illustrative: 'Anschauliche Beispiele',
    infrastructure: 'Verkabelung, Topologie und Segmentierung passend zum Standort.',
    rf: ['Wände und Metall schwächen das Signal.', 'Empfangsleistung am Endgerät.', 'Abstand zwischen Signal und Rauschen.', 'Drei Bänder mit unterschiedlicher Reichweite und Kapazität.', 'Die Kanalbreite beeinflusst die Frequenzbelegung.', 'Geräte teilen sich die verfügbare Sendezeit.', 'Das Endgerät wechselt den Zugangspunkt.'],
    signal: ['Signal','Rauschen','Material','AP 1','AP 2']
  },
  ru: {
    carousel: ['Информационные карточки','Предыдущая карточка','Следующая карточка'],
    replay: 'Повторить заставку', more: 'Подробнее', illustrative: 'Иллюстративные примеры',
    infrastructure: 'Кабельная сеть, топология и сегментация с учётом объекта.',
    rf: ['Стены и металл ослабляют сигнал.', 'Мощность сигнала на устройстве.', 'Разница между сигналом и шумом.', 'Три диапазона с разным охватом и ёмкостью.', 'Ширина канала влияет на использование спектра.', 'Устройства делят эфирное время.', 'Устройство переключается между точками доступа.'],
    signal: ['Сигнал','Шум','Материал','ТД 1','ТД 2']
  }
};

export const serviceCta = {
  services: { topic: 7, es: 'Hablemos de tu proyecto', en: 'Let’s talk about your project', de: 'Sprechen wir über Ihr Projekt', ru: 'Обсудим ваш проект' },
  engineering: { topic: 1, es: 'Solicitar diagnóstico de red', en: 'Request a network assessment', de: 'Netzwerkdiagnose anfragen', ru: 'Запросить диагностику сети' },
  automation: { topic: 2, es: 'Diseñemos tu espacio inteligente', en: 'Let’s design your smart space', de: 'Gestalten wir Ihr vernetztes Zuhause', ru: 'Спроектируем ваш умный дом' },
  care: { topic: 4, es: 'Solicitar una consulta', en: 'Request a consultation', de: 'Beratung anfragen', ru: 'Запросить консультацию' },
  senior: { topic: 5, es: 'Conoce las opciones de asistencia', en: 'Explore assistance options', de: 'Unterstützungsmöglichkeiten kennenlernen', ru: 'Узнать о вариантах поддержки' },
  business: { topic: 3, es: 'Evaluemos tu infraestructura', en: 'Let’s assess your infrastructure', de: 'Prüfen wir Ihre Infrastruktur', ru: 'Оценим вашу инфраструктуру' },
  ecosystem: { topic: 7, es: 'Conoce nuestras soluciones', en: 'Explore our solutions', de: 'Unsere Lösungen kennenlernen', ru: 'Познакомиться с нашими решениями' }
};

export function opening() {
  return `<div class="curtain" aria-hidden="true">
    <i class="intro-panel"></i><i class="intro-panel"></i>
    <svg class="intro-mark" viewBox="24 0 194 150" focusable="false">
      <defs>
        <image id="intro-logo-source" href="/brand/enunpunto-symbol-clean.png" width="263" height="150"/>
        <clipPath id="intro-pupil"><ellipse cx="120" cy="75" rx="25" ry="24"/></clipPath>
        <clipPath id="intro-iris"><ellipse cx="120" cy="75" rx="51" ry="48"/></clipPath>
        <clipPath id="intro-top"><path d="M44 0H219V81H173V48L150 26L104 25L75 58L44 72Z"/></clipPath>
        <clipPath id="intro-bottom"><path d="M24 73H67L76 100L97 117L133 125L167 109L191 85V150H24Z"/></clipPath>
      </defs>
      <use href="#intro-logo-source" clip-path="url(#intro-pupil)" class="intro-part intro-pupil"/>
      <use href="#intro-logo-source" clip-path="url(#intro-iris)" class="intro-part intro-iris"/>
      <use href="#intro-logo-source" clip-path="url(#intro-top)" class="intro-part intro-top"/>
      <use href="#intro-logo-source" clip-path="url(#intro-bottom)" class="intro-part intro-bottom"/>
      <use href="#intro-logo-source" class="intro-complete"/>
    </svg>
  </div>`;
}

function art(content) {
  return `<svg viewBox="0 0 320 144" aria-hidden="true" focusable="false" class="technical-art">
    <path class="art-grid" d="M24 30h272M24 60h272M24 90h272M24 120h272M54 20v110m42-110v110m42-110v110m42-110v110m42-110v110m42-110v110"/>
    ${content}
  </svg>`;
}

export function infrastructureArt() {
  return art(`<g class="art-fill"><rect x="104" y="18" width="112" height="108" rx="8"/><rect x="115" y="32" width="90" height="19" rx="4"/><rect x="115" y="61" width="90" height="19" rx="4"/><rect x="115" y="90" width="90" height="19" rx="4"/></g>
    <g class="art-accent"><path d="M128 41h6m7 0h6m7 0h6m-32 29h6m7 0h6m7 0h6m-32 29h6m7 0h6m7 0h6"/><path d="M180 41h54v30h39M180 70h42v33h52M104 70H77V38H47M104 98H77v21H47"/></g>
    <g class="art-node"><circle cx="46" cy="38" r="5"/><circle cx="46" cy="119" r="5"/><circle cx="274" cy="71" r="5"/><circle cx="274" cy="103" r="5"/></g>`);
}

export function rfArt(index, [signal,noise,material,firstAp,secondAp], lang) {
  const unit = lang === 'ru' ? ['дБм','дБ','ГГц','МГц'] : ['dBm','dB','GHz','MHz'];
  const band24 = lang === 'en' ? '2.4' : '2,4';
  const figures = [
    `<path class="art-fill" d="M137 23h23v87h-23zM173 23h12v87h-12z"/><path class="art-accent" d="M25 64q20-33 39 0t39 0t34 0m48 0q12-18 24 0t24 0t24 0t24 0"/><text x="162" y="128">${material}</text>`,
    `<path class="art-accent" d="M80 107V92m40 15V74m40 33V55m40 52V36"/><path class="art-faint" d="M240 107V20"/><circle class="art-node" cx="202" cy="35" r="6"/><text x="252" y="129" text-anchor="end">−55 ${unit[0]}</text>`,
    `<path class="art-accent" d="M32 44q12-12 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0"/><path class="art-secondary" d="M32 94l10-7 11 10 12-7 14 8 15-5 12 4 14-8 12 7 13-5 12 7 17-11 10 10 12-6 14 5 14-6"/><path class="art-faint" d="M268 45v49m-5-49h10m-10 49h10"/><text x="244" y="37">${signal}</text><text x="244" y="113">${noise}</text><text x="48" y="122">25 ${unit[1]}</text>`,
    `<path class="art-accent" d="M109 37h163m-163 34h121m-121 34h83"/><path class="art-faint" d="M109 37h-14m14 34h-14m14 34h-14"/><text x="65" y="41">${band24} ${unit[2]}</text><text x="65" y="75">5 ${unit[2]}</text><text x="65" y="109">6 ${unit[2]}</text>`,
    `<path class="art-accent" d="M33 106q29 0 40-56h38q12 56 41 56m17 0q25 0 39-56h29q11 56 48 56"/><path class="art-secondary" d="M87 106q27 0 41-73h50q14 73 44 73"/><text x="93" y="123">20 ${unit[3]}</text><text x="157" y="24">40 ${unit[3]}</text>`,
    `<path class="art-accent" d="M35 72q18-37 37 0t37 0t37 0t37 0t37 0t37 0t27-10"/><path class="art-secondary" d="M35 55q21 42 45 0t44 0t44 0t44 0t44 0t29 8"/><ellipse class="art-faint" cx="155" cy="70" rx="74" ry="45"/>`,
    `<path class="art-faint" d="M65 67h190"/><circle class="art-cover" cx="75" cy="67" r="52"/><circle class="art-cover" cx="245" cy="67" r="52"/><circle class="art-node" cx="75" cy="67" r="7"/><circle class="art-node" cx="245" cy="67" r="7"/><rect class="art-fill" x="149" y="49" width="22" height="36" rx="5"/><path class="art-accent" d="M152 96h22l-5-4m5 4-5 4"/><text x="75" y="130">${firstAp}</text><text x="245" y="130">${secondAp}</text>`
  ];
  return art(figures[index]);
}
