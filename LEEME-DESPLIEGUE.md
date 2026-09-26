# MardelProps · mejoras integradas en tu código

Esto es tu proyecto real (el que recuperaste) con todo integrado. Compila sin errores.

## Qué cambió
| Archivo | Cambio |
|---|---|
| `PublicarPropiedad.jsx` | **Ya no exige cuenta** (sesión anónima al enviar). Fotos primero, comprimidas y subidas en paralelo. Título y descripción opcionales. WhatsApp validado y normalizado. Nuevos campos: expensas, tipo de garantía, cochera, mascotas (también en temporario). |
| `App.jsx` | `/publicar` sin login. Ruta nueva `/mis-publicaciones`. |
| `Home.jsx` | El buscador **ahora funciona** (antes "Buscar" ignoraba zona y modalidad y siempre iba a Temporario). Banner "¿Sos dueño? Publicá gratis". Enlace "Mis publicaciones". |
| `Listado.jsx` | Filtros: mascotas, cochera, garantía, expensas máx. Toma la zona del buscador. |
| `Ficha.jsx` | Botón Compartir, contadores de vistas y clics, datos nuevos, y **arregla el link de WhatsApp** (antes usaba el número tal cual lo escribió el dueño, sin código de país, y `wa.me` no lo abría). |
| `MisPublicaciones.jsx` (nuevo) | El dueño ve estado, vistas y clics a WhatsApp; puede guardar su cuenta con email y contraseña. |
| `netlify/functions/og.mjs` + `public/_redirects` | Vista previa con foto y precio al compartir el link `/p/<id>` en Facebook/WhatsApp. |
| `index.html` | Idioma, título y descripción para buscadores y redes. |
| `src/lib/*` | Helpers (sesión anónima, compresión de fotos, WhatsApp, filtros, stats, zonas). |

## Orden para publicarlo sin romper el sitio en vivo
**1. Firebase (consola) — antes de desplegar**
- Authentication → Sign-in method → activar **Anónimo**.
- Firestore → Reglas: comparar con `firebase/firestore.rules.snippet` y sumar lo marcado [NUEVO].
- Storage → Reglas: comparar con `firebase/storage.rules.snippet`.
  (No tengo tus reglas actuales; por eso son un snippet y no un reemplazo.)

**2. Desplegar** (elegí una)
- **Recomendado:** subir esta carpeta a un repositorio de GitHub y conectarlo a tu sitio de Netlify (Site configuration → Build & deploy → Link repository). Así no volvés a perder el código, y la función de vista previa se despliega sola. `netlify.toml` ya trae el build. Después, en Environment variables: `FIREBASE_PROJECT_ID` = `mardelprops`.
- **Rápido:** arrastrar la carpeta `dist` (mardelprops-dist.zip descomprimido) a Netlify → Deploys. Todo funciona menos la vista previa al compartir (las funciones no viajan con el arrastre).

**3. Probar**
- En el celular, en pestaña privada: Publicar sin cuenta → subir fotos → enviar.
- Entrar a `/admin`, aprobar, abrir la ficha y tocar WhatsApp.
- `/mis-publicaciones`: deben verse 1 vista y 1 clic.
- Si publicar falla con "auth/operation-not-allowed", falta activar Anónimo. Si falla con "permission-denied", son las reglas.

## Pendiente (a propósito)
Alertas guardadas, mapa, y cobro con Mercado Pago (`PUBLICACION_GRATIS` en `src/lib/config.js`).
