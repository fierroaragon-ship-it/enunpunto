export const documents = {
  'aviso-de-privacidad': ['Aviso de privacidad', [
    ['Quién atiende tu consulta','ENUNPUNTO es el nombre comercial del servicio. Están pendientes de confirmación el nombre legal y domicilio del responsable y el canal definitivo de privacidad. Mientras tanto, puedes escribir a miguel@enunpunto.com.'],
    ['Información mínima de contacto','Solicitamos únicamente un nombre de contacto, correo electrónico y el tema general para dirigir y responder tu consulta. Puedes añadir una nota breve y un teléfono opcional, necesario si solicitas una llamada. El formulario exige tu autorización para responderte y una comprobación contra envíos automatizados. No se solicita consentimiento para publicidad.'],
    ['Confidencialidad reforzada','En consultas de particulares, residencias privadas y hoteles, evita identificar a propietarios, huéspedes, personal o terceros. No incluyas direcciones precisas, imágenes, datos de salud, información de instalaciones ni detalles técnicos. La autorización para responder no permite publicar información ni fotografías.'],
    ['Intercambio privado','Los planos, contraseñas, documentos delicados y datos de acceso quedan fuera del sitio y del correo de contacto. Si el proyecto requiere alguno de ellos, acuerda previamente un canal privado, los destinatarios autorizados y las condiciones de protección. Cuando corresponda, se deberá formalizar un acuerdo específico de confidencialidad antes del intercambio.'],
    ['Seguridad y proveedores','Cloudflare aloja la web, procesa datos de conexión como IP y navegador, verifica el tráfico con Turnstile y gestiona el correo. Google presta el servicio de Gmail al equipo que recibe las consultas. Estos servicios pueden procesar datos fuera de México. Deben confirmarse los encargados, las condiciones de tratamiento y las transferencias aplicables antes de cerrar este aviso.'],
    ['Analítica','Usamos Google Analytics 4 mediante Cloudflare Zaraz para medir visitas, interacciones y solicitudes guardadas. Zaraz procesa datos como la página, el sitio de procedencia, características del navegador e identificadores de sesión. El evento de solicitud no incluye los campos del formulario. Puedes consultar la política de cookies para conocer los controles disponibles.'],
    ['Conservación','Guardamos la consulta, el idioma, la autorización y el estado de la notificación en Cloudflare D1 para atenderte y reintentar avisos fallidos. El control de frecuencia conserva identificadores derivados durante un minuto y el de duplicados durante diez minutos. Si descargas una copia, se guarda en tu dispositivo. La consulta enviada permanece en el buzón del equipo. Falta confirmar el plazo de conservación y el procedimiento de eliminación en D1, correo y respaldos.'],
    ['Tus derechos','Para acceder, rectificar, cancelar u oponerte al tratamiento (ARCO), revocar tu consentimiento o limitar el uso o divulgación, escribe a miguel@enunpunto.com. Indica tu nombre, medio de respuesta, datos involucrados y petición. Para rectificar, explica el cambio y el sustento. Te indicaremos cómo acreditar identidad o representación de forma segura. No adjuntes documentos sensibles al primer mensaje. Atenderemos la solicitud conforme a los plazos y excepciones legales.'],
    ['Cambios','Consulta la fecha de esta página para identificar actualizaciones. Los cambios que requieran un nuevo consentimiento se comunicarán antes del nuevo tratamiento.']
  ]],
  'terminos-y-condiciones': ['Términos y condiciones', [
    ['Alcance','Este sitio presenta servicios de ingeniería de redes y Wi-Fi, automatización, soporte y cuidado de inmuebles. Las demostraciones, imágenes y ejemplos son ilustrativos. Enviar una consulta no contrata servicios ni confirma precio, cobertura o disponibilidad. El alcance, las condiciones y los entregables se acuerdan para cada proyecto.'],
    ['Uso responsable','Proporciona información veraz que puedas compartir. No envíes datos de terceros sin autorización ni uses el sitio para distribuir código dañino, suplantar personas o interferir con el servicio.'],
    ['Confidencialidad de los proyectos','Las consultas de particulares, residencias privadas y hoteles requieren especial reserva. Queda prohibido divulgar información, fotografías o grabaciones sin autorización previa y específica de quien pueda otorgarla, salvo obligación legal. La reserva abarca identidades, ubicaciones, instalaciones, configuraciones y documentación técnica. La autorización de contacto no autoriza su uso en publicidad, portafolios ni redes sociales.'],
    ['Documentación y accesos','El formulario solo sirve para establecer contacto. No envíes planos, contraseñas o documentos delicados por este sitio ni por correo ordinario. Para un proyecto que los requiera, las partes deberán acordar un canal privado, el alcance del acceso y las personas autorizadas. Cuando corresponda, se firmará un acuerdo de confidencialidad específico antes de compartir información.'],
    ['Propiedad intelectual','Los textos, imágenes, marcas, diseños y programas pertenecen a sus respectivos titulares. El acceso al sitio no transmite derechos. Para reutilizar materiales se requiere autorización cuando la ley no permita el uso directamente.'],
    ['Responsabilidad','Las recomendaciones generales no sustituyen la evaluación del inmueble. Las páginas externas se rigen por sus propias condiciones. Ninguna disposición excluye la responsabilidad legal del proveedor ni limita derechos irrenunciables de las personas consumidoras en México.'],
    ['Contacto','Para dudas sobre estos términos escribe a miguel@enunpunto.com. Falta confirmar la identidad y el domicilio del prestador.']
  ]],
  cookies: ['Cookies y almacenamiento local', [
    ['Preferencias','Algunas páginas guardan en este navegador la preferencia de sonido o el idioma. Puedes borrar estos datos en la configuración del sitio. Se restablecerán las preferencias.'],
    ['Seguridad','Cloudflare puede usar cookies técnicas y señales del dispositivo para proteger la conexión. Turnstile verifica el navegador en las páginas de contacto. Bloquear sus scripts o el almacenamiento necesario puede impedir el envío. Puedes escribir directamente a miguel@enunpunto.com.'],
    ['Google Analytics 4','Cloudflare Zaraz carga la analítica al visitar el sitio. Puede usar cf_zaraz_client para distinguir navegadores, cfzs_google-analytics_v4 para la sesión y cfz_google-analytics_v4 para relacionar visitas e interacciones.'],
    ['Tus opciones','No hay un selector de consentimiento analítico previo en el sitio. La casilla de contacto solo autoriza la atención de tu consulta y activa Turnstile. Puedes bloquear o borrar las cookies en tu navegador. Borrarlas no impide que se creen en una visita posterior ni detiene por sí solo la medición.'],
    ['Medición','Además de la analítica de Google, contamos visitas al formulario, inicios, solicitudes, errores y clics de contacto por día, idioma y servicio sin guardar datos personales en estas métricas. Si eliges WhatsApp se abrirá el servicio externo con el tema seleccionado.']
  ]]
};

export function legalPage(slug,origin){
  const [title,sections]=documents[slug];
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,follow"><link rel="canonical" href="${origin}/${slug}">
  <link rel="icon" href="/icons/favicon.svg"><title>${title} | ENUNPUNTO</title><link rel="stylesheet" href="/commercial/site.css"></head>
  <body><main class="wrap section legal"><a href="/">← ENUNPUNTO</a>
  <p class="eyebrow">Borrador para revisión · 17 de diciembre de 2026</p><h1>${title}</h1>
  ${sections.map(([heading,text])=>`<section><h2>${heading}</h2><p>${text}</p></section>`).join('')}
  <nav>${Object.entries(documents).map(([path,[name]])=>`<a href="/${path}">${name}</a>`).join(' · ')}</nav></main></body></html>`;
}
