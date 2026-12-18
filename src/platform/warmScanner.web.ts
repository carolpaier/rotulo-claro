import { prepareZXingModule } from 'barcode-detector';

// No navegador do iPhone não existe leitor de código de barras nativo, então o app usa
// um leitor em WebAssembly (~1 MB). Por padrão ele seria baixado de um CDN externo só na
// primeira leitura, o que deixava a câmera lenta. Aqui ele vem do próprio site e começa a
// carregar assim que o app abre.
let started = false;

export function warmScanner() {
  if (started) return;
  started = true;
  try {
    const wasmUrl = new URL('zxing_reader.wasm', document.baseURI).href;
    prepareZXingModule({
      overrides: {
        locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? wasmUrl : prefix + path),
      },
      fireImmediately: true,
    }).catch(() => {});
  } catch {
    // Se falhar, a leitura continua funcionando do jeito padrão.
  }
}
