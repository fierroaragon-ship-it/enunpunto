# ENUNPUNTO HOME

**Fase 0.2 — Base UX con adaptador real opcional de Home Assistant para laboratorio**

Interfaz residencial responsive con la identidad ENUNPUNTO, simulación de dispositivos, escenas, API local y eventos en tiempo real. **Por defecto sigue en modo demo.** Opcionalmente se conecta a una instalación autorizada de Home Assistant en modo solo lectura.

## Requisitos
- Node.js >=20
- Navegador moderno
- Sin instalación de dependencias, cuentas, APIs externas ni Internet.

## Inicio
```bash
npm start
```
Abrir **http://127.0.0.1:4173**. Para desarrollo: `npm run dev`.

## Pruebas
```bash
npm test
npm run check
```

## Qué funciona ahora
- Panel principal responsive con marca y colores aprobados.
- Nueva vista **Salud de equipos** con estados simulados, advertencias, fichas técnicas, fechas de instalación, garantía, número de serie e incidencias.
- Navegación por habitaciones, iluminación, clima/persianas, escenas, seguridad, sistema.
- Encender y apagar dispositivos simulados; variar brillo, apertura y temperatura objetivo.
- Escenas Bienvenida, Modo noche, Salir de casa, Cine en casa.
- Sincronización automática de varias pestañas vía Server-Sent Events (SSE).
- Validaciones de entrada y controles de solo lectura para sensores.
- Funcionamiento local sin servicios externos.

## Adaptador real opcional
Lee **docs/CONEXION_HOME_ASSISTANT.md** antes de conectar el laboratorio. No existe conexión automática ni se requiere token para usar la demo.

## Límites explícitos de fase 1
- Los datos de control se reinician al reiniciar el proceso. La información de salud es un conjunto fijo de ejemplos ficticios; no hay persistencia ni predicción real de fallos.
- No hay acceso remoto, inicio de sesión, multiusuario ni multiinmueble.
- El modo demo no controla equipos reales. En modo HA, se pueden enviar órdenes limitadas a equipos explícitamente autorizados, si se activa `HA_ALLOW_CONTROL=true`. El acceso es local y no apto para producción.
- No es seguro exponer este servidor a Internet ni a una red LAN sin introducir autenticación, autorización, TLS y protección contra CSRF.
- No equivale a versión comercial lista para producción.

## Seguridad
Por defecto el servidor solo escucha en `127.0.0.1`. Habilitar acceso LAN con `ENUNPUNTO_ALLOW_LAN=1` se reserva exclusivamente para entornos aislados de laboratorio; **no se recomienda hasta implementar permisos reales y HTTPS**.

## Arquitectura y siguientes etapas
Ver `docs/ARQUITECTURA.md` y `docs/HOJA_DE_RUTA.md`.


## v0.3 — ENUNPUNTO Residence

Nueva sección **Residence** basada exclusivamente en el caso de referencia Valadez. Usa 159 entidades *sintéticas* (118 luces, 16 persianas, 25 multimedia), filtros por piso/zona, espacio, disponibilidad y ubicación, más inventario paginado. **No conecta con Casa Valadez.** Ver `docs/RESIDENCE.md`. El adaptador HA v0.2 permanece sin cambios.

## Web comercial

Desde la raíz de P15, ejecuta `node commercial/server.mjs` y abre
http://127.0.0.1:4175. Las rutas son `/` (ES), `/en`, `/de` y `/ru`.
El servidor comercial es independiente del servidor de Home/Residence (4173)
y de Central (4174). Usa Node.js 20+ y no requiere dependencias.

Configura `ENUNPUNTO_SITE_PORT` si necesitas otro puerto. Cuando esté confirmado
el dominio público, configura `ENUNPUNTO_SITE_ORIGIN` para habilitar canónicas,
hreflang y sitemap. Sin dominio configurado, la vista local indica no indexar.
Para alojar el servidor, colócalo detrás de un proxy HTTPS que pueda llegar a su
interfaz local.

El formulario prepara un archivo de consulta descargable en el navegador. Al
configurar `ENUNPUNTO_CONTACT_EMAIL` con el correo comercial autorizado, también
ofrece abrir la consulta en el cliente de correo. El sitio no almacena ni envía
datos del formulario por su cuenta.

### Aplicación web de GitHub y Vercel

La entrada de Next.js sirve la misma web comercial en `/`, `/en`, `/de` y
`/ru`. Las páginas de servicios existentes conservan sus rutas y `/es`
redirige a `/`. Para ejecutar la aplicación completa, usa `npm ci` y
`npm run web:dev` (http://localhost:3000). Para producción usa
`npm run build` y `npm run web:start`.

En Vercel se puede reutilizar `NEXT_PUBLIC_SITE_URL` para el dominio principal
y `CONTACT_EMAIL` para el destinatario comercial. Si no hay dominio
configurado, el sitio de producción en Vercel toma su dominio de producción.

La portada comercial está disponible en cuatro idiomas y cada idioma tiene
siete páginas de soluciones. Por ejemplo, `/soluciones/ingenieria-wifi`,
`/en/wifi-engineering`, `/de/wlan-planung` y `/ru/proektirovanie-wifi`.
El selector de idiomas abre la página equivalente. Las capturas de Home,
Residence y Central muestran los demos locales con datos simulados. El mapa
del globo usa datos de costas de Natural Earth.

### Cloudflare Pages

El sitio comercial completo se publica como archivos estáticos. Next.js
exporta las páginas anteriores y el mismo renderizador comercial genera
las cuatro versiones de cada página actual. El formulario sigue preparando
la consulta en el navegador. Para habilitar la opción de correo, proporciona
`CONTACT_EMAIL` en el entorno de compilación con el destinatario autorizado.

Con Node.js 22.18 o superior, ejecuta desde P15:

```sh
ENUNPUNTO_SITE_ORIGIN=https://enunpunto.pages.dev node scripts/cloudflare-export.mjs
wrangler pages deploy out --project-name enunpunto --branch main --commit-hash "$(git rev-parse HEAD)"
```

La exportación usa el origen de Pages en canónicas, alternantes, sitemap y
robots. Las rutas anteriores redirigen al contenido vigente. Vercel conserva
la web de respaldo con `X-Robots-Tag: noindex, follow`.

En Cloudflare Pages, habilita el beacon de ENUNPUNTO en **Metrics > Web
Analytics** y vuelve a desplegar. La integración de Pages inserta el beacon
sin agregarlo al repositorio.
