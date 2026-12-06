# ENUNPUNTO Residence — referencia Casa Valadez (v0.3)

## Alcance
- **Solo existe un caso real de referencia:** Casa Valadez. No extrapolamos inventarios ni propiedades de otras residencias.
- Modo Residence del **mismo producto** (no una segunda aplicación ni una edición comercial distinta).
- Se conserva el adaptador de Home Assistant v0.2 sin modificaciones de funcionamiento.
- El nuevo endpoint `GET /api/v1/residence/reference` expone **datos sintéticos** y NO contacta a Casa Valadez.
- El origen de los conteos históricos es la conversación del proyecto: 118 entidades de iluminación, 16 persianas, 25 multimedia; total 159. 100 asignadas, 59 sin asignar. No interpretarlos como inventario actual ni como equipos físicos únicos.
- Las áreas, habitaciones, nombres individuales y disponibilidad de esta versión se **inventaron exclusivamente para pruebas visuales y de filtros** y se señalan como tales.

## Qué hace la UX
- Zonas y espacios jerárquicos, filtro por zona, búsqueda, tipo, asignación y disponibilidad; inventario paginado.
- Lectura y navegación; **nunca envía comandos** desde el explorador Residence.
- Escala para 159 registros sintéticos y permite adaptar plantillas en `src/residence.js`.

## Qué NO hace
- No descubre ni importa pisos o áreas desde HA; tampoco infiere la topología Control4.
- No muestra el estado actual de Casa Valadez, ni 159 entidades reales.
- No diagnostica fallas ni realiza predicciones; los estados del inventario son ficticios.
- No escribe información a Home Assistant, Control4, routers ni Raspberry.

## Próxima validación de Omar
- Exportar un inventario saneado de áreas, dispositivos y entidades desde el laboratorio autorizado.
- Diseñar importación configurable; identificar alias, duplicados y entidades no asignadas.
- Comparar latencia y estados de v0.2 con el laboratorio, antes de ampliar control.
