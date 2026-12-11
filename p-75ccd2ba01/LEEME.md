# Renace 40+ · web app

Es una web estática: HTML, CSS y JS puro. No necesita servidor, base de datos ni compilar nada. Lo que hace cada compradora (ayunos, agua, peso, avances) se guarda solo en su teléfono (localStorage).

## Cómo subirla
- **Cualquier hosting estático** (Netlify, Vercel, Cloudflare Pages, un hosting con cPanel): sube el contenido de esta carpeta `web/` tal cual.
- **GitHub Pages:** crea un repositorio, sube el contenido de `web/` a la raíz, y en Settings → Pages elige la rama `main` y la carpeta `/ (root)`.
- Usa **https** (todos esos servicios lo dan): así se puede instalar en el teléfono («Agregar a pantalla de inicio») y funciona sin conexión después de la primera carga.
- Ya viene con `noindex, nofollow` y `robots.txt` para que no aparezca en Google.

## Dónde se cambia cada cosa
Todo en `assets/js/config.js`:
- **PLAN**: `"basico"` o `"premium"`. Lo más simple es subir dos copias (una por plan) y entregar a cada compradora el enlace que le toca.
- **WHATSAPP_PREMIUM**: número para el botón «Quiero el Premium» (solo dígitos con código de país). Si queda vacío, el botón dice «Escríbenos por el mismo WhatsApp donde compraste».
- **COMUNIDAD**: enlaces del grupo y del canal de WhatsApp. Si los dos están vacíos, la invitación no aparece.
- **PRIMERA_COMIDA_DEFECTO** y **VASOS_META**.

En `assets/js/datos.js`:
- **Videos**: en `videos`, cambia solo el `yt` (el código que va después de `watch?v=`).
- **Rutinas** A, B, C y estiramiento; **semanas**, **lecciones**, **comidas**, **descargas** (PDF) y el **reto de 21 días**.

## Al actualizar archivos
Si cambias algo y ya hay personas usándola, sube el número `VERSION` en `sw.js` (por ejemplo `r40-v2`) para que los teléfonos tomen la versión nueva.
