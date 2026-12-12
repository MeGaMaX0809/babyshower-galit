# Configuración y puesta en marcha

Guía para levantar una copia propia: el backend en Google, la publicación y los ajustes más comunes.
Para probar el proyecto sin configurar nada, basta con `npm run dev:demo` (ver el [README](../README.md)).

## 1. Configurar el backend (Google Sheets + Apps Script)

1. Crea una hoja nueva en [sheets.new](https://sheets.new).
2. Menú **Extensiones → Apps Script**.
3. Crea un archivo por cada archivo de la carpeta `apps-script/` (`Config.gs`, `Main.gs`, `SheetRepository.gs`, `GiftService.gs`, `ReservationService.gs`, `MailService.gs`, `AdminService.gs`, `Setup.gs`) y pega su contenido.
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
No está enlazada desde la página pública.

> Las reservas también se ven en la hoja de cálculo, en el proyecto de Apps Script, en el correo de `NOTIFY_OWNER_EMAIL`
> y en la carpeta **Enviados** del Gmail dueño del script. Conviene que todo eso lo maneje quien organiza.

1. **⚙️ Configuración del proyecto → Propiedades del script → Agregar propiedad**: nombre `ADMIN_KEY`, valor = una clave de al menos 6 caracteres (mejor 10+, sin datos obvios).
2. Comparte la clave sólo con quien organiza, por un canal privado. Para cambiarla, edita la propiedad (no requiere nueva versión).

Seguridad: la clave vive sólo en Apps Script; tras 8 intentos fallidos el panel se bloquea 15 minutos. Para probar sin datos reales: `npm run dev:demo` (clave `demo123`).

## 2. Publicar el frontend (gratis)

### Opción A: Netlify
1. Sube este proyecto a un repositorio de GitHub.
2. En [app.netlify.com](https://app.netlify.com) → *Add new site → Import from Git* → elige el repo (detecta `netlify.toml`).
3. *Site configuration → Environment variables* → `VITE_API_URL` = URL `/exec` de Apps Script.
4. *Deploy*. Puedes cambiar el subdominio a uno propio.

### Opción B: Cloudflare Pages
*Workers & Pages → Create → Pages → Connect to Git* · Build command `npm run build` · Output `dist` · variable `VITE_API_URL`.

## 3. Cambios frecuentes

| Quiero cambiar… | Archivo |
|---|---|
| Fecha, lugar, textos, nombre | `src/config/event.config.ts` y `apps-script/Config.gs` |
| Colores, tipografías, bordes | `src/styles/main.css` (`@theme`) |
| Imagen de invitación | `public/invitacion.jpg` y luego `npm run imagenes` (regenera la vista previa de WhatsApp y el ícono de iPhone) |
| Ilustración de cada regalo | `src/config/illustrations.config.ts` (palabras clave) o columna `imagen_url` |
| Dibujos de las ilustraciones | `src/ui/illustrations/art.ts` |
| Intensidad de animaciones | variables `--motion-*` y `--hero-*` en `src/styles/main.css` |
| Recordatorio del calendario | `reminderHoursBefore` en `src/config/event.config.ts` |
| Elementos 3D | `src/three/garden-scene.ts` (`sceneTheme`) |
| Texto del correo | `apps-script/MailService.gs` |

> El archivo `evento.ics` (botón "Agregar a mi calendario") se genera solo en cada build a partir de `event.config.ts`.
