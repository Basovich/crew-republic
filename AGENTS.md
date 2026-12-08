<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# CREW Republic - Project Guidelines & Rules

Цей документ містить фундаментальні правила, архітектурні вимоги та стандарти розробки для проекту **CREW Republic**.

---

## 🛠 1. Git та безпека (STRICTLY FORBIDDEN)
- **Заборона комітів та пушів**: ШІ-асистенту **СУВОРО ЗАБОРОНЕНО** виконувати `git commit` або `git push`. Це правило є абсолютним і діє навіть за прямого запиту користувача. Всі коміти та пуші виконуються виключно користувачем вручну.
- **Чистота репозиторію**: Службові файли ШІ-агентів (`AGENTS.md`, `GEMINI.md`, `.agents/`) та локальні файли оточення (`.env.local`) обов'язково повинні залишатися в `.gitignore` і не згадуватися в `README.md`.

---

## 🏗 2. Архітектура та стек
- **Next.js 16.4.6 (App Router, Turbopack)**:
  - Сувора типізація TypeScript (`strict: true`, **жодного `any`**), розташування коду в директорії `src/`.
  - Конфігурація `output: "standalone"` у `next.config.ts` для самодостатньої продакшн/Docker збірки (`.next/standalone/server.js`).
- **Локалізація (`next-intl`)**:
  - Дві мови: **`en`** (основна, за замовчуванням на чистому кореневому шляху `/`) та **`de`** (на шляху `/de`).
  - Використовувати конвенцію Next.js 16 **`src/proxy.ts`** (замість застарілого `middleware.ts`).
  - Конфігурація роутингу в `src/i18n/routing.ts` з `localePrefix: 'as-needed'`.
  - Всі тексти та інтерфейсні рядки обов'язково виносяться у словники перекладів (`src/messages/en.json`, `src/messages/de.json`). Жодного хардкоду мовного тексту в JSX!
- **Стилізація (SCSS Modules)**:
  - Використовувати виключно SCSS / SASS модулі (`*.module.scss`).
  - Глобальні токени та палітра: `src/styles/_variables.scss`.
  - **Обов'язкове використання міксинів (`src/styles/_mixins.scss`)**:
    - Завжди імпортувати: `@use '@/styles/variables' as *;` та `@use '@/styles/mixins' as *;`.
    - **Адаптивність (Responsive)**: **СУВОРО ЗАБОРОНЕНО** писати сирі `@media (min-width: ...)`. Обов'язково використовувати міксин `@include responsive($breakpoint)` (`xsm` [410px], `sm` [640px], `md` [768px], `lg` [1024px], `xl` [1280px], `xxl` [1536px]) або `@include mobile-landscape`.
    - **Hover-стани**: **СУВОРО ЗАБОРОНЕНО** писати сирі `@media (any-hover: hover) { &:hover { ... } }` або `&:hover` без медіа-запиту. Обов'язково використовувати міксин `@include hover { ... }`.
    - **Розташування**: усі міксини адаптивності та ховеру повинні розташовуватися виключно **всередині відповідного селектора** (ніколи в кінці файлу окремими блоками).
    - **Фокус**: обов'язковий стиль `:focus-visible` для інтерактивних елементів.

---

## 🎬 3. Стандарти анімацій (GSAP, Lenis, Lottie)

### 3.1. Lenis (`SmoothScrollProvider`)
- Провайдер плавного скролу в `src/components/SmoothScrollProvider/SmoothScrollProvider.tsx`.
- **Єдиний RAF-тикер**: Lenis синхронізований із GSAP ScrollTrigger через `gsap.ticker.add((time) => lenis.raf(time * 1000))`. Не створювати дублюючі `requestAnimationFrame` цикли.
- **Cleanup**: обов'язково знищувати інстанс Lenis (`lenis.destroy()`) при демонтажі.
- **Доступність**: перевіряти медіа-запит `prefers-reduced-motion: reduce`.

### 3.2. GSAP (GreenSock) & ScrollTrigger
- Використовувати `@gsap/react` з хуком **`useGSAP`** та обов'язковим параметром `scope` (ref на кореневий контейнер компонента).
- Уникати Layout Thrashing у `gsap.ticker`: ніколи не викликати `offsetWidth` / `getBoundingClientRect()` на кожному кадрі RAF (кешувати геометрію через `ResizeObserver` та використовувати `gsap.quickSetter`).
- Не змішувати `ScrollTrigger` трансформації по осі Y та циклічні трансформації по осі X на одному й тому ж DOM-елементі (розносити на окремі обгортки, як `.parallaxWrapper` та `.sliderTrack` у `HeroSlider`).
- Використовувати `IntersectionObserver`, щоб ставити на паузу фонові тікери, коли секція виходить за межі в'юпорта.

### 3.3. Lottie та сторінки пива (`BeerExperience`)
- Сторінки сортів пива (`/drunken-sailor`, `/jackpot`, `/fireside`) побудовані на єдиному універсальному компоненті `src/components/BeerExperience/BeerExperience.tsx` із конфігураціями в `drunkenSailorConfig.ts`, `jackpotConfig.ts`, `firesideConfig.ts`.
- Фонове передзавантаження кадрів здійснюється через `DrunkenSailorPreloader`, `JackpotPreloader`, `FiresidePreloader`.
- Скрол-навігація (`handleScrollToSection`) вирівнює цільові секції відносно стабільних координат `.stickyStage` та `.bottleViewport`, а для останньої секції `#shop` паркує бокал/банку рівно за `20px` над кнопкою `shopButtonRef`, де завершується 100% оберту Lottie.

