# Administración de Enunpunto

La web estática se publica en Pages de Omar, proyecto enunpunto. El Worker
enunpunto-contact solo atiende https://enunpunto.com/api/contact. No hay cuentas
de visitantes ni sesiones de aplicación. Las vistas de desarrollo de Home,
Residence y Central no deben desplegarse como servidores. Mantener el respaldo
de FIKAMI hasta la aceptación.

## Contacto

El widget administrado de Turnstile usa la acción contact. Su identificador
público se encuentra en commercial/page.mjs y components/contact-form.tsx.
La clave privada TURNSTILE_SECRET solo se configura en el Worker mediante
Cloudflare Secrets. Para rotarla usar la entrada interactiva de
`wrangler secret put TURNSTILE_SECRET --config worker/wrangler.jsonc`.
Nunca incluir valores en argumentos, capturas, logs, Git ni variables públicas.
La credencial de administración delegada está en el Llavero de macOS como
ENUNPUNTO Management. Wrangler usa la sesión de FIKAMI y la cuenta de Omar.

Para cambios en el servidor ejecutar desde main limpio tras las pruebas
`wrangler deploy --config worker/wrangler.jsonc`. Revisar que los enlaces MAIL
y LIMIT estén presentes y el secreto configurado. La ruta de producción
requiere JSON, origen exacto, consentimiento, tipos y longitudes válidos y
verificación Siteverify con hostname y acción. No se permite CORS externo.
MAIL permite únicamente fierroaragon@gmail.com y fierroomar@gmail.com.
Cada solicitud nueva tiene dos entregas independientes con clave (id, recipient).
Para migrar la versión 0abed54 aplicar una sola vez migrate-recipients.sql,
publicar el Worker nuevo y después aplicar schema.sql para activar enqueue_omar.
El historial anterior corresponde exclusivamente al primer destino. Remitente fijo y Reply-To del cliente validado.
202 confirma persistencia en D1 enunpunto-contact. El trigger crea la entrega
y suma saved en la misma transacción. El Worker intenta enviar de inmediato.
Cada cinco minutos revisa pendientes, con hasta cinco intentos totales.
sent significa aceptación del proveedor. Revisar el buzón para confirmar
recepción. Revisar failed y uncertain en deliveries antes de reenviar.
La vista funnel agrega por día UTC, idioma y servicio. El abandono estimado
es inicios menos guardados, limitado a cero. Los cambios de tema o día
y el bloqueo de eventos pueden alterar la estimación.

LIMIT usa Durable Objects SQLite para diez intentos por IP por minuto
y un límite separado de 40 eventos. D1 evita solicitudes repetidas durante
diez minutos con una huella de correo, servicio, nota, teléfono y devolución.
La cuota gratuita puede
agotarse. No activar facturación automática ni registrar el cuerpo de la solicitud.
El sitio aplica CSP con hashes para scripts estáticos, protección de marcos,
permisos restringidos y HSTS por un día sin preload ni subdominios.
Comprobar consola, navegación, encabezados, rechazos 400/403/405 y envío
real tras cada cambio. Si falla, restaurar la última versión estable desde
Pages y, por separado, la versión compatible del Worker.

## Textos pendientes

Los tres borradores en commercial/legal.mjs se sirven con noindex y sin
sitemap. Antes de aprobarlos Omar debe confirmar nombre legal, domicilio,
contacto ARCO, conservación y eliminación de correo y respaldos, encargados,
transferencias y condiciones efectivas. Revisar también las páginas anteriores
/privacy y /es/privacidad. Tras la aprobación actualizar fecha y metadatos,
retirar la marca de borrador y agregar al sitemap las versiones aprobadas.

Referencias oficiales consultadas el 16 de diciembre de 2026
* [LFPDPPP, capítulos II a IV](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf)
* [Ley Federal de Protección al Consumidor](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf)
* [Validación en servidor](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
* [Web Analytics de Pages](https://developers.cloudflare.com/pages/how-to/web-analytics/)

## Web Analytics

Pendiente de decisión de Omar. Desde su cuenta entrar en Workers & Pages,
enunpunto, Metrics y Web Analytics. Revisar las condiciones de tratamiento y
actualizar los avisos antes de activar. Habilitar la integración de Pages,
volver a desplegar y comprobar un solo beacon en la web y visitas en el panel.
No ampliar permisos del token, instalar otras etiquetas ni tocar otros sitios.

## Revisión de entrega

Los formularios piden nombre, correo, tema y consentimiento. La nota breve
es opcional. Turnstile se carga al marcar la autorización y se valida con
Siteverify en el Worker. Las pruebas de tests/contact-worker.test.js simulan
Cloudflare y el correo. Para acreditar la entrega real comprobar en Gmail
una sola consulta con asunto «Consulta ENUNPUNTO» y, por separado, un mensaje
externo dirigido a miguel@enunpunto.com. No usar datos reales de proyectos.
Mantener la excepción ACME en la redirección de www para que Pages pueda
validar y renovar el certificado.

Omar debe aprobar también el alcance de la confidencialidad reforzada, las
personas con acceso, los canales privados para documentación y el procedimiento
para acordar confidencialidad por proyecto. No solicitar planos ni contraseñas
mediante la web. Los borradores no sustituyen esa aprobación.
