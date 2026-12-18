// Depois do `expo export --platform web`, transforma o site em um app que
// pode ser adicionado à Tela de Início do iPhone (ícone, nome e tela cheia).
// Uso: node scripts/pwa.js [pasta-do-export]   (padrão: dist)

const fs = require('fs');
const path = require('path');

const dist = path.resolve(process.argv[2] || 'dist');
const icons = path.join(__dirname, '..', 'assets', 'web');
const indexPath = path.join(dist, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error(`Não achei ${indexPath}. Rode antes: npx expo export --platform web`);
  process.exit(1);
}

for (const f of ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) {
  fs.copyFileSync(path.join(icons, f), path.join(dist, f));
}

// Leitor de código de barras (WebAssembly) servido pelo próprio site: ver src/platform/warmScanner.web.ts
fs.copyFileSync(require.resolve('zxing-wasm/reader/zxing_reader.wasm'), path.join(dist, 'zxing_reader.wasm'));

const manifest = {
  name: 'Rótulo Claro',
  short_name: 'Rótulo Claro',
  description: 'Entenda quanto de cada alimento vira açúcar no corpo.',
  lang: 'pt-BR',
  start_url: './',
  scope: './',
  display: 'standalone',
  background_color: '#FFF8F2',
  theme_color: '#FFF8F2',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
};
fs.writeFileSync(path.join(dist, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

const tags = [
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Rótulo Claro">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
  '<meta name="theme-color" content="#FFF8F2" media="(prefers-color-scheme: light)">',
  '<meta name="theme-color" content="#18151F" media="(prefers-color-scheme: dark)">',
].join('\n    ');

let html = fs.readFileSync(indexPath, 'utf8');
html = html.replace(/<html lang="[^"]*"/, '<html lang="pt-BR"');
if (!html.includes('rel="manifest"')) html = html.replace('</head>', `    ${tags}\n  </head>`);
fs.writeFileSync(indexPath, html);
// Página pública da política de privacidade (mesmo texto da tela do app).
const privacy = require('../src/content/privacy.json');
const esc = (t) => String(t).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const sections = privacy.sections
  .map((s) => {
    const ps = (s.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('');
    const items = s.items ? `<ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '';
    return `<section><h2>${esc(s.heading)}</h2>${ps}${items}</section>`;
  })
  .join('\n');
const page = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(privacy.title)}</title>
<link rel="icon" href="icon-192.png">
<style>
:root{color-scheme:light dark;--bg:light-dark(#FFF8F2,#18151F);--ink:light-dark(#2E2538,#F4EFF8);--muted:light-dark(#5C5368,#C9C0D4);--card:light-dark(#FFFFFF,#24202D);--line:light-dark(#E6DCE8,#3B3547);--link:light-dark(#1E6F63,#7FDCC9)}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:720px;margin:0 auto;padding:24px 20px 48px}
h1{font-size:30px;line-height:1.2;margin:0 0 4px}h2{font-size:21px;margin:0 0 8px}
section{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;margin:16px 0}
.muted{color:var(--muted);font-size:16px}a{color:var(--link)}
:focus-visible{outline:3px solid var(--link);outline-offset:2px}
</style>
</head>
<body>
<main>
<h1>${esc(privacy.title)}</h1>
<p class="muted">Atualizada em ${esc(privacy.updated)}</p>
<p>${esc(privacy.intro)}</p>
${sections}
<p><a href="./">Abrir o Rótulo Claro</a></p>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(dist, 'privacidade.html'), page);

console.log('PWA pronto em', dist);
