import { existsSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import { defineNuxtModule } from "nuxt/kit"

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  hooks: {
    "prepare:types"() {
      const dotNuxt = resolve(process.cwd(), ".nuxt")
      const serverTsConfig = resolve(dotNuxt, "tsconfig.server.json")
      if (!existsSync(serverTsConfig)) {
        writeFileSync(serverTsConfig, JSON.stringify({
          compilerOptions: {
            target: "ESNext",
            module: "ESNext",
            moduleResolution: "Bundler",
            strict: true,
            skipLibCheck: true,
            allowJs: true,
            resolveJsonModule: true,
            isolatedModules: true,
            verbatimModuleSyntax: true,
            allowArbitraryExtensions: true,
            noEmit: true,
            lib: ["ESNext", "DOM", "DOM.Iterable", "WebWorker"],
            types: ["node"]
          },
          include: [
            resolve(dotNuxt, "nuxt.d.ts"),
            "../server/**/*"
          ],
          exclude: ["../node_modules", "../dist"]
        }, null, 2))
      }
    }
  },
  modules: [
    "vue-sonner/nuxt",
    "nuxt-lucide-icons",
    "@nuxt/eslint",
    "@pinia/nuxt",
    "@nuxtjs/i18n",
    "@nuxt/fonts",
    defineNuxtModule({
      meta: { name: "fonts-og-only" },
      setup(_options, nuxt) {
        // @nuxt/fonts emits one global stylesheet for every `global: true`
        // family. The page must not ship the local Noto Sans SC faces (the
        // CDN link in app.head covers those), but nuxt-og-image reads the
        // same template when resolving fonts for server-side renders.
        // Dropping it from the CSS entry list leaves the template available
        // to OG while keeping the 4 MB faces out of the page bundle.
        // Nunito's @font-face rules live in main.css instead.
        nuxt.hook("modules:done", () => {
          nuxt.options.css = nuxt.options.css.filter((entry) => {
            const src = typeof entry === "string" ? entry : entry?.src
            return src !== "#build/nuxt-fonts-global.css"
          })
        })
      },
    }),
    "@nuxt/image",
    "nuxt-og-image",
    "nuxt-seo-utils",
    "nuxt-schema-org",
    "@nuxtjs/robots",
    "@nuxtjs/sitemap",
    "@unlazy/nuxt",
  ],
  site: {
    url: "https://solian.app",
  },
  i18n: {
    strategy: "no_prefix",
    defaultLocale: "en",
    locales: [
      { code: "en", language: "en-US", name: "English", file: "en.json" },
      { code: "zh", language: "zh-CN", name: "简体中文", file: "zh-CN.json" },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: "i18n_locale",
      redirectOn: "root",
      fallbackLocale: "en",
      alwaysRedirect: false,
    },
  },
  fonts: {
    families: [
      {
        name: "Nunito",
        src: "/fonts/Nunito-Regular.woff2",
        weight: 400,
        style: "normal",
        global: true,
      },
      {
        name: "Nunito",
        src: "/fonts/Nunito-Italic.woff2",
        weight: 400,
        style: "italic",
        global: true,
      },
      {
        name: "Nunito",
        src: "/fonts/Nunito-Bold.woff2",
        weight: 700,
        style: "normal",
        global: true,
      },
      {
        name: "Nunito",
        src: "/fonts/Nunito-BoldItalic.woff2",
        weight: 700,
        style: "italic",
        global: true,
      },
      {
        name: "Nunito",
        src: "/fonts/Nunito-SemiBold.woff2",
        weight: 600,
        style: "normal",
        global: true,
      },
      {
        name: "Nunito",
        src: "/fonts/Nunito-ExtraBold.woff2",
        weight: 800,
        style: "normal",
        global: true,
      },
      // A full CJK face is ~4 MB per weight, so the page loads Noto Sans SC
      // from Fontsource's CDN instead (see `app.head` below). These local
      // copies are registered globally only so nuxt-og-image, which renders
      // server-side and cannot pull the CDN stylesheet, can use them. Their
      // generated @font-face rules are removed from the page bundle below.
      // `preload: false` keeps the 4 MB files out of the page's preload hints.
      {
        name: "Noto Sans SC",
        src: "/fonts/NotoSansSC-Regular.woff2",
        weight: 400,
        style: "normal",
        global: true,
        preload: false,
      },
      {
        name: "Noto Sans SC",
        src: "/fonts/NotoSansSC-Bold.woff2",
        weight: 600,
        style: "normal",
        global: true,
        preload: false,
      },
      {
        name: "Noto Sans SC",
        src: "/fonts/NotoSansSC-Bold.woff2",
        weight: 700,
        style: "normal",
        global: true,
        preload: false,
      },
      {
        name: "Noto Sans SC",
        src: "/fonts/NotoSansSC-Bold.woff2",
        weight: 800,
        style: "normal",
        global: true,
        preload: false,
      },
    ],
  },
  css: [
    "~/assets/css/main.css",
  ],
  components: [
    {
      path: "~/components",
      pathPrefix: false,
    },
  ],
  experimental: {
    viewTransition: true,
    defaults: {
      nuxtLink: {
        prefetchOn: {
          visibility: false,
          interaction: true,
        },
      },
    },
  },
  image: {
    inject: false,
    quality: 80,
    format: ["webp", "jpg"],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
      og: 900,
    },
    providers: {
      solian: {
        provider: "ipx",
        options: {
          baseURL: "https://api.solian.app/drive/files",
        },
      },
    },
  },
  ogImage: {
    enabled: true,
    security: {
      renderTimeout: 60000,
    },
  },
  app: {
    head: {
      title: "Solar Network",
      titleTemplate: "%s · Solar Network",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content: "Explore posts, realms, and publishers on Solar Network.",
        },
        { name: "theme-color", content: "#4f46e5" },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Solar Network" },
        { property: "og:title", content: "Solar Network" },
        {
          property: "og:description",
          content: "Explore posts, realms, and publishers on Solar Network.",
        },
        { property: "og:image", content: "/og-image.png" },
        { property: "og:url", content: "https://solian.app" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "Solar Network" },
        {
          name: "twitter:description",
          content: "Explore posts, realms, and publishers on Solar Network.",
        },
        { name: "twitter:image", content: "/og-image.png" },
      ],
      link: [
        { rel: "icon", type: "image/png", href: "/favicon.png" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        // Noto Sans SC for the page comes from Fontsource on jsDelivr. Its
        // unicode-range splits mean a reader only downloads the CJK glyph
        // subsets the page actually uses, instead of two 4 MB faces.
        { rel: "preconnect", href: "https://cdn.jsdelivr.net", crossorigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-sc@5.3.2/400.css",
        },
        {
          rel: "stylesheet",
          href: "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-sc@5.3.2/700.css",
        },
      ],
      script: [
        {
          async: true,
          src: "https://www.googletagmanager.com/gtag/js?id=G-367XGTWCK9",
        },
        {
          children: [
            "window.dataLayer = window.dataLayer || [];",
            "function gtag(){dataLayer.push(arguments);}",
            "gtag('js', new Date());",
            "gtag('config', 'G-367XGTWCK9');",
          ].join("\n"),
        },
      ],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  lucide: {
    namePrefix: "icon",
  },
  // The API is called directly from the browser, so there is no server-side
  // session to configure here: no cookie relay, no internal proxy target.
  // `apiBaseUrl` is the one address everything (requests, OG tags, sitemap)
  // derives from.
  runtimeConfig: {
    public: {
      apiBaseUrl: "https://api.solian.app",
      fileBaseUrl: "https://api.solian.app/drive/files",
    },
  },
  site: {
    url: "https://solian.app",
    name: "Solar Network",
    description: "Explore posts, realms, and publishers on Solar Network.",
    defaultLocale: "en",
  },
  schemaOrg: {
    identity: {
      type: "Organization",
      name: "Solar Network",
      url: "https://solian.app",
      logo: "https://solian.app/favicon.png",
      sameAs: ["https://github.com/solsynth", "https://twitter.com/solsynth"],
    },
  },
  sitemap: {
    gzip: true,
    exclude: [
      "/admin/**",
      "/auth/**",
      "/api/**",
      "/compose",
      "/tickets/**",
      // Pulsar share pages are generated previews of third-party works, not
      // canonical content. They stay reachable but out of search indexes.
      "/share/**",
      "/m/**",
    ],
    defaults: {
      changefreq: "daily",
      priority: 0.7,
    },
  },
  robots: {
    allow: "/",
    disallow: [
      "/admin",
      "/auth",
      "/api",
      "/compose",
      // Pulsar share previews (/share/m/:id and the /m/:id shorthand).
      "/share/m",
      "/m/",
    ],
    sitemap: "https://solian.app/sitemap.xml",
  },
  nitro: {
    // Must be absolute: Nitro registers virtual dev modules at
    // `join(buildDir, "<name>.mjs")`, and a relative buildDir makes the dev
    // bundle emit an unresolvable relative import for
    // `dev-request-context.mjs` (e.g. `/Users/server/.nitro/...`), which
    // crashes the dev worker on every request.
    buildDir: resolve(process.cwd(), ".nitro"),
    // Surfaces that moved to dedicated products. Chat, Pet, Drive and Mail no
    // longer live in this app; every request under their old prefixes must
    // land on the product's own domain, whatever the host (solian.app,
    // legacy.solian.app, mail.solarpass.one, …).
    routeRules: {
      // The feed is the app's root now. `/timeline` was its address for as
      // long as a landing page owned `/`, so inbound links keep resolving to
      // the one shelf they always meant.
      "/timeline": { redirect: { to: "/", statusCode: 301 } },
      "/chat": { redirect: { to: "https://solian.app", statusCode: 301 } },
      "/chat/**": { redirect: { to: "https://solian.app", statusCode: 301 } },
      "/pet": { redirect: { to: "https://pet.solian.app", statusCode: 301 } },
      "/pet/**": { redirect: { to: "https://pet.solian.app", statusCode: 301 } },
      "/drive": { redirect: { to: "https://solarpass.one", statusCode: 301 } },
      "/drive/**": { redirect: { to: "https://solarpass.one", statusCode: 301 } },
      "/mail": { redirect: { to: "https://solarpass.one", statusCode: 301 } },
      "/mail/**": { redirect: { to: "https://solarpass.one", statusCode: 301 } },
    },
    storage: {
      root: {
        driver: "fs",
        readOnly: true,
        base: ".",
      },
      src: {
        driver: "fs",
        readOnly: true,
        base: "app",
      },
      build: {
        driver: "fs",
        base: "./.nuxt",
      },
      cache: {
        driver: "fs",
        base: "./.nuxt/cache",
      },
    },
  },
});
