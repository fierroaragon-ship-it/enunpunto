# Home Assistant — adaptador de laboratorio v0.2

Esta entrega incluye un adaptador REAL para leer entidades de Home Assistant por REST, y enviar comandos limitados **solo si se autoriza explícitamente**. No instala ni modifica nada en HA. Requiere Node.js >=20. No hay WebSocket con HA en esta versión: los estados se consultan cada 3 segundos y se envían al navegador por SSE.

## Preparación en la computadora que corre ENUNPUNTO

1. Home Assistant debe estar accesible desde esa computadora por la red local.
2. En Home Assistant, un administrador autorizado crea un token de acceso de larga duración en su perfil, sección Seguridad. **No lo envíes por WhatsApp, Git ni por chats.** La cuenta del token determina sus privilegios.
3. Localiza los IDs de las entidades del laboratorio en **Herramientas para desarrolladores → Estados**. Para empezar, elige una luz de pruebas (`light...`) y un sensor (`binary_sensor...`).
4. En la terminal de VS Code del proyecto, inicia en modo solo lectura:

```bash
export ENUNPUNTO_MODE=ha
export HA_URL='http://IP-DE-RASPBERRY:8123'
export HA_TOKEN='PEGA_EL_TOKEN_SOLO_EN_TU_TERMINAL_LOCAL'
export HA_ENTITY_IDS='light.luz_laboratorio,binary_sensor.puerta_laboratorio'
npm start
```

5. Abre http://127.0.0.1:4173 y comprueba las entidades. Por defecto la interfaz no puede encender, apagar ni cambiar ningún equipo.
6. **Solo después de validar el modo lectura**, Omar podrá activar controles compatibles, en un equipo no crítico, agregando `export HA_ALLOW_CONTROL=true` antes de `npm start`.

Para regresar a la demo sin tocar HA: cierra el proceso con Ctrl+C y ejecuta `unset ENUNPUNTO_MODE HA_URL HA_TOKEN HA_ENTITY_IDS HA_ALLOW_CONTROL && npm start`.

## Seguridad y límites

- ENUNPUNTO sirve solamente en `127.0.0.1`; el adaptador bloquea su exposición directa en LAN. No exponer puertos ni crear reglas de reenvío.
- Sin autenticación multiusuario: **el modo de control es solamente para laboratorio supervisado en la computadora local**, nunca para una vivienda real o despliegue de clientes.
- No usar entidades de cerraduras, alarmas, portones ni equipos críticos; solo se aceptan dominios `light`, `switch`, `cover`, `climate`, `binary_sensor`, `sensor` y se exige lista explícita de entidades.
- Los cambios deben confirmarse observando físicamente el dispositivo. La API puede aceptar una orden sin que el equipo la ejecute.
- Escenas reales deshabilitadas; la sección «Salud de equipos» contiene **datos completamente simulados**, sin correlación con los dispositivos de HA.
- La app consulta `GET /api/states` cada 3 segundos y opcionalmente usa `POST /api/services/{domain}/{service}`; esto no añade configuraciones a Home Assistant.
- El token permanece únicamente en memoria del proceso y no se envía al navegador. No publicar variables de entorno en repositorios ni enviarlas en capturas.
- La lectura se puede hacer con el token en el entorno del proceso. Para un piloto comercial hará falta gestionar secretos, autenticación y autorización reales, TLS y red segura.
- Evitar usar el token de una cuenta administrativa si se dispone de una alternativa de privilegios menores. Home Assistant no ofrece necesariamente un sistema granular de permisos API por cada entidad, por lo que la lista de entidades aquí es una restricción de ENUNPUNTO, no del token en HA.
