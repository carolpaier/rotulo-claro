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
console.log('PWA pronto em', dist);
