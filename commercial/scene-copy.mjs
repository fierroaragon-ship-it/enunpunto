export const sceneCopy = {
  es: {
    labels: ['Accesos y seguridad', 'Entretenimiento'],
    access: ['Modo hogar', 'Cerrado · perímetro activo', 'Entrada habilitada', 'Modo hogar', 'Cerrado · modo noche', 'Cerrado · modo vacaciones'],
    media: ['Música suave', 'Apagado', 'Música ambiental', 'Pantalla y audio activos', 'Apagado', 'Apagado'],
    changes: [
      'Entra luz natural, se abren las persianas y empieza la música suave.',
      'Bajan las persianas, entra el clima de ahorro y se activan los controles de perímetro.',
      'La entrada queda habilitada, vuelve el clima de confort y se enciende la sala.',
      'La pantalla y el audio se activan. Las persianas bajan y la luz se atenúa.',
      'Se cierran los accesos y queda una luz baja para orientarse.',
      'El perímetro queda activo. La iluminación simula presencia y el clima queda en ahorro.'
    ],
    incident: {
      trigger: 'Simular caída o percance',
      title: 'Posible caída o percance',
      detection: 'Una cámara o un sensor compatible puede señalar un evento que requiere revisión, según la configuración del sistema.',
      alert: 'Ejemplo de aviso a contactos autorizados',
      message: 'Posible percance en el pasillo. Verifica cómo está la persona.',
      disclaimer: 'Demostración ilustrativa. No se envía ningún aviso real. No es una función médica ni garantiza detectar caídas o prestar vigilancia 24/7.'
    }
  },
  en: {
    labels: ['Access and security', 'Entertainment'],
    access: ['Home mode', 'Locked · perimeter armed', 'Entry enabled', 'Home mode', 'Locked · night mode', 'Locked · vacation mode'],
    media: ['Soft music', 'Off', 'Background music', 'Screen and audio on', 'Off', 'Off'],
    changes: [
      'Daylight comes in, the blinds open and soft music starts.',
      'The blinds lower, climate switches to energy saving and perimeter controls activate.',
      'Entry is enabled, comfort climate resumes and the living room lights up.',
      'The screen and audio turn on. The blinds lower and the lights dim.',
      'Access is secured and a low light stays on for orientation.',
      'The perimeter remains active. Lighting simulates occupancy and climate stays in energy-saving mode.'
    ],
    incident: {
      trigger: 'Simulate a fall or incident',
      title: 'Possible fall or incident',
      detection: 'A compatible camera or sensor can flag an event for review, depending on the system configuration.',
      alert: 'Example alert for authorized contacts',
      message: 'Possible incident in the hallway. Please check on the person.',
      disclaimer: 'Illustrative simulation. No real alert is sent. This is not a medical feature and does not guarantee fall detection or 24/7 monitoring.'
    }
  },
  de: {
    labels: ['Zugang und Sicherheit', 'Unterhaltung'],
    access: ['Anwesenheitsmodus', 'Verriegelt · Außenbereich gesichert', 'Zugang freigegeben', 'Anwesenheitsmodus', 'Verriegelt · Nachtmodus', 'Verriegelt · Urlaubsmodus'],
    media: ['Leise Musik', 'Aus', 'Hintergrundmusik', 'Bildschirm und Ton an', 'Aus', 'Aus'],
    changes: [
      'Tageslicht fällt ein, die Beschattung öffnet sich und leise Musik beginnt.',
      'Die Beschattung fährt herunter, das Raumklima wechselt in den Sparmodus und der Außenbereich wird gesichert.',
      'Der Zugang wird freigegeben, die Komforttemperatur kehrt zurück und das Wohnzimmer wird beleuchtet.',
      'Bildschirm und Ton gehen an. Die Beschattung fährt herunter und das Licht wird gedimmt.',
      'Die Zugänge werden verriegelt und ein gedimmtes Orientierungslicht bleibt an.',
      'Der Außenbereich bleibt gesichert. Die Beleuchtung simuliert Anwesenheit und das Raumklima bleibt im Sparmodus.'
    ],
    incident: {
      trigger: 'Sturz oder Vorfall simulieren',
      title: 'Möglicher Sturz oder Vorfall',
      detection: 'Eine kompatible Kamera oder ein Sensor kann je nach Systemkonfiguration auf ein Ereignis hinweisen, das überprüft werden sollte.',
      alert: 'Beispielmeldung an berechtigte Kontakte',
      message: 'Möglicher Vorfall im Flur. Bitte nach der Person sehen.',
      disclaimer: 'Anschauliche Simulation. Es wird keine echte Meldung gesendet. Dies ist keine medizinische Funktion und garantiert weder Sturzerkennung noch Rund-um-die-Uhr-Überwachung.'
    }
  },
  ru: {
    labels: ['Доступ и безопасность', 'Развлечения'],
    access: ['Режим «Дома»', 'Заперто · охрана периметра', 'Вход разрешён', 'Режим «Дома»', 'Заперто · ночной режим', 'Заперто · отпускной режим'],
    media: ['Тихая музыка', 'Выключено', 'Фоновая музыка', 'Экран и звук включены', 'Выключено', 'Выключено'],
    changes: [
      'Шторы открываются, в комнату попадает дневной свет и включается тихая музыка.',
      'Шторы опускаются, климат переходит в экономичный режим и включается охрана периметра.',
      'Вход разрешён, восстанавливается комфортная температура и включается свет в гостиной.',
      'Включаются экран и звук. Шторы опускаются, свет приглушается.',
      'Вход запирается, а мягкая подсветка помогает ориентироваться.',
      'Периметр под охраной. Освещение имитирует присутствие, климат остаётся в экономичном режиме.'
    ],
    incident: {
      trigger: 'Смоделировать падение или происшествие',
      title: 'Возможное падение или происшествие',
      detection: 'Совместимая камера или датчик могут отметить событие для проверки в зависимости от настроек системы.',
      alert: 'Пример уведомления уполномоченным контактам',
      message: 'Возможное происшествие в коридоре. Проверьте, как человек себя чувствует.',
      disclaimer: 'Иллюстративная симуляция. Настоящие уведомления не отправляются. Это не медицинская функция и не гарантия обнаружения падений или круглосуточного наблюдения.'
    }
  }
};
