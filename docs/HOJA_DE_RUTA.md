# Hoja de ruta de producto completo

- [x] **Etapa 1A**: repositorio aislado, identidad de marca, panel responsive, API local, simulador, escenas, streaming y pruebas.
- [ ] **Etapa 1B**: migrar UI a React/TypeScript, diseño de componentes, pruebas de interacción/e2e, manifiesto PWA y accesibilidad.
- [ ] **Etapa 2**: autenticación y autorización en backend, control de residentes e instaladores, auditoría y base de datos persistente.
- [ ] **Etapa 3**: adaptador Home Assistant desacoplado; descubrimiento de entidades, eventos WebSocket, órdenes REST, reconexión y medición de latencia en un laboratorio separado.
- [ ] **Etapa 4**: cámaras compatibles, persianas/clima/seguridad verificados, escenas configurables, mapeo por habitación y consumo energético real.
- [ ] **Etapa 5**: instalador, perfiles, multiinmueble, copias de seguridad, diagnóstico y despliegue Raspberry Pi con Docker.
- [ ] **Etapa 6**: endurecimiento, pruebas de desconexión, accesibilidad, rendimiento, documentación operativa y piloto comercial con autorización.

## Condiciones antes de conectar cualquier instalación existente
1. Permiso explícito del responsable de la infraestructura.
2. Inventario de integración y cuenta de acceso específica, nunca credenciales de administrador en UI.
3. Entorno de pruebas separado y copias de seguridad verificadas.
4. Implementar roles/permisos del servidor antes de acceso por red.
5. Medir tiempos de respuesta, sincronización, reconexión y riesgos físicos de cada tipo de equipo.

## No hacer en piloto
No tocar HA Father, Casa Valadez, Sentinel ni integraciones en producción. No activar alarmas, cerraduras ni actuadores críticos sin análisis de riesgo y confirmación humana.
