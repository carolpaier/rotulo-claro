# Rótulo Claro

App para Android e iPhone que ajuda pessoas com diabetes a entender os rótulos dos alimentos. A pessoa lê o código de barras e o app mostra quanto daquele alimento vira açúcar no corpo, em colheres de chá. O Cubinho, um cubo de açúcar, é o guia.

> O app explica e compara rótulos. Ele não substitui o acompanhamento médico, e quem define a meta de carboidrato é o médico ou o nutricionista.

## O que tem na versão 1

- **Início:** ler o código de barras com a câmera, digitar o código ou digitar a tabela da embalagem (para produtos que não estão na base). Embaixo, os últimos produtos consultados.
- **Produto:**
  - Carboidrato na quantidade que a pessoa vai comer, convertido em colheres de chá de açúcar.
  - Ingredientes que viram açúcar (açúcares com outros nomes, farinhas e amidos).
  - Explicação das frases da embalagem (“sem adição”, “zero”, “integral”, “diet”, etc.).
  - Botões **Ouvir** (leitura em voz alta), **Salvar nos favoritos**, **Comi isso** e **Comparar**.
- **Corrigir produto:** corrigir o nome, completar ou corrigir a tabela, informar quantas unidades tem na porção (ex.: 20 g = 4 balas) e anexar uma foto da tabela.
- **Favoritos:** os produtos que a pessoa compra sempre. Abrem mesmo sem internet.
- **Comparar:** dois produtos lado a lado, com o preço. Diz se pagar mais muda alguma coisa.
- **Meu dia:** o que a pessoa comeu hoje, o total de carboidrato e os dias anteriores.
- **Mais:** Saiba mais, Ajustes (tamanho da letra, tema claro ou escuro, nome, dicas) e cópia de segurança (salvar e restaurar).
- **Apresentação guiada** ao abrir o app, com “Não mostrar mais”, e **dicas em cada tela**, que dá para dispensar e mostrar de novo.

### Privacidade

- Tudo fica salvo no aparelho. Com o login do Google (opcional), uma cópia vai para a sua conta no Supabase.
- Para a internet só vai o número do código de barras, para buscar o produto no [Open Food Facts](https://world.openfoodfacts.org).
- O histórico guarda os 15 últimos produtos que não são favoritos. Os mais antigos saem sozinhos.

## Versão web

Endereço: **https://carolpaier.github.io/rotulo-claro/**

A cada envio para a branch `main`, o GitHub Actions roda os testes e publica a versão web no GitHub Pages. No iPhone, abra no Safari e use **Compartilhar › Adicionar à Tela de Início**: o app vira um ícone e o Safari não apaga os dados.

### Login com Google (Supabase)

- Projeto Supabase: `rotulo-claro`. Tabela e regras de acesso em `supabase/schema.sql`.
- O endereço e a chave pública ficam em **Settings › Secrets and variables › Actions › Variables** do repositório: `SUPABASE_URL` e `SUPABASE_ANON_KEY`.
- Para rodar localmente com login, copie `.env.example` para `.env` e preencha.
- Sem essas variáveis, o app funciona normalmente, só que sem conta.

## Como rodar no seu celular

Você precisa do Node.js 20 ou mais novo no notebook e do app **Expo Go** no celular (Play Store ou App Store). O celular e o notebook precisam estar na mesma rede Wi-Fi.

```bash
cd rotulo-claro
npm install
npx expo start
```

Vai aparecer um QR code no terminal. No Android, abra o Expo Go e toque em “Scan QR code”. No iPhone, aponte a câmera para o QR code.

Se o celular não conectar (por exemplo, em rede de empresa), use `npx expo start --tunnel`.

Para ver no navegador (sem câmera): `npx expo start --web`.

## Testes

```bash
npm test            # 67 testes: contas, ingredientes, frases, Open Food Facts, favoritos, backup e contraste das cores
npm run typecheck   # checagem de tipos do TypeScript
```

Todos os botões e campos têm `testID`, para automação com Maestro ou Appium. Exemplos: `home-scan`, `product-ate`, `product-favorite`, `tour-next`, `font-bigger`, `theme-dark`.

## Estrutura

```
App.tsx                  navegação (abas + telas por cima)
src/logic/               regras puras, sem React (todas testadas)
  nutrition.ts           porção, colheres de chá, resumo falado
  ingredients.ts         açúcares com outros nomes e amidos
  claims.ts              frases da embalagem
  openFoodFacts.ts       busca pelo código de barras
  compare.ts             comparação de dois produtos
  reducer.ts             todas as mudanças de dados (favoritos, histórico, diário…)
  backup.ts              salvar e restaurar a cópia
  diary.ts               Meu dia
src/state/AppState.tsx   guarda os dados no celular (AsyncStorage)
src/theme/               cores dos temas claro e escuro, tamanho da letra
src/components/          Cubinho (mascote), botões, campos, ícones
src/screens/             telas
__tests__/               testes automatizados
```

## Cores

| Uso | Claro | Escuro |
|---|---|---|
| Fundo | creme `#FFF8F2` | `#18151F` |
| Cartão menta | `#E3F5EE` | `#1D3330` |
| Cartão rosa | `#FFE6EE` | `#3A2431` |
| Botão principal | verde-água `#1E6F63` | `#7FDCC9` |
| Texto | `#2E2538` | `#F4EFF8` |
| Alerta | `#A33A22` | `#FFAE96` |

Todas as combinações de texto têm contraste de pelo menos 4,5:1 (WCAG AA). Um teste automatizado confere isso.

## Próximos passos

- Login com Google e sincronização (exige Firebase e cuidados de LGPD, porque são dados de saúde)
- Publicar nas lojas com EAS Build (`npx eas-cli@latest build`)
- Testes de interface com Maestro