---

## 🔐 4. Серверна безпека, гейти та аналітика

### 4.1. Серверний `PasswordGate` (`src/lib/auth/passwordGate.ts`, `passwordActions.ts`, `src/proxy.ts`)
- **Жодних секретів у клієнтському бандлі**: Пароль зчитується виключно на сервері зі змінної оточення `process.env.SITE_PASSWORD`. Заборонено хардкодити паролі чи токени у файлах, що імпортуються клієнтськими компонентами.
- **Умовний рендеринг у `layout.tsx`**: Якщо `SITE_PASSWORD` не заданий або порожній (`isPasswordGateEnabled() === false`), компонент `<PasswordGate>` взагалі не монтується у `src/app/[locale]/layout.tsx`, віддаючи чистий SSR HTML.
- **Криптографічна кука**: При успішному введенні пароля через Server Action (`verifyPasswordGateAction`) сервер встановлює `httpOnly`, `SameSite=Lax`, `Secure` куку `crew_access_token` із підписом **HMAC-SHA256** (від `SITE_PASSWORD` та опціонального `SITE_PASSWORD_SECRET`). Невалідні або підроблені куки автоматично видаляються в `src/proxy.ts`.

### 4.2. Віковий гейт `AgeGate` (`src/components/AgeGate`)
- Перевірка віку (16+ / 18+) для відвідувачів сайту пивоварні.

### 4.3. Аналітика `etracker 6.0` (`src/app/[locale]/layout.tsx`)
- Скрипт `_etLoader` рендериться у `<head>` між `<html>` та `<body>`.
- **Локальна розробка**: Завжди вимкнений, коли `process.env.NODE_ENV !== 'production'`.
- **Staging / Production**: Вмикається лише тоді, коли `NEXT_PUBLIC_ENABLE_ETRACKER=true` (код акаунта: `NEXT_PUBLIC_ETRACKER_CODE`, за замовчуванням `1BEBdV`).

---

## 🔍 5. Максимальне SEO та Core Web Vitals

- Лише **один тег `<h1>`** на кожній сторінці, сувора ієрархія `<h1>` ➔ `<h2>` ➔ `<h3>`.
- Кожна сторінка експортує `generateMetadata()` з унікальними `title`, `description`, `alternates.languages` (`en`/`de`), `canonical` (на базі `process.env.NEXT_PUBLIC_SITE_URL || 'https://crewrepublic.de'`) та OpenGraph.
- **Sitemap (`src/app/sitemap.ts`)**: для кожного маршруту в `ROUTES` використовується явна дата `lastModified` (`YYYY-MM-DD`), а не динамічний `new Date()`. При зміні контенту конкретної сторінки обов'язково оновлювати її `lastModified` у тому ж коміті (і не оновлювати дати для незмінених сторінок).
- Hero-зображення завантажуються через `next/image` з `priority` та `sizes`.
- Для всіх зображень і контейнерів резервуються розміри (`aspect-ratio` / `width` & `height`) для нульового CLS.

---

## 🧩 6. Універсальні компоненти (Design System & Reusability)

Обов'язково перевикористовувати існуючі компоненти дизайн-системи замість створення сирих HTML-тегів чи дублювання стилів:
1. **`Heading` (`@/components/Heading`)** — єдиний компонент для всіх заголовків (`level`: `'h1'..'h6' | 'tagline' | 'highlight'`, `as`: `'h1'..'h6' | 'p' | 'span' | 'div'`). Писати сирі `<h1>`–`<h6>` заборонено.
2. **`Button` (`@/components/Button`)** — стандартизована кнопка/посилання (`variant`: `'primary' | 'secondary'`, `size`: `'sm' | 'md' | 'lg' | 'giant'`, `alternate`, `href`).
3. **`Header` & `Footer` (`@/components/Header`, `@/components/Footer`)** — глобальні навігаційні компоненти з перемикачем мов (`EN` / `DE`).
4. **`PageHero` (`@/components/PageHero`)** — стандартизований Hero-банер для внутрішніх сторінок (`/brand-story`, `/contact`, `/gtc`, `/imprint`, `/privacy-policy`).
5. **`StorySection` (`@/components/StorySection`)** — універсальна 2-колонкова секція «Зображення + Текстовий блок із кнопками» з GSAP-анімацією появи.
6. **`RepresentSection` (`@/components/RepresentSection`)** — рамковий банер з оверлеєм, слайд-шоу або статичним фото, заголовком і кнопками дій.
7. **`BeerExperience` (`@/components/BeerExperience`)** — комплексна інтерактивна сторінка продукту зі sticky 3D Lottie-обертанням, паралаксом штампів/полароїдів та бічним індикатором секцій.
8. **`FloatingActions` (`@/components/FloatingActions`)** — плаваючі кнопки швидких дій (`MENU` / `BUY BETTER BEER`).

---

## 🐳 7. Docker та CI/CD інфраструктура
- **`Dockerfile`**: мультистейдж-збірка на `node:20-alpine` з таргетами `dev` (локальна розробка) та `runner` (продакшн standalone).
- **`docker-compose.yml`**: конфігурація для Production / Staging (`target: runner`).
- **`docker-compose.dev.yml`**: конфігурація для локальної розробки з Hot Reload (`target: dev`).
- **`.gitlab-ci.yml`**: пайплайн GitLab CI (`code_quality:eslint`, `code_quality:typecheck`, `build:production`).


<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
