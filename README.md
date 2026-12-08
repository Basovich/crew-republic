# CREW Republic — Website (Next.js 16)

Official brand website for **CREW Republic Brewery** built with **Next.js 16 (App Router)**, **TypeScript**, **SCSS Modules**, **next-intl** (`en` / `de`), **GSAP**, **Lenis**, and **Lottie**.

---

## 1. System Requirements

- **Node.js**: `>= 20.x LTS` (recommended: `20.x` or `22.x LTS`)
- **Package Manager**: `npm >= 10.x`

---

## 2. Build Architecture & Server Runtime

This application is built and deployed as a **Next.js Node.js Server (`next build` + `next start`)**, not a purely static HTML export (`output: 'export'`). Running the Node.js server runtime is required for:

1. **Internationalization Proxy (`src/proxy.ts`)**: Handles locale negotiation and clean URL routing via `next-intl` (`localePrefix: 'as-needed'` — English served at `/`, German served at `/de`).
2. **Server-Side Password Protection (`PasswordGate`)**:
   - When `SITE_PASSWORD` is configured in the server runtime environment (e.g. on Staging), `src/proxy.ts` enforces access control on **every incoming request** (including statically pre-rendered SSG pages and dynamic 404 routes) by checking the `httpOnly` HMAC-SHA256 cookie (`crew_access_token`) and internally rewriting unauthenticated requests to `/unlock`.
   - Password verification runs **exclusively on the server** via Next.js Server Actions (`src/lib/auth/passwordActions.ts`). Neither the password nor the expected token is ever bundled into client-side JavaScript.
   - Manually forged cookies are rejected and stripped by `src/proxy.ts`.
   - **Important for Production**: Leave `SITE_PASSWORD` empty or **completely unset** in Production CI/CD variables (do not set it in runtime either). When `SITE_PASSWORD` is unset, `src/proxy.ts` bypasses the gate completely and all pages are served directly as pure SSG HTML (with normal 404 handling).
3. **On-the-fly Image Optimization (`next/image`)**: Automatic WebP/AVIF resizing and caching.

---

## 3. Environment Variables

Copy `.env.example` to `.env.local` (for development) or configure the variables in your deployment environment / `.env.production`:

```bash
cp .env.example .env.production
```

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | `https://crewrepublic.de` | Public canonical base URL (without trailing slash). Used to generate SEO metadata, `canonical` links, `hreflang` alternates (`en` / `de`), and OpenGraph tags. Set to the staging domain on staging (e.g. `https://staging.crewrepublic.de`) and production domain on live (`https://crewrepublic.de`). |
| `NEXT_PUBLIC_ALLOW_INDEXING` | No | `false` | Controls search engine indexing (`robots.txt` and `<meta name="robots">`). Keep `false` on staging/dev (`Disallow: /`, `noindex, nofollow`) and set to `true` on production to allow indexing and expose `/sitemap.xml`. |
| `NEXT_PUBLIC_ENABLE_ETRACKER` | No | `false` | Controls whether the **etracker 6.0** analytics script (`_etLoader`, `data-block-cookies="true"`) is injected into `<head>` in `src/app/[locale]/layout.tsx`. Always disabled during local development (`NODE_ENV !== 'production'`). Set to `false` on staging (unless testing analytics) and `true` on production. |
| `NEXT_PUBLIC_ETRACKER_CODE` | No | `1BEBdV` | etracker account secure code (`data-secure-code`) used when `NEXT_PUBLIC_ENABLE_ETRACKER=true`. |
| `SITE_PASSWORD` | No | *(empty — disabled)* | Server-only password for staging/pre-launch protection. If set at runtime, `src/proxy.ts` protects all routes (both SSG pages and dynamic routes). **Must remain empty/unset on Production** (otherwise dynamic routes such as 404 will trigger the PasswordGate). |
| `SITE_PASSWORD_SECRET` | No | *(derived from `SITE_PASSWORD`)* | Optional server-only cryptographic secret key used to sign the `httpOnly` HMAC-SHA256 access cookie (`crew_access_token`). Recommended when `SITE_PASSWORD` is enabled (e.g. a 32-byte random hex string). |
| `NODE_ENV` | **Yes** | `production` | Must be set to `production` when building and running on staging/production servers. |
| `PORT` | No | `3000` | Internal TCP port on which `next start` listens. |

