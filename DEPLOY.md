# 🚀 Guia de Deploy

Este guia mostra como fazer deploy do Anime Quiz Game em diferentes plataformas.

## 📦 Build de Produção

### Preparar o Build

```bash
# Instalar dependências
npm install

# Criar build otimizado
npm run build

# Preview do build localmente
npm run preview
```

O build será gerado na pasta `dist/` com:
- HTML, CSS e JS minificados
- Assets otimizados
- Source maps (opcional)

## 🌐 Deploy Gratuito

### 1. Vercel (Recomendado) ⚡

**Vantagens:**
- Deploy automático do GitHub
- CDN global
- SSL grátis
- Domínio customizado grátis

**Passos:**

1. Crie uma conta em [vercel.com](https://vercel.com)
2. Instale o Vercel CLI (opcional):
```bash
npm install -g vercel
```

3. **Deploy via GitHub:**
   - Conecte seu repositório no dashboard da Vercel
   - Selecione o framework "Vite"
   - Deploy automático a cada push

4. **Deploy via CLI:**
```bash
vercel
```

**Configuração (`vercel.json`):**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

### 2. Netlify 🎯

**Vantagens:**
- Interface amigável
- Deploy contínuo
- Formulários e functions grátis

**Passos:**

1. Crie uma conta em [netlify.com](https://netlify.com)
2. Conecte seu repositório
3. Configure:
   - Build command: `npm run build`
   - Publish directory: `dist`

**Configuração (`netlify.toml`):**
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### 3. GitHub Pages 📄

**Passos:**

1. Instale `gh-pages`:
```bash
npm install -D gh-pages
```

2. Adicione scripts no `package.json`:
```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

3. Configure `base` no `vite.config.ts`:
```typescript
export default defineConfig({
  base: '/nome-do-repositorio/',
  plugins: [react()],
})
```

4. Deploy:
```bash
npm run deploy
```

5. Ative Pages no GitHub:
   - Settings → Pages
   - Source: gh-pages branch

### 4. Cloudflare Pages ☁️

**Vantagens:**
- CDN ultrarrápido
- Analytics grátis
- Web Workers

**Passos:**

1. Crie uma conta em [pages.cloudflare.com](https://pages.cloudflare.com)
2. Conecte seu repositório
3. Configure:
   - Framework preset: `Vite`
   - Build command: `npm run build`
   - Build output directory: `dist`

### 5. Railway 🚂

**Passos:**

1. Crie conta em [railway.app](https://railway.app)
2. "New Project" → "Deploy from GitHub"
3. Selecione seu repositório
4. Railway detecta Vite automaticamente

## 🔧 Configurações de Produção

### Vite Config

Crie/edite `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false, // Desabilitar para produção
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
        },
      },
    },
  },
  server: {
    port: 5173,
  },
})
```

### Environment Variables

Crie `.env.production`:

```env
VITE_API_URL=https://api.jikan.moe/v4
VITE_APP_NAME=Anime Quiz Game
VITE_ENABLE_ANALYTICS=true
```

Usar no código:

```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

### Otimizações

**1. Code Splitting**

```typescript
// Lazy load de componentes
const GuessAnime = lazy(() => import('./games/GuessAnime'));
const GuessCharacter = lazy(() => import('./games/GuessCharacter'));

// No render
<Suspense fallback={<Loading />}>
  <GuessAnime />
</Suspense>
```

**2. Imagens Otimizadas**

```bash
# Comprimir imagens
npm install -D vite-plugin-image-optimizer

# vite.config.ts
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'

plugins: [
  react(),
  ViteImageOptimizer(),
]
```

**3. Compression**

```bash
# Gzip/Brotli
npm install -D vite-plugin-compression

# vite.config.ts
import compression from 'vite-plugin-compression'

plugins: [
  react(),
  compression(),
]
```

## 📊 Analytics

### Google Analytics

```bash
npm install react-ga4
```

