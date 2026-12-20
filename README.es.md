<div align="center">

<sub><a href="README.md">English</a> · <b>Español</b></sub>

# 🌌 Git Wrapped 3D

### Tu año en GitHub, dibujado como el cielo nocturno.

Escribe cualquier usuario público de GitHub y verás tu año de código convertido en un **atlas celeste**: un globo 3D interactivo donde cada día es una estrella, tus rachas forman constelaciones y tu compañero de código favorito orbita a tu alrededor como una segunda estrella.

**[✨ Dibuja tu año → wrapped.iagoporto.com](https://wrapped.iagoporto.com)**

Gratis · sin registro · sin cookies · código abierto

[![Astro](https://img.shields.io/badge/Astro-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Cloudflare](https://img.shields.io/badge/Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-green.svg)](LICENSE)
[![CI](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/ci.yml/badge.svg)](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/ci.yml)
[![Versión](https://img.shields.io/github/package-json/v/IagoPorto/git-wrapped-3d?label=versi%C3%B3n)](CHANGELOG.md)
[![CodeQL](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/codeql.yml/badge.svg)](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/codeql.yml)

<a href="https://wrapped.iagoporto.com"><img src="docs/screenshots/landing.jpg" alt="Portada de Git Wrapped: «Your year in code, charted like the night sky», un campo para el usuario y una carta estelar de ejemplo" width="900"></a>

</div>

---

> La web está en inglés; esta es la versión en español del README.

## 🔭 Un recorrido

### El globo celeste

Cada día del año es una estrella en un globo que puedes girar arrastrando. Cuanto más grande es la estrella, más contribuiste ese día. Tu racha más larga se dibuja como una constelación roja, y al pasar el ratón por una estrella ves la fecha y el número de contribuciones.

<p align="center"><img src="docs/screenshots/globe.jpg" alt="Globo celeste 3D con una estrella oscura por cada día, una constelación roja para la racha más larga y una pequeña estrella compañera roja con estela de cometa" width="800"></p>

### El cuaderno de observación

Tu año en números: contribuciones totales, racha más larga, noche más brillante, mes y día de la semana con más actividad, lenguajes, los repos en los que más trabajaste y tu **arquetipo de desarrollador**. Al final aparece tu **estrella compañera**: quien coescribió más commits contigo, sea un agente de IA o una persona. También orbita el globo como una segunda estrella (la rojita de la imagen de arriba).

<p align="center"><img src="docs/screenshots/observation-log.jpg" alt="Cuaderno de observación con tarjetas de estadísticas, barras de lenguajes, repositorios principales, otros recuentos y la estrella compañera, que es Claude" width="800"></p>

### Llévate tu cielo

El mismo cielo aplanado en un planisferio. Descárgalo como tarjeta (PNG para compartir, SVG para imprimir a cualquier tamaño), compártelo con un clic o pon una mini carta en vivo en tu perfil de GitHub.

<p align="center"><img src="docs/screenshots/take-home.jpg" alt="Lámina III: la carta estelar 2D junto a los botones de descarga, los de compartir y la tarjeta para el README del perfil con su código para copiar" width="800"></p>

### En tu perfil de GitHub

Pega esto en el README de tu perfil (cambiando `<username>` por tu usuario) y tendrás una tarjeta como la de abajo. Se actualiza sola y cambia a una versión nocturna con el modo oscuro de GitHub:

```md
[![My year in code](https://wrapped.iagoporto.com/u/<username>.svg)](https://wrapped.iagoporto.com/u/<username>)
```

<p align="center">
  <a href="https://wrapped.iagoporto.com/u/IagoPorto">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://wrapped.iagoporto.com/u/IagoPorto.svg?theme=night">
      <img alt="Tarjeta de ejemplo en vivo: un año de contribuciones en GitHub dibujado como mapa estelar" src="https://wrapped.iagoporto.com/u/IagoPorto.svg" width="480" height="180">
    </picture>
  </a>
</p>

Añade `?theme=night` para forzar la versión oscura, o `?year=2025` para otro año.

## ✨ Funcionalidades

- 🔎 **Sin registro.** Solo escribe un usuario público de GitHub.
- 🌐 **Tu año como un globo celeste.** El tamaño es cuánto contribuiste y la posición es la fecha y el día de la semana. Arrastra para girarlo y pasa el ratón para leer una estrella.
- 🌟🌟 **Estrella compañera.** Tu coautor más frecuente, sea un agente de IA (Claude, Copilot, Cursor, Codex, Devin…) o una persona. Orbita el globo con estela de cometa y frena cuando le pasas el ratón por encima.
- 🗓️ **Cualquier año.** Salta entre todos los años desde que se creó la cuenta, cada uno con su propio enlace.
- 📊 **El año en números.** Contribuciones totales, racha más larga, mejor día y mes, PRs, revisiones e issues.
- 🧬 **Lenguajes y repos principales** en los que trabajaste ese año.
- 🎭 **Arquetipo de desarrollador.** ¿Eres *The Marathoner*, *The Weekend Warrior* o *The Polyglot*? Se elige a partir de tu actividad con reglas sencillas, sin IA.
- 🗺️ **Carta descargable gratis.** Una tarjeta 4:5 con tu nombre, tus números y tu arquetipo: PNG para compartir, SVG para imprimir. Se genera en tu navegador.
- 📣 **Compartir con un clic.** Botones para X, Bluesky y LinkedIn con el texto ya escrito, o el menú de compartir del móvil con la tarjeta adjunta.
- 🏷️ **Tarjeta para el README del perfil.** `/u/<username>.svg`, una mini carta en vivo para tu perfil de GitHub, con el código listo para copiar en tu página.
- 🖼️ **Vistas previas de enlaces** en X, LinkedIn, Bluesky y apps de mensajería (Open Graph + Twitter card). De momento todas las páginas comparten la misma imagen de vista previa.
- 🤖 **Pensada también para agentes.** URLs estables (`/u/<username>`), estadísticas como texto HTML normal, un buscador que funciona sin JavaScript y un [`llms.txt`](public/llms.txt) que explica cómo usar la web.

## 🧱 Cómo funciona

```
/u/<username>       (página)
/u/<username>.svg   (tarjeta del README)
        │
        ▼
Astro en un Cloudflare Worker
        │  1. valida el usuario (400 si no es válido)
        │  2. límite de ráfagas por IP, lista de exclusión
        │  3. ¿está en la caché del edge? ──▶ renderiza
        ▼
API GraphQL de GitHub (solo datos públicos, timeout de 8 s)
        │
        ├─ 2.ª consulta: los mensajes de tus commits → coautores
        ├─ normaliza + cachea (6 h el año actual, 24 h los pasados)
        └─ calcula estadísticas + arquetipo ──▶ renderiza el globo 3D o la tarjeta SVG
```

- Solo se usan datos **públicos** del perfil. Sin login ni repos privados.
- El límite por IP del código solo frena ráfagas. La protección real contra quien intente gastar la cuota de GitHub es la caché del edge más una **regla de rate limiting en el WAF de Cloudflare** sobre `/u/*`, que se configura en el panel de Cloudflare, no en este repo.
- Los resultados se cachean en el edge (Cloudflare Cache API) para quedar muy por debajo de los límites de la API de GitHub: 6 h para el año en curso y 24 h para los años terminados, que apenas cambian. Los usuarios que no existen se cachean como fallo durante 1 h.
- La **estrella compañera** sale de las líneas `Co-authored-by` (y de pies como *Generated with Claude Code*) en los commits del propio usuario, en la rama principal de sus 10 repos públicos más activos, hasta 100 commits por repo. Solo se muestran nombres, nunca emails. Los agentes que no firman sus commits, como el autocompletado en línea, no se pueden detectar. Si esta segunda consulta falla, la página se muestra igual, sin esa sección.
- La tarjeta del README (`/u/<username>.svg`) reutiliza los mismos datos cacheados. Es un SVG autocontenido con todo el texto escapado, y las peticiones del proxy de imágenes de GitHub (`github-camo`) se saltan el límite por IP, porque todos los README de GitHub comparten sus pocas IPs.
- La tarjeta descargable y la imagen para compartir se dibujan **en el navegador** a partir de la carta de la propia página, así que no gastan tiempo de servidor.
- Cada error tiene su propia página y código: usuario no válido (400), no encontrado o excluido (404), demasiadas peticiones (429), GitHub no responde (503). Todas llevan el buscador de usuario, relleno con lo que escribiste, y una estrella perdida que vaga por la retícula.
- Todas las páginas llevan cabeceras de seguridad (CSP estricta con `script-src 'self'`, `nosniff`, `frame-ancestors 'none'`…).

## 🛠️ Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | [Astro](https://astro.build), [Three.js](https://threejs.org), TypeScript |
| Servidor | Astro en Cloudflare Workers ([`@astrojs/cloudflare`](https://docs.astro.build/en/guides/integrations-guide/cloudflare/)) |
| Caché | Cloudflare Cache API |
| Tests | [Vitest](https://vitest.dev) |
| Datos | API GraphQL de GitHub |

## 🚀 Cómo empezar

Necesitas Node (la versión está en [`.nvmrc`](.nvmrc)).

```bash
git clone https://github.com/IagoPorto/git-wrapped-3d.git
cd git-wrapped-3d
npm install
cp .env.example .dev.vars   # luego pon tu token de GitHub en .dev.vars
npm run dev                 # http://localhost:4321
```

### Token de GitHub

Las cartas en vivo necesitan un token de GitHub para llamar a la API GraphQL. Solo lee datos públicos, así que **no necesita ningún permiso**:

1. Ve a **GitHub → Settings → Developer settings → [Fine-grained tokens](https://github.com/settings/personal-access-tokens/new)**.
2. Llámalo `git-wrapped`, elige una caducidad, pon *Repository access* en **Public repositories (read-only)** y **no añadas ningún permiso**.
3. Pégalo en `.dev.vars` como `GITHUB_TOKEN=…`. Git ignora ese archivo. No lo subas nunca.

Sin token, `/demo` sigue funcionando y `/u/<username>` muestra una página 503 amable.

| Script | Qué hace |
|---|---|
| `npm run dev` | Arranca el servidor de desarrollo |
| `npm run check` | Comprueba los tipos del proyecto |
| `npm test` | Tests unitarios (estadísticas, arquetipos, llamadas a GitHub, coautores, tarjeta del README, cabeceras de seguridad) |
| `npm run build` | Build de producción para Cloudflare Workers |
| `npm run deploy` | Build y despliegue en Cloudflare (`cf deploy`) |

| Ruta | Qué verás |
|---|---|
| `/` | Portada con el buscador de usuarios y una carta estelar de ejemplo |
| `/u/<username>` | El wrapped en vivo de cualquier usuario público de GitHub, del año en curso (necesita `GITHUB_TOKEN`) |
| `/u/<username>/<year>` | Lo mismo para cualquier año desde que se creó la cuenta (2008 como muy pronto) hasta hoy. La página enlaza todos los años disponibles |
| `/u/<username>.svg` | Tarjeta SVG pequeña para el README del perfil. Admite `?theme=night` y `?year=YYYY` |
| `/u?u=<username>` | Alternativa sin JavaScript para el formulario: redirige a `/u/<username>` |
| `/demo` | Un wrapped completo hecho con una muestra de datos públicos incluida en el repo; funciona sin token |

Las variables de entorno están documentadas en [`.env.example`](.env.example).

<details>
<summary><b>Despliegue</b></summary>

La web corre en Cloudflare Workers en **[wrapped.iagoporto.com](https://wrapped.iagoporto.com)**. El nombre, el dominio y los bindings están en [`cloudflare.config.ts`](cloudflare.config.ts). Solo se sirve en un dominio propio (`workersDev: false`), porque la Cache API no funciona en `*.workers.dev`.

**Despliegue automático (como funciona hoy).** El Worker está conectado a este repo con **Workers Builds** de Cloudflare:

- Cada fusión en `main` hace el build y despliega sola, en unos 1–3 minutos.
- Cada PR tiene un check de *Workers Builds* que debe pasar, igual que el resto del CI.
- Comando de build: `npm run build`. Comando de despliegue: `npx cf deploy --prebuilt --force`. El `--force` hace falta porque, si no, la configuración del panel y `cloudflare.config.ts` chocan y el despliegue se cancela.
- El dominio `wrapped.iagoporto.com` se añadió a mano en **Settings → Domains & Routes**.
- El token de GitHub es un secreto configurado en el panel: **Workers & Pages → git-wrapped-3d → Settings → Variables and Secrets → Add → Secret**, con el nombre `GITHUB_TOKEN`. Usa un token distinto del local y no lo pases nunca por la línea de comandos, porque se quedaría en el historial de la terminal.

**Despliegue manual** (casi nunca hace falta): inicia sesión una vez con `npx cf auth login` y luego ejecuta `npm run deploy`. Prueba antes con `npx cf deploy --dry-run`.

</details>

<details>
<summary><b>Estructura del proyecto</b></summary>

```
cloudflare.config.ts           # nombre y bindings del Worker (declara el secreto GITHUB_TOKEN)
src/
├── components/
│   ├── CelestialGlobe.astro   # globo 3D interactivo (Three.js)
│   ├── Planisphere.astro      # carta estelar 2D (SVG)
│   ├── WrappedView.astro      # el wrapped completo de un usuario
│   ├── ErrorPlate.astro       # páginas de error con estilo de atlas
│   └── ObserveForm.astro      # buscador de usuario, en la portada y en los errores
├── lib/
│   ├── github.ts              # consulta GraphQL, tipos y normalización
│   ├── fetchYear.ts           # validación, caché, llamada a GitHub y errores
│   ├── stats.ts               # estadísticas puras + arquetipos por reglas
│   ├── companions.ts          # detección de coautores (agentes de IA y personas)
│   ├── badge.ts               # tarjeta SVG para el README del perfil (pura)
│   ├── chartCard.ts           # solo navegador: tarjeta descargable PNG/SVG
│   ├── edgeCache.ts           # adaptador de la Cloudflare Cache API
│   ├── rateLimit.ts           # límite de ráfagas por IP
│   ├── securityHeaders.ts     # CSP y compañía (replicadas en public/_headers)
│   ├── optout.ts              # usuarios excluidos a petición suya
│   └── demo.ts                # datos de ejemplo para /demo
├── data/fixtures/             # muestras de datos públicos para desarrollo y tests
├── layouts/Base.astro
├── middleware.ts              # añade las cabeceras de seguridad a las páginas bajo demanda
├── pages/                     # /, /demo, /u, /u/[username]/[...year], /u/[username].svg, 404
└── styles/global.css          # tokens de diseño: papel, tinta, bermellón
public/
├── favicon.svg / favicon.ico  # icono (globo + estrella bermellón), más PNGs para iOS/Android
├── og.png                     # imagen para redes de 1200×630
├── site.webmanifest           # metadatos para instalar / pantalla de inicio
├── robots.txt, sitemap.xml    # buscadores (las páginas de usuario son noindex)
├── llms.txt                   # cómo deben usar la web los agentes de IA
└── _headers                   # cabeceras de seguridad para los archivos estáticos
```

</details>

## 🔎 SEO, compartir y agentes

- Todas las páginas tienen descripción, URL canónica y etiquetas Open Graph y Twitter `summary_large_image`, que apuntan a [`public/og.png`](public/og.png).
- Las páginas de usuario y de error envían `noindex`. Se pueden compartir y previsualizar, pero los buscadores no listan las páginas de la gente.
- `robots.txt` permite todos los rastreadores, incluidos los agentes de IA. [`llms.txt`](public/llms.txt) les explica el patrón de URLs y los códigos de estado, y la portada tiene JSON-LD `WebApplication` con una `SearchAction`.
- Las URLs no llevan barra final ni `.html` (`/demo`, no `/demo/`).

## 🙈 Excluir tu perfil

¿No quieres que se dibuje tu perfil? Abre un issue y se añadirá a [`src/lib/optout.ts`](src/lib/optout.ts).

## 🎨 Diseño

Un **atlas celeste**, no un dashboard: papel envejecido, tinta azul noche y un único acento bermellón para lo importante (tu racha, las llamadas a la acción). Las tipografías son [Fraunces](https://fonts.google.com/specimen/Fraunces) para los titulares e [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) para los datos, ambas alojadas en la propia web. Las páginas se maquetan como láminas científicas: números de catálogo, numerales romanos y barras rayadas en lugar de rellenos de color.

## 🤝 Contribuir

¡Las PRs son bienvenidas! Lee antes [`AGENTS.md`](AGENTS.md) (en inglés). Tiene las convenciones del proyecto y las **reglas de seguridad**, que valen igual para personas y agentes de IA.

- Trabaja en una rama (`feat/…`, `fix/…`, `chore/…`, `docs/…`) y abre una pull request. Nada se sube directamente a `main`.
- Actualiza los dos README (`README.md` en inglés y `README.es.md` en español) en la misma PR cuando cambies funcionalidades o la instalación.
- Añade tu cambio a la sección `Unreleased` de [`CHANGELOG.md`](CHANGELOG.md). Las versiones suben el número en `package.json` ([SemVer](https://semver.org/lang/es/)) y se etiquetan como `vX.Y.Z`.
- El CI (tipos, tests, build, auditoría, escaneo de secretos y CodeQL) debe estar en verde antes de fusionar.

¿Has encontrado un problema de seguridad? Mira [`SECURITY.md`](SECURITY.md).

## 📌 Estado

El proyecto está **terminado** y sigue online. Las ideas y los bugs son bienvenidos como [issues](https://github.com/IagoPorto/git-wrapped-3d/issues).

## ⚖️ Aviso

Git Wrapped 3D es un proyecto independiente. **No está afiliado, respaldado ni patrocinado por GitHub, Inc.** GitHub es una marca registrada de GitHub, Inc.

## 📄 Licencia

[MIT](LICENSE) © Iago Porto
