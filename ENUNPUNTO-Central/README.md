# ENUNPUNTO Central
Panel independiente de administración residencial, exclusivamente local. Conserva el logotipo original y la paleta de ENUNPUNTO. Sin dependencias externas ni integración con Home Assistant.

Requiere Node.js 20 o superior.

```sh
cd "/Users/new/Desktop/ENUNPUNTO 3/ENUNPUNTO-Central"
npm run check
npm test
npm start
```

Abrir http://localhost:4174. El servidor escucha únicamente en 127.0.0.1, puerto 4174. Home y Residence mantienen sus archivos y servidor propios.

Incluye cuatro clientes, seis residencias, estados de conexión, advertencias, búsqueda por cliente/residencia/ciudad, filtros, fichas y seguimiento de incidencias. Todos los datos, nombres, contactos, tiempos y mediciones son ficticios; los correos usan example.test. El seguimiento se conserva solo en memoria del navegador y se reinicia al recargar o pulsar Reiniciar demo. No hay autenticación ni persistencia: es un demostrador local. No se realizan solicitudes de red desde la aplicación ni comandos a dispositivos. No se publica nada.

## Expediente técnico de Casa Valadez
Desde Vista general o Residencias, pulsar Casa Valadez o Ver detalle. Se abre una pantalla con 159 dispositivos sintéticos (118 luces, 16 persianas, 25 multimedia) distribuidos en tres pisos y seis zonas. Las tarjetas de zona y los filtros permiten explorar el inventario y abrir fichas técnicas individuales.

El escenario tiene fecha de corte fija del 1 de noviembre de 2026: servidor en línea, 158 dispositivos disponibles, una falla y una advertencia con incidencias asociadas. El estado de conexión se distingue de la salud. Incluye instalación, garantías ficticias (25 vencidas), mantenimiento histórico y próximo, e hipótesis de diagnóstico. Ninguno de estos datos procede de Home, Residence o Home Assistant. Los cambios de seguimiento afectan solo a la sesión; reiniciar demo restablece el escenario.
