# Arquitectura ENUNPUNTO

## Principio
ENUNPUNTO es interfaz y capa de aplicación para residentes. Home Assistant es el motor de dispositivos, entidades, integraciones y automatizaciones. El administrador/instalador conserva Home Assistant para configuración profunda. Sentinel, si se utiliza, es una supervisión independiente.

## Fase 1 implementada
`Navegador -> servidor HTTP local ENUNPUNTO -> DemoHome en memoria -> eventos SSE -> Navegador`

Componentes:
- `public/index.html`, `public/style.css`, `public/app.js`: interfaz sin dependencias externas para demostrar offline.
- `src/server.js`: API REST, SSE, servicio de archivos estáticos y límites de solicitud.
- `src/home.js`: modelo de datos, comandos validados y escenas en memoria.
- `tests/home.test.js`: invariantes básicos de la simulación.

## Diseño objetivo
`PWA React/TypeScript -> ENUNPUNTO Core (autenticación + autorización + auditoría) -> adaptador de Home Assistant (REST/WebSocket) -> Home Assistant -> dispositivos`

Módulos futuros: persistencia local (SQLite), múltiples viviendas, perfiles residente/instalador, mapeo de entidades, conexión OAuth/Home Assistant apropiada, monitor de reconexión, comandos confirmados por estado real, auditoría, entrega en Docker/Raspberry Pi, PWA offline limitada, cámara con autenticación, acceso remoto por canal seguro.

## Contratos de API fase 1
- `GET /api/v1/home` — snapshot del simulador.
- `GET /api/v1/events` — eventos SSE `home` con snapshot completo.
- `PATCH /api/v1/devices/:id` — `{ "on": true }`, `{ "brightness": 70 }`, `{ "position": 40 }` o `{ "target": 23 }`, según el dispositivo.
- `POST /api/v1/scenes/run` — `{ "id": "noche" }`.

**Estos endpoints de prueba no pueden usarse todavía en un entorno residencial real**: falta autenticación, autorización y controles de seguridad propios de producción.

## Recomendación de implementación
Mantener la API y el modelo de dominio desacoplados de la UI para migrar la capa de presentación a React/TypeScript sin cambiar el contrato. Nunca almacenar tokens de Home Assistant en el navegador. El adaptador usará cuentas y alcances adecuados, red local segura y revisión explícita de acciones sensibles.
