const belts = [
  [
    ['Ubiquiti', 'ubiquiti.svg'],
    ['Hikvision', 'hikvision.svg'],
    ['Home Assistant', 'home-assistant.svg'],
    ['Philips Hue', 'philips-hue.png'],
    ['Control4', 'control4.png'],
    ['Shelly', 'shelly.png'],
    ['Apple Home', 'apple-home.png'],
    ['Google Home', 'google-home.svg'],
    ['Amazon Alexa', 'amazon-alexa.png']
  ],
  [
    ['Zigbee', 'zigbee.png'],
    ['Z-Wave', 'z-wave.png'],
    ['Matter', 'matter.png'],
    ['Thread', 'thread.png'],
    ['Bluetooth', 'bluetooth.svg'],
    ['MQTT', 'mqtt.svg'],
    ['KNX', 'knx.png'],
    ['ONVIF'],
    ['Wi-Fi']
  ]
];

const copy = {
  es: ['Tecnología que conecta', 'Marcas y plataformas', 'Protocolos y conectividad', 'Compatibilidad e integración sujetas a cada proyecto.', 'Pausar animación'],
  en: ['Technology that connects', 'Brands and platforms', 'Protocols and connectivity', 'Compatibility and integration depend on each project.', 'Pause animation'],
  de: ['Technologie, die verbindet', 'Marken und Plattformen', 'Protokolle und Konnektivität', 'Kompatibilität und Integration hängen vom jeweiligen Projekt ab.', 'Animation pausieren'],
  ru: ['Технологии, которые соединяют', 'Бренды и платформы', 'Протоколы и подключение', 'Совместимость и интеграция зависят от конкретного проекта.', 'Приостановить анимацию']
};

const protocolIcons = {
  ONVIF: '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  'Wi-Fi': '<path d="M3 8a14 14 0 0 1 18 0M6 12a9.5 9.5 0 0 1 12 0m-9 4a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r=".75"/>'
};

export const technologyLogos = belts.flat().flatMap(([, file]) => file ? [file] : []);

function logoList(items, label, duplicate = false) {
  return `<ul class="technology-belt-list"${duplicate ? ' aria-hidden="true"' : ` role="list" aria-label="${label}"`}>
    ${items.map(([name, file]) => `<li class="technology-belt-item${file === 'matter.png' ? ' technology-belt-item-dark' : ''}">${file
      ? `<img src="/commercial/technology/${file}" alt="${duplicate ? '' : name}" decoding="async" draggable="false">`
      : `<span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${protocolIcons[name]}</svg>${name}</span>`}</li>`).join('')}
  </ul>`;
}

export function technologyBelts(lang) {
  const [title, brands, protocols, note, pause] = copy[lang];
  return `<section class="technology-belts" aria-labelledby="technology-belts-title"><div class="wrap">
    <h2 id="technology-belts-title">${title}</h2>
    <input type="checkbox" class="technology-belt-pause" id="technology-belt-pause">
    <label for="technology-belt-pause">${pause}</label>
    ${[brands, protocols].map((label, index) => `<div class="technology-belt"><div class="technology-belt-track">
      ${logoList(belts[index], label)}${logoList(belts[index], label, true)}
    </div></div>`).join('')}
    <p>${note}</p>
  </div></section>`;
}