---

## 4. Generating the Production Build & Starting the Server

### Step 1: Install dependencies
Use `npm ci` to perform a clean, deterministic installation from `package-lock.json`:

```bash
npm ci
```

### Step 2: Generate the production build
Note: `NEXT_PUBLIC_SITE_URL` is inlined into static metadata during build time and should be present in the environment (or `.env.production`) when running `npm run build`:

```bash
npm run build
```

This compiles TypeScript, bundles client/server modules with Turbopack, and pre-renders localized routes into `.next/`.

### Step 3: Start the production Node.js server
```bash
npm run start
# Or specify a custom port:
PORT=3000 npm run start
```

For process management in production/staging environments, run `npm run start` under **systemd**, **PM2**, or a **Docker** container.

### Local Development
```bash
npm run dev
```
Opens the development server at [http://localhost:3000](http://localhost:3000).

### Code Quality & Linting
```bash
npm run lint
npx tsc --noEmit
```

### Sitemap & `lastmod` Maintenance (`src/app/sitemap.ts`)
Each route in `src/app/sitemap.ts` defines an explicit `lastModified` date (`YYYY-MM-DD`) instead of using the dynamic build timestamp (`new Date()`). Whenever you update the content of a specific page, update only that route's `lastModified` value in the same commit so search engines receive accurate change signals.

---

## 5. Docker (Production & Local Development)

The repository includes a multi-stage `Dockerfile` (using Next.js `output: "standalone"`), `docker-bake.hcl`, `.dockerignore`, `docker-compose.yml` (for Production/Staging), and `docker-compose.dev.yml` (for Local Development with Hot Reload).

The images are built with [docker buildx bake](https://docs.docker.com/build/bake/) on the Bitburger CI worker image (`docker-ci-worker/node:node-24-alpine`, Node.js 24 on Alpine); the production server runs on the Bitburger base image `docker-base-images/node/24-common:v1-alpine` (Node.js 24, Alpine, non-root user `node`). Builder and runner share the same libc (musl), so native module prebuilds such as `sharp` resolve directly for the runtime.

- Build: `docker buildx bake`
- Deploy: `docker compose up -d --pull=always --always-recreate-deps --remove-orphans --wait`

The GitLab CI pipeline builds and pushes the image as `${CI_REGISTRY_IMAGE}/app:${CI_COMMIT_REF_SLUG}` (`build:docker`) and deploys the compose stack via SSH for the `staging` and `main` branches (`deploy:docker`). A CycloneDX SBOM is generated and uploaded to Dependency Track for `main`.

### Environment variables (deployment)

GitLab CI/CD provides `CI_REGISTRY`, `CI_REGISTRY_IMAGE`, `CI_COMMIT_REF_SLUG`, `CI_COMMIT_BRANCH`, `CI_PROJECT_TITLE` and `CI_PROJECT_URL`. Deployment specific:

- `EXTERNAL_PORT`: Host port published for the app container (default in CI: `3032`, per wiki "Infrastruktur")
- `SITE_URL`: Public site URL, maintained as an environment-scoped CI/CD variable in the GitLab project settings (staging: `https://dev-docker-crewrepublic-de.k1net.de`, production: `https://www.crewrepublic.de`); used as GitLab environment URL and as build-time `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SITE_URL`: Public canonical base URL, derived from `SITE_URL` in `build:docker`/`deploy:docker`
- `NEXT_PUBLIC_ALLOW_INDEXING`: Build-time variable controlling `robots.txt` and `<meta name="robots">` (`false` by default in `Dockerfile` / `docker-bake.hcl`). **Must be set to `true` for Production (`main`)** in GitLab CI/CD Variables and kept `false` on Staging.
- `NEXT_PUBLIC_ENABLE_ETRACKER`: Build-time variable controlling etracker 6.0 injection (`false` by default in `Dockerfile` / `docker-bake.hcl`). **Must be set to `true` for Production (`main`)** and kept `false` on Staging.
- `SITE_PASSWORD` / `SITE_PASSWORD_SECRET`: Optional server-side password protection, set as protected/masked CI/CD variables for **Staging only** (leave unset on Production).

> **Important (Production vs. Staging Builds):** All `NEXT_PUBLIC_*` variables (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ALLOW_INDEXING`, `NEXT_PUBLIC_ENABLE_ETRACKER`) are inlined at **build time** (`npm run build` / `docker buildx bake`). **Do not promote or reuse a Docker image built for Staging on Production.** Always run a dedicated Production build (`build:docker` on `main`) with `NEXT_PUBLIC_ALLOW_INDEXING=true` and `NEXT_PUBLIC_ENABLE_ETRACKER=true` so Production is not accidentally deployed with `noindex` or disabled analytics.

### Production / Staging with Docker Compose
```bash
docker buildx bake
docker compose up -d --pull=always --always-recreate-deps --remove-orphans --wait
```
This builds the `runner` stage and starts the standalone server at `http://localhost:3000` (`EXTERNAL_PORT` on the host). The container runs with a read-only root filesystem; the Next.js runtime cache (`.next/cache`), `/tmp` and `/run` are mounted as tmpfs.

### Local Development with Docker Compose (Hot Reload)
```bash
docker compose -f docker-compose.dev.yml up --build
```
This runs the `dev` stage (`npm run dev`) with volume mounts for instant hot reloading at `http://localhost:3000`.

---

## 6. Web Server Configuration Requirements (Nginx Reverse Proxy)

In a standard staging or production setup, place **Nginx** (or Apache / Traefik / Caddy) as a reverse proxy in front of the Next.js Node.js server (`127.0.0.1:3000`).

### Key Web Server Requirements:
1. **Reverse Proxy & Forwarded Headers**: Forward `Host`, `X-Real-IP`, `X-Forwarded-For`, and `X-Forwarded-Proto` so `src/proxy.ts` (`next-intl`) and Server Actions resolve the correct domain, protocol, and locale redirects.
2. **Immutable Static Assets (`/_next/static/`)**: Files under `/_next/static/` use content hashes in their filenames and should be cached with `Cache-Control: public, max-age=31536000, immutable`.
3. **Gzip / Brotli Compression**: Enable compression for `application/json` (crucial for Lottie animation JSON files under `/images/*/animations/*.json`), `text/css`, `application/javascript`, `image/svg+xml`, and `font/woff2`.
4. **CI/CD Pipeline (`.gitlab-ci.yml`)**: The pipeline runs `code_quality:eslint` and `code_quality:typecheck` on the `docker-ci-worker/node:node-24-alpine` image, a Trivy security scan, then builds and pushes the Docker image via buildx bake (`build:docker`) and deploys the compose stack (`deploy:docker`) for `staging` and `main` (staging to `dockman101`, production to `dockman112`, port `3032`).

### Example Nginx Configuration:

```nginx
server {
    listen 80;
    server_name crewrepublic.de www.crewrepublic.de;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name crewrepublic.de www.crewrepublic.de;

    # SSL certificates (e.g. Let's Encrypt)
    # ssl_certificate     /etc/letsencrypt/live/crewrepublic.de/fullchain.pem;
    # ssl_certificate_key /etc/letsencrypt/live/crewrepublic.de/privkey.pem;

    # Enable Gzip compression (important for Lottie JSON payloads & JS bundles)
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        application/json
        application/javascript
        application/xml+rss
        image/svg+xml
        font/woff2;

    # Long-term immutable cache for hashed Next.js build assets
    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # Public static assets (images, fonts, Lottie JSON animations)
    location /images/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        add_header Cache-Control "public, max-age=86400, stale-while-revalidate=604800";
    }

    # Main Next.js application & i18n proxy
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```
