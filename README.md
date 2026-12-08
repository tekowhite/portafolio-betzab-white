# Portafolio Bechi · Cloudflare Pages + D1

Sitio web de portafolio fotográfico profesional pensado para servicios esporádicos bajo **contacto previo obligatorio** antes de contratar.

## Arquitectura (100% Cloudflare)

- **Alojamiento y CDN**: Cloudflare Pages (`public/`), sin build step complejo.
- **API en el borde**: Cloudflare Pages Functions (`functions/api/`).
- **Base de datos**: Cloudflare D1 (`bechi-portfolio-db`) con SQLite distribuido para:
  - `site_settings`: estado de agenda esporádica, enlace e `@usuario` de Instagram, biografía, correo/WhatsApp opcionales.
  - `photos`: catálogo y orden de las fotografías `.webp`.
  - `services`: servicios referenciales con aviso obligatorio de consulta previa.
  - `contact_inquiries`: solicitudes recibidas desde el formulario web (exige confirmación explícita de contacto previo).
- **Imágenes**: todas las fotografías están optimizadas exclusivamente en formato **`.webp`** (`public/assets/photos/thumb/` y `public/assets/photos/full/`).

## Estructura del proyecto

```text
├── public/
│   ├── index.html                  # Portafolio editorial principal
│   ├── admin.html                  # Panel de administración protegido
│   ├── styles.css                  # Estilos editoriales cálidos
│   ├── app.js                      # Galería, lightbox, filtros y formulario
│   ├── admin.js                    # Gestión de consultas, ajustes e IG
│   ├── _headers                    # Caché para .webp y headers de seguridad
│   └── assets/
│       ├── data/portfolio-fallback.json
│       └── photos/
│           ├── full/*.webp         # Versión 1800px sRGB
│           └── thumb/*.webp        # Miniaturas 800px sRGB
├── functions/
│   ├── _lib/http.js
│   └── api/
│       ├── portfolio.js            # GET /api/portfolio
│       ├── contact.js              # POST /api/contact
│       └── admin/
│           ├── inquiries.js        # GET/PATCH consultas
│           ├── settings.js         # GET/PUT ajustes y disponibilidad
│           └── photos.js           # GET/PATCH visibilidad y textos
├── migrations/
│   ├── 0001_init.sql               # Esquema D1
│   └── 0002_seed.sql               # Datos iniciales y 12 fotos .webp
├── wrangler.jsonc
└── package.json
```

## Despliegue en Cloudflare Pages + D1

### 1. Crear la base de datos D1

Con Node.js y Wrangler instalados:

```bash
npm install
npx wrangler login
npx wrangler d1 create bechi-portfolio-db
```

Copia el `database_id` que devuelve el comando y pégalo en `wrangler.jsonc` reemplazando `REPLACE_WITH_YOUR_D1_DATABASE_ID`.

### 2. Aplicar migraciones y datos iniciales

```bash
# Base de datos remota (producción en Cloudflare D1)
npx wrangler d1 migrations apply bechi-portfolio-db --remote
```

### 3. Configurar el token del panel `/admin.html`

```bash
npx wrangler pages secret put ADMIN_TOKEN
```

### 4. Desplegar en Cloudflare Pages

```bash
npx wrangler pages deploy ./public
```

También puedes conectar este repositorio directamente desde el panel de **Cloudflare Pages** con:
- **Build command**: *(vacío)*
- **Build output directory**: `public`
- **D1 binding**: Variable `DB` → `bechi-portfolio-db`
- **Environment variable / Secret**: `ADMIN_TOKEN`

### 5. Personalizar Instagram y datos de Bechi

Una vez desplegado, entra a `https://tu-sitio.pages.dev/admin.html` con tu `ADMIN_TOKEN` y actualiza al instante:
- Usuario y URL real de Instagram
- Estado de disponibilidad (`esporadica`, `disponible` o `pausada`)
- Correo o WhatsApp opcionales
