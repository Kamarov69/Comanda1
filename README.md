# Comandas · Cardápio da Casa (APK)

App de comandas do salão em React + Vite + Tailwind, empacotado como APK com Capacitor.
Os dados ficam no próprio aparelho (localStorage), então funciona offline.

## Gerar o APK — opção A: sem instalar nada (GitHub Actions)
1. Crie um repositório no GitHub e envie esta pasta inteira (inclui `.github/workflows`).
2. Abra a aba **Actions → Build APK → Run workflow** (ou faça um push na branch `main`).
3. Ao terminar (~5 min), abra a execução e baixe **comandas-apk** em *Artifacts*.
4. Descompacte e instale `app-debug.apk` no Android (permita "instalar de fontes desconhecidas").

## Gerar o APK — opção B: no seu computador
Requisitos: Node 20+, Java 17, Android Studio (SDK instalado).
```bash
npm install
npm run android:add     # só na primeira vez
npm run android:apk
```
Arquivo gerado: `android/app/build/outputs/apk/debug/app-debug.apk`
(No Windows, use `cd android && gradlew.bat assembleDebug` depois de `npm run android:sync`.)

## Testar no navegador
```bash
npm install
npm run dev
```

## Estrutura
- `src/pages/ComandasHome.jsx` – reconstruída do bundle original
- `src/pages/Cardapio.jsx`, `ComandaDetalhe.jsx`, `Conta.jsx` – escritas do zero (arquivos originais não enviados)
- `src/api/base44Client.js` – dados locais; substituível pelo SDK real do Base44
- `src/lib/format.js` – helpers (total, moeda, hora)

## APK para publicar na Play Store
O APK "debug" serve para instalar direto. Para a loja é preciso um build *release* assinado
(AAB), feito pelo Android Studio: **Build → Generate Signed Bundle / APK**.
