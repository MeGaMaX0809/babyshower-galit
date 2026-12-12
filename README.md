# 🍓 Baby Shower · El jardín de Galit

Plataforma web gratuita para que los invitados vean la lista de regalos y reserven uno, sin que se repitan.

| Capa | Tecnología | Costo |
|---|---|---|
| Frontend | Vite + TypeScript + Tailwind CSS v4 + Three.js | Gratis |
| Hosting | Netlify o Cloudflare Pages (CDN global) | Gratis |
| Base de datos | Google Sheets | Gratis |
| API + correos | Google Apps Script (Web App + MailApp) | Gratis (~100 correos/día) |

---

## 1. Correr en local

```bash
npm install
npm run dev        # http://localhost:5173 (modo demostración si no hay VITE_API_URL)
npm test           # pruebas del dominio
npm run build      # genera dist/
```

### Flujo de trabajo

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

## 2. Configurar el backend (Google Sheets + Apps Script)

1. Crea una hoja nueva en [sheets.new](https://sheets.new) llamada, por ejemplo, *Baby Shower Galit*.
2. Menú **Extensiones → Apps Script**.
3. Crea un archivo por cada archivo de la carpeta `apps-script/` (`Config.gs`, `Main.gs`, `SheetRepository.gs`, `GiftService.gs`, `ReservationService.gs`, `MailService.gs`, `Setup.gs`) y pega su contenido.
4. En **Configuración del proyecto (⚙️)** activa *"Mostrar el archivo de manifiesto appsscript.json"* y reemplázalo con el de `apps-script/appsscript.json`.
5. Edita `Config.gs` (correo de quien organiza en `NOTIFY_OWNER_EMAIL`, y `SITE_URL` cuando tengas la URL pública).
6. Selecciona la función **`setup`** y presiona ▶ **Ejecutar**. Acepta los permisos (Google advertirá que la app no está verificada: *Configuración avanzada → Ir a…*). Se crean las hojas **Regalos** y **Reservas**.
7. **Implementar → Nueva implementación → Tipo: Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
8. Copia la URL que termina en `/exec`.

> ⚠️ Cada vez que cambies código en Apps Script: **Implementar → Gestionar implementaciones → ✏️ → Versión: Nueva versión**. Así la URL no cambia.

### Administrar regalos (hoja `Regalos`)

| Columna | Ejemplo | Notas |
|---|---|---|
| `id` | `coche` | Único, sin espacios. No lo cambies después de publicar. |
| `nombre` | Coche de paseo | |
| `descripcion` | Liviano y plegable | Opcional |
| `categoria` | Paseo | Genera los filtros automáticamente |
| `precio` | 189990 | Opcional. **No se muestra** en la página (sólo referencia interna) |
| **`libre`** | ☐ / ☑ | **Casilla de verificación** (Insertar → Casilla de verificación). ☐ sin marcar = **regalo único** (coche, bañera): una reserva y se bloquea. ☑ marcada = **sin límite** (pañales, toallitas): cada invitado reserva las unidades que quiera (máx. 99 por reserva) y nunca se bloquea. |
| `cantidad` | — | Ya no se usa cuando existe la columna `libre` (puede borrarse). Sólo se lee en hojas antiguas sin `libre`. |
| `imagen_url` | https://…/foto.jpg | Opcional. Foto guardada en `public/gift_images` (se escribe `/gift_images/kit-aseo.jpg`, con la extensión exacta) o enlace **directo a la foto**. Si falta o no carga, se muestra la ilustración |
| `enlace_tienda` | https://… | Opcional. Página donde se compra: al tocar la imagen del regalo se abre en otra pestaña |
| `activo` | si / no | `no` oculta el regalo |
| `orden` | 1 | Orden de aparición |

### Ver o cancelar reservas (hoja `Reservas`)

Ahí verás fecha, regalo, cantidad, nombre, apellido y correo. Para liberar un regalo cambia `estado` a **cancelada** (lista desplegable). Los invitados **nunca** ven quién reservó qué.

### Panel de organización (`/organizacion`)

Página privada con quién reservó cada regalo, búsqueda, filtros y descarga a Excel: `https://TU-SITIO.netlify.app/organizacion`.
No está enlazada desde ninguna parte de la página pública: quien organiza la guarda en favoritos.

> Los papás no deben ver las reservas (es sorpresa). Ojo: la hoja de cálculo, el proyecto de Apps Script
> (incluida la propiedad `ADMIN_KEY`), el correo de `NOTIFY_OWNER_EMAIL` y la carpeta **Enviados** del Gmail
> dueño del script también muestran las reservas. Todo eso debe estar en manos de quien organiza.

1. En Apps Script agrega el archivo `AdminService` (contenido de `apps-script/AdminService.gs`) y actualiza `Main`, `GiftService` y `SheetRepository`.
2. **⚙️ Configuración del proyecto → Propiedades del script → Agregar propiedad**: nombre `ADMIN_KEY`, valor = una clave de al menos 6 caracteres (mejor 10+, sin datos obvios).
3. **Implementar → Gestionar implementaciones → ✏️ → Nueva versión**.
4. Comparte la clave sólo con quien organiza, por un canal privado. Para cambiarla, edita la propiedad (no requiere nueva versión).

Seguridad: la clave vive sólo en Apps Script; tras 8 intentos fallidos el panel se bloquea 15 minutos. Para probar sin datos reales: `npm run dev:demo` (clave `demo123`).

## 3. Publicar el frontend (gratis)

### Opción A: Netlify
1. Sube este proyecto a un repositorio de GitHub.
2. En [app.netlify.com](https://app.netlify.com) → *Add new site → Import from Git* → elige el repo (detecta `netlify.toml`).
3. *Site configuration → Environment variables* → `VITE_API_URL` = URL `/exec` de Apps Script.
4. *Deploy*. Puedes cambiar el subdominio a algo como `babyshower-galit.netlify.app`.

### Opción B: Cloudflare Pages
*Workers & Pages → Create → Pages → Connect to Git* · Build command `npm run build` · Output `dist` · variable `VITE_API_URL`.

## 4. Disponibilidad (que no se caiga en enero)

- **Hosting estático en CDN**: no hay servidor que se caiga; Netlify y Cloudflare sirven desde cientos de ubicaciones.
- **Caché del catálogo** en Apps Script (60 s) → respuestas rápidas aunque muchos entren a la vez.
- **LockService** → dos personas no pueden reservar la última unidad al mismo tiempo.
- **Respaldo local**: si la API no responde, la página muestra la última lista guardada en el navegador del invitado.
- **Three.js se carga después** y sólo si el dispositivo soporta WebGL; si falla, la página sigue igual.
- Endpoint de salud: `TU_URL_EXEC?action=health` (sirve para un monitor gratuito como UptimeRobot).
- Haz la reserva de prueba unos días antes y revisa la cuota de correo con la función `diagnostico`.

## 5. Arquitectura

```
src/
├── config/            # Parámetros: evento (event.config.ts) y técnicos (app.config.ts)
├── domain/            # Reglas de negocio puras + tests (sin DOM, sin red)
├── services/          # Puerto GiftRepository + implementaciones (Apps Script / Mock), caché y caso de uso
├── ui/                # Componentes, store de estado, utilidades DOM seguras (escape XSS)
├── three/             # Escena 3D decorativa, carga diferida
├── styles/main.css    # Design tokens de Tailwind (@theme): colores, fuentes, radios, sombras
└── main.ts            # Composition root: único lugar donde se conectan las dependencias
apps-script/           # Backend: transporte (Main) → servicios → repositorio de hojas
```

- **S**: cada módulo tiene una sola responsabilidad (validar, persistir, renderizar, enviar correo…).
- **O**: nuevas fuentes de datos se agregan con otra clase en `services/` + una línea en `repository-factory.ts`.
- **L/I**: `GiftRepository` es una interfaz mínima; `Mock` y `AppsScript` son intercambiables.
- **D**: la UI depende de `GiftService`/`GiftRepository`, nunca de `fetch` ni de Google directamente.

### Cambios frecuentes

| Quiero cambiar… | Archivo |
|---|---|
| Fecha, lugar, textos, nombre | `src/config/event.config.ts` y `apps-script/Config.gs` |
| Colores, tipografías, bordes | `src/styles/main.css` (`@theme`) |
| Imagen de invitación | `public/invitacion.jpg` y luego `npm run imagenes` (regenera la vista previa de WhatsApp y el ícono de iPhone) |
| Ilustración de cada regalo | `src/config/illustrations.config.ts` (palabras clave) o columna `imagen_url` |
| Dibujos de las ilustraciones | `src/ui/illustrations/art.ts` |
| Intensidad de animaciones | variables `--motion-*` y `--hero-*` en `src/styles/main.css` |
| Recordatorio del calendario | `reminderHoursBefore` en `src/config/event.config.ts` |

> El archivo `evento.ics` (botón "Agregar a mi calendario") se genera solo en cada build a partir de `event.config.ts`.
| Elementos 3D | `src/three/garden-scene.ts` (`sceneTheme`) |
| Texto del correo | `apps-script/MailService.gs` |
