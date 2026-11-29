# Sitio web — IISE UPRM Chapter 891

Sitio estático (HTML + CSS + JavaScript) hecho para publicarse gratis en **GitHub Pages**. No necesita base de datos, login ni programas especiales.

## Estructura

```
index.html        Inicio
about.html        Sobre nosotros (misión, visión, historia, CIAPR)
directiva.html    Directiva y consejeras (se llena sola desde los datos)
events.html       Eventos próximos y pasados (se llena sola desde los datos)
membership.html   Membresía, beneficios y Programa de Mentoría
sponsors.html     Compañías y auspiciadores
contact.html      Contacto
css/style.css     Colores, letras y diseño
js/config.js      ← Links del capítulo (email, Instagram, Forms, Google Sheet)
js/site.js        Código compartido (no hace falta tocarlo)
data/events.csv     Respaldo de los eventos
data/directiva.csv  Respaldo de la directiva
img/              Fotos y logo
```

## 1. Cambiar los links (email, Instagram, Forms)

Abre `js/config.js` y pega cada link entre las comillas. Si un valor está vacío, el sitio muestra "Coming soon / Próximamente".

## 2. Actualizar eventos y directiva con Google Sheets

1. En Google Sheets, crea una hoja con **dos pestañas**: `events` y `directiva`.
2. Importa `data/events.csv` en la primera y `data/directiva.csv` en la segunda (Archivo → Importar → Subir). Así quedan las columnas correctas.
3. Ve a **Archivo → Compartir → Publicar en la web**. Escoge la pestaña `events`, formato **CSV**, y copia el link. Repite con `directiva`.
4. Pega los dos links en `js/config.js`, dentro de `sheets`.

Desde ese momento, cualquier cambio en el Sheet aparece en la web (puede tardar unos minutos). **No cambies los nombres de las columnas.**

### Columnas de `events`
| Columna | Qué poner |
|---|---|
| date | Fecha en formato `AAAA-MM-DD` (ej. `2027-02-14`) |
| end_date | Solo si dura varios días, mismo formato. Si no, vacío |
| title_en / title_es | Nombre en inglés / español |
| category | `professional`, `community`, `social`, `fundraiser` o `chapter` |
| location | Lugar (ej. `UPRM`, `Stefani 229`) |
| description_en / description_es | Una oración corta (opcional) |
| link | Link de inscripción (opcional) |
| photo | Foto del evento, ej. `img/eventos/ininween.jpg` (opcional, horizontal) |

Los eventos pasan solos de "Próximos" a "Pasados" cuando llega la fecha.

### Columnas de `directiva`
| Columna | Qué poner |
|---|---|
| order | Número para el orden en que aparecen |
| name | Nombre |
| role_en / role_es | Puesto en inglés / español |
| group | `officer` (directiva) o `advisor` (consejeras) |
| photo | Ruta de la foto, ej. `img/directiva/ricardo.jpg`. Vacío = muestra iniciales |

**Cambio de directiva:** edita las filas del Sheet. No hay que tocar código.

## 3. Fotos y logo

- Sube las fotos a `img/directiva/` (idealmente verticales 4:5, menos de 300 KB) y pon la ruta en la columna `photo`.
- Logo: reemplaza `img/logo.jpg` (y `img/favicon.png`, el iconito de la pestaña) con un archivo del mismo nombre.
- Logos de auspiciadores: en `sponsors.html`, cambia cada `<div class="logo-slot">…</div>` por `<img src="img/sponsors/empresa.png" alt="Empresa">`.

## 4. Cambiar textos

Cada texto está escrito dos veces, una en inglés y otra en español:

```html
<span lang="en">Join us</span><span lang="es">Únete</span>
```

Edita la frase en los dos idiomas. El sitio abre en inglés y el botón ES/EN cambia de idioma (y recuerda la preferencia del visitante).

## 5. Publicar en GitHub Pages

1. Crea una cuenta en github.com y un repositorio nuevo (ej. `iise-uprm`), público.
2. **Add file → Upload files** y arrastra todo el contenido de esta carpeta (no la carpeta en sí).
3. **Settings → Pages → Branch: `main` / root → Save**.
4. En un par de minutos el sitio estará en `https://USUARIO.github.io/iise-uprm/`.

Para editar después: abre el archivo en GitHub, toca el lápiz ✏️, cambia y presiona **Commit changes**.

## Diseño

- Paleta "IISE modified": navy `#213360`, slate `#5f6f94`, mist `#d3ddf2`, sage `#abc9c6`, pistachio `#dde4c8`, chalk `#eceee9`, periwinkle `#83a0db`. Están al principio de `css/style.css`.
- Letras: **League Gothic** (títulos) y **Poppins** (texto), igual que las presentaciones del capítulo.

## 6. Extras

- **Vista previa al compartir (WhatsApp, Instagram, LinkedIn):** usa `img/og-image.jpg`. Si el sitio queda en una dirección distinta a `https://iiseuprm891.github.io/`, busca esa dirección en los archivos `.html` y cámbiala.
- **Código QR del sitio:** `img/qr-sitio.png` (apunta a `https://iiseuprm891.github.io/`). Si la dirección cambia, hay que generar uno nuevo.
- **Add to calendar:** sale solo en los eventos próximos (Google Calendar y archivo .ics para Apple/Outlook).
- **Analytics:** crea una cuenta gratis en goatcounter.com, y pega tu código en `goatcounter` dentro de `js/config.js`. Cuenta visitas por página y clics en los botones (por ejemplo, "Join us").
- **Preguntas frecuentes:** están en `faq.html`; cada pregunta es un bloque `<details>`.
- **Página 404:** `404.html`, la muestra GitHub Pages cuando un link no existe.
