# 🍓 Lista de regalos para un baby shower

Aplicación web donde los invitados ven la lista de regalos, reservan el que quieren dar y pasan a la tienda a comprarlo, sin que dos personas regalen lo mismo.

![Lista de regalos con categorías y tarjetas](docs/regalos.jpg)

## El contexto

Este proyecto nació de una necesidad real: organizar los regalos del baby shower de una persona cercana. Las alternativas no servían del todo. Un grupo de WhatsApp termina en regalos repetidos, y un formulario de Google no impide que dos personas elijan lo mismo.

Había además tres condiciones:

- **Costo cero**, porque es para un solo evento.
- **Fácil de usar** para invitados de cualquier edad, desde el celular.
- **Administrable por la familia**, sin tocar código ni aprender una herramienta nueva.

De ahí sale la decisión principal del proyecto: usar **Google Sheets como base de datos**. La familia edita la lista en una hoja de cálculo que ya conoce, y los cambios aparecen en la página en un minuto.

## Qué hace

**Para los invitados**
- Lista con fotos, filtros por categoría y enlace a la tienda de cada regalo.
- Reserva con nombre y apellido; el correo es opcional y recibe una confirmación.
- Dos tipos de regalo: **únicos**, que se bloquean con la primera reserva, y de **cantidad libre**, como los pañales, donde cada persona aporta las unidades que quiera.
- Detalles del evento, cuenta regresiva, mapa y un archivo de calendario que abre la app del teléfono.

**Para quien organiza**
- Panel privado con clave: quién reservó qué, buscador, filtros y descarga a Excel.

| Reserva desde el celular | Panel de organización |
|---|---|
| <img src="docs/reserva-movil.jpg" alt="Formulario de reserva en un celular" width="260"> | <img src="docs/panel.jpg" alt="Panel con el resumen y las reservas por regalo" width="560"> |

<sub>Capturas del modo demostración, con datos de ejemplo.</sub>

## Pruébalo en tu computador

No necesita cuentas ni configuración: el modo demostración usa datos en memoria.

```bash
npm install
npm run dev:demo     # http://localhost:5173
```

El panel está en `/organizacion/`; en este modo la clave es `demo123`.

## Tecnologías

| Parte | Herramienta | Por qué |
|---|---|---|
| Interfaz | TypeScript y Vite, sin framework | La página es pequeña: así el código propio pesa unos 20 KB comprimido |
| Estilos | Tailwind CSS 4 | Colores, fuentes y animaciones salen de variables en un solo archivo |
| Fondo 3D | Three.js | Se descarga después del contenido, para no retrasar la lista |
| Servidor | Google Apps Script | Gratis, con acceso directo a la hoja y al envío de correos |
| Datos | Google Sheets | La familia ya sabe usarla |
| Publicación | Netlify | Se actualiza sola con cada cambio en `main` |
| Pruebas | Vitest | 35 pruebas de reglas de negocio, servicios y cálculos |

## Cómo funciona

```mermaid
flowchart LR
  I[Invitado] --> N[Página en Netlify]
  N -->|lista y reservas| A[Apps Script]
  A <--> S[(Google Sheets)]
  A -->|confirmación| C[Correo]
  O[Organización] -->|clave| P[Panel privado]
  P --> A
```

El código está separado por capas, y cada una conoce sólo a la anterior:

```
src/
├── domain/      Reglas de negocio puras, sin navegador ni red
├── services/    Acceso a datos detrás de interfaces
├── ui/          Componentes, estado y estilos
├── admin/       Panel de organización
├── three/       Fondo 3D
└── config/      Datos del evento y parámetros
apps-script/     Servidor: transporte → servicios → hoja de cálculo
```

La interfaz depende de `GiftRepository`, una interfaz de dos métodos, y no de Google. Por eso el modo demostración funciona igual sin servidor, y cambiar Google Sheets por otra base de datos significa escribir una clase nueva.

## Problemas resueltos

- **Dos invitados reservan lo mismo a la vez.** El servidor toma un bloqueo, vuelve a leer la hoja y recién entonces guarda. Uno reserva y el otro recibe un aviso claro.
- **La conexión se corta justo al reservar.** La reserva pudo haber entrado, así que en lugar de «inténtalo de nuevo» se le pide revisar la lista antes de repetir.
- **El servidor no responde.** La página muestra la última lista guardada en el navegador, con un aviso.
- **Privacidad.** La lista pública entrega sólo cantidades. Los nombres exigen una clave que se valida en el servidor y se bloquea tras varios intentos fallidos.
- **Datos escritos por personas.** Todo texto se escapa antes de mostrarse, y se neutralizan las fórmulas en la hoja y en el Excel.
- **Accesibilidad.** Con «reducir movimiento» activado, las animaciones se vuelven un desvanecido suave y el fondo queda quieto.

## Flujo de trabajo

| Rama | Para qué |
|---|---|
| `main` | Lo que está publicado. Cada fusión aquí despliega en Netlify. |
| `development` | Donde se integran los cambios. No despliega nada. |
| `feat/…`, `fix/…` | Un cambio puntual. Sale de `development` y vuelve a ella. |

```bash
git switch development && git pull
git switch -c feat/mi-cambio          # trabajar y hacer commit
git push -u origin feat/mi-cambio     # abrir el PR hacia development
```

Para publicar se abre un PR de `development` hacia `main`, con todo lo acumulado en una sola versión.

> Las fotos de `public/gift_images` viajan con el código y siguen este flujo. La hoja de regalos no: sus cambios se ven en ~1 minuto.

## Más información

- [Configuración y puesta en marcha](docs/CONFIGURACION.md): servidor en Google, publicación y ajustes frecuentes.

---

Hecho por [MeGaMaX0809](https://github.com/MeGaMaX0809).
