# Marcador de Jogos (Ionic)

App de placar (**truco, buraco, canastra, tranca, dominó, pingue-pongue** e placar livre) da **Help Soluções em Informática (HSI)**. Dados só no aparelho.

É a versão Ionic do app Flutter que está em `C:\repos\HSI\marcador-jogos`, convertida em dez/2026 para padronizar com os outros apps da HSI. **Este é o projeto que segue**; o Flutter fica como histórico.

- applicationId: `br.com.hsi.marcadorjogos` (o mesmo do Flutter). **Não pode mudar depois de publicado na Play.**
- Pasta: `C:\repos\HSI\marcador-jogos-ionic`. Commits com o e-mail pessoal (`git config user.email` local); o remote usa `https://lvneves2010@github.com/...` porque a máquina tem duas contas.
- Projetos irmãos em `C:\repos\HSI`, com o mesmo padrão de abertura, rodapé e AdMob: `planevento` e `kira`.

## Stack e comandos

Ionic 8 + Angular 20 (componentes standalone) + Capacitor 8. **Capacitor 8 exige Node 22** e o Gradle exige JDK 21:

```bash
export PATH=/c/nvm/v22.23.2:$PATH
export JAVA_HOME="/c/Program Files/Android/Android Studio/jbr"
npm install
npm test -- --watch=false --browsers=ChromeHeadless
npm run build:android
cd android && ./gradlew assembleRelease   # APK em app/build/outputs/apk/release
cd android && ./gradlew bundleRelease     # AAB para a Play (exige key.properties)
adb install -r app/build/outputs/apk/release/app-release.apk
```

## Estrutura

- `src/app/abertura`, `src/app/menu`: abertura (~3 s; um toque pula) e escolha do placar.
- `src/app/jogos`: uma página por placar. `rodadas.page.ts` serve buraco, canastra e tranca. A regra do pingue-pongue está em `partida-pingue.ts`. Testes em `placares.spec.ts`.
- `src/app/compartilhado`: moldura das telas (`tela-jogo`), rodapé HSI, troféu (`vitorias`) e diálogos próprios.
- `src/app/services`: `armazenamento` (Preferences, JSON), `anuncios` (AdMob) e `dialogos`.

## Dados (chaves do Preferences)

Mesmos nomes da versão Flutter: `counter`, `counter2`; `<buraco|canastra|tranca>_nos|_eles|_meta`; `domino_jogadores|_pontos|_nomes|_historico|_meta`; `pingue_nomes|_pontos|_meta|_melhor_de|_saque`; `livre_nomes|_rodadas|_meta|_menor_vence`; e `*_vitorias`. **O formato é outro: não há migração do app Flutter** (ele nunca foi publicado).

Partidas vencidas (troféu): a partida atual só é gravada em `*_vitorias` no "novo jogo". No dominó e no pingue-pongue, trocar nome (ou a quantidade, no dominó) zera; "novo jogo" com o placar vazio também zera.

## Versão

Fonte única: `"version"` do `package.json`. `versionCode` = MAJOR·10000 + MINOR·100 + PATCH. **Suba a versão antes de cada envio à Play.**

## Publicidade (AdMob)

Consentimento UMP → banner 320×50 (menu e telas de jogo) → interstitial só ao começar novo jogo depois de partida terminada (no máximo 1 a cada 3 min). Fora do build de produção, ou com os IDs vazios em `src/environments/environment.prod.ts`, usa os **IDs de teste**. O App ID real vai em `android/gradle.properties` (`admobAppId=`).

O release usa R8 (`android/app/proguard-rules.pro`). Sempre teste o build release no aparelho depois de adicionar plugins.

## Play Store (pendências)

- **Assinatura:** sem `android/key.properties`, o release sai com a chave de debug (só para testes). Gerar a upload key antes do primeiro envio; `.jks` e `key.properties` **nunca são commitados**.
- Conta da Play de organização em nome da HSI, IDs reais do AdMob, Data safety, política de privacidade e materiais (`store/`).