```typescript
// src/main.tsx
import ReactGA from 'react-ga4';

ReactGA.initialize('G-XXXXXXXXXX');
ReactGA.send('pageview');
```

### Vercel Analytics

```bash
npm install @vercel/analytics
```

```typescript
// src/App.tsx
import { Analytics } from '@vercel/analytics/react';

function App() {
  return (
    <>
      <YourApp />
      <Analytics />
    </>
  );
}
```

## 🔒 Segurança

### Headers de Segurança

**Netlify (`netlify.toml`):**
```toml
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    X-XSS-Protection = "1; mode=block"
    Referrer-Policy = "no-referrer"
```

**Vercel (`vercel.json`):**
```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        }
      ]
    }
  ]
}
```

## 🎯 SEO

### Meta Tags

```html
<!-- public/index.html -->
<head>
  <meta name="description" content="Teste seus conhecimentos sobre anime! Mini games divertidos para fãs de anime.">
  <meta name="keywords" content="anime, quiz, jogo, manga, personagens">
  
  <!-- Open Graph -->
  <meta property="og:title" content="Anime Quiz Game">
  <meta property="og:description" content="Teste seus conhecimentos sobre anime!">
  <meta property="og:image" content="/og-image.jpg">
  <meta property="og:url" content="https://seu-site.com">
  
  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Anime Quiz Game">
  <meta name="twitter:description" content="Teste seus conhecimentos sobre anime!">
  <meta name="twitter:image" content="/twitter-image.jpg">
</head>
```

### Sitemap

Crie `public/sitemap.xml`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://seu-site.com/</loc>
    <lastmod>2024-01-01</lastmod>
    <priority>1.0</priority>
  </url>
</urlset>
```

### robots.txt

Crie `public/robots.txt`:

```
User-agent: *
Allow: /
Sitemap: https://seu-site.com/sitemap.xml
```

## 🔍 Monitoramento

### Sentry (Error Tracking)

```bash
npm install @sentry/react
```

```typescript
// src/main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-dsn",
  integrations: [
    new Sentry.BrowserTracing(),
    new Sentry.Replay(),
  ],
  tracesSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});
```

## 📱 PWA (Progressive Web App)

```bash
npm install -D vite-plugin-pwa
```

```typescript
// vite.config.ts
import { VitePWA } from 'vite-plugin-pwa'

plugins: [
  react(),
  VitePWA({
    registerType: 'autoUpdate',
    manifest: {
      name: 'Anime Quiz Game',
      short_name: 'AnimeQuiz',
      description: 'Teste seus conhecimentos sobre anime!',
      theme_color: '#667eea',
      icons: [
        {
          src: 'icon-192.png',
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: 'icon-512.png',
          sizes: '512x512',
          type: 'image/png'
        }
      ]
    }
  })
]
```

## ✅ Checklist de Deploy

- [ ] Código testado localmente
- [ ] Build de produção funciona (`npm run build`)
- [ ] Variáveis de ambiente configuradas
- [ ] Meta tags de SEO adicionadas
- [ ] Imagens otimizadas
- [ ] Analytics configurado
- [ ] Error tracking configurado
- [ ] HTTPS habilitado
- [ ] Domínio customizado (opcional)
- [ ] PWA configurado (opcional)

## 🆘 Troubleshooting

### Build falha

```bash
# Limpar cache
rm -rf node_modules
rm package-lock.json
npm install

# Limpar cache do Vite
rm -rf dist
rm -rf .vite
```

### API CORS issues

Se tiver problemas de CORS em produção, configure proxy no `vite.config.ts`:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'https://api.jikan.moe',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '')
    }
  }
}
```

### Rotas não funcionam

Adicione redirecionamentos no seu provedor:

**Netlify:**
```
/* /index.html 200
```

**Vercel:**
Automático com SPA detection

## 📞 Suporte

- [Vercel Docs](https://vercel.com/docs)
- [Netlify Docs](https://docs.netlify.com)
- [Vite Deploy Guide](https://vitejs.dev/guide/static-deploy.html)

---

**Bom deploy! 🚀**
