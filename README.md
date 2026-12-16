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

### Desarrollo local con Next.js

La entrada de Next.js sirve la misma web comercial en `/`, `/en`, `/de` y
`/ru`. Las páginas de servicios existentes conservan sus rutas y `/es`
redirige a `/`. Para ejecutar la aplicación completa, usa `npm ci` y
`npm run web:dev` (http://localhost:3000).

La portada comercial está disponible en cuatro idiomas y cada idioma tiene
siete páginas de soluciones. Por ejemplo, `/soluciones/ingenieria-wifi`,
`/en/wifi-engineering`, `/de/wlan-planung` y `/ru/proektirovanie-wifi`.
El selector de idiomas abre la página equivalente. Las capturas de Home,
Residence y Central muestran los demos locales con datos simulados. El mapa
del globo usa datos de costas de Natural Earth.

### Cloudflare Pages

El destino es la cuenta de Omar (Fierroomar@gmail.com) con acceso delegado
de FIKAMI. Usar Direct Upload, sin conectar otro proveedor. El proyecto
original de FIKAMI en enunpunto.pages.dev permanece intacto como respaldo.

#### Primera publicación

1. Verificar que la sesión permite listar Pages en la cuenta indicada abajo
   y administrar la zona enunpunto.com. Ante un 403, detener la publicación.
   Guardar las credenciales fuera de Git. Revisar los registros web y
   conservar MX, TXT (SPF y DKIM), destinos y reglas de Email Routing.
2. Si no existe, crear el proyecto en esa cuenta con
   `wrangler pages project create enunpunto --production-branch main`
   después de exportar el identificador de cuenta indicado abajo. Comprobar
   el subdominio asignado por Pages. Habilitar Web Analytics de Pages en
   el proyecto nuevo y publicar con el procedimiento siguiente.
3. En Custom domains del nuevo proyecto, asociar enunpunto.com y
   www.enunpunto.com. Usar el destino asignado al nuevo proyecto para
   ambos CNAME con proxy. No reemplazar registros de correo.
4. Verificar certificados activos y activar Always Use HTTPS en la zona.
   En Single Redirects añadir la regla de [www](docs/cloudflare-www.json)
   a la fase `http_request_dynamic_redirect` sin reemplazar otras reglas.
   Conservar la ruta y la cadena de consulta.
5. Verificar que `curl -I 'https://www.enunpunto.com/en?test=1'` devuelve
   301 a `https://enunpunto.com/en?test=1`. Probar también HTTP, portada,
   idiomas, sitemap, robots, botones, animaciones y descarga del formulario
   en escritorio y móvil. Comparar los registros de correo y comprobar
   que la regla de miguel sigue activa.

#### Publicaciones desde main

Desde P15 con Node.js 22.18+ y Wrangler 4, después del push normal a main,
ejecutar en una terminal autenticada de FIKAMI. El formulario prepara el
archivo en el navegador. Mantener sin definir CONTACT_EMAIL y
ENUNPUNTO_CONTACT_EMAIL como en la portada original salvo autorización
para habilitar el cliente de correo.

```sh
(
  set -e
  export CLOUDFLARE_ACCOUNT_ID=fda140f9a31266f8494980e2445e4402
  test "$(git branch --show-current)" = main
  test -z "$(git status --porcelain)"
  git fetch origin main
  test "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)"
  wrangler pages project list
  npm ci
  npm test
  ENUNPUNTO_SITE_ORIGIN=https://enunpunto.com node scripts/cloudflare-export.mjs
  wrangler pages deploy out --project-name enunpunto --branch main --commit-hash "$(git rev-parse HEAD)"
)
```

La exportación combina Next.js y el renderizador comercial en out.
Comprobar que las canónicas, alternantes, sitemap y robots usan el dominio
definitivo. Repetir las pruebas del paso 5 tras cada publicación.
