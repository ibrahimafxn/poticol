# Distribution mobile et multi-supports

Doniso est livré avec trois canaux complémentaires :

- Web responsive : ordinateur, tablette et mobile via navigateur.
- PWA : installation depuis Chrome/Edge/Android et raccourci depuis iOS Safari.
- Android : APK de test et AAB/APK release via Capacitor.

## Web et PWA

Build production :

```bash
npm run build:pwa
```

Sortie :

```text
dist/frontend/browser
```

La PWA utilise :

- `public/manifest.webmanifest` pour les métadonnées d'installation.
- `ngsw-config.json` pour le cache Angular.
- `app-pwa-install-prompt` pour proposer l'installation quand le navigateur le permet.

Sur iPhone/iPad, Safari ne déclenche pas `beforeinstallprompt`. L'installation se fait depuis le menu de partage, option "Sur l'écran d'accueil".

## Android debug APK

APK de test, non destiné au Play Store :

```bash
npm run android:apk:debug
```

Sortie :

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Installation avec ADB :

```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

## Android debug avec backend local

Pour tester l'APK sur un téléphone avec le backend lancé sur le PC :

1. Le téléphone et le PC doivent être sur le même Wi-Fi.
2. Le backend doit écouter sur `0.0.0.0:3000`.
3. L'URL locale est définie dans `src/environments/environment.android-local.ts`.

Build :

```bash
npm run android:apk:debug:local
```

Ce script active `DONISO_ANDROID_LOCAL=true` pendant `cap sync`, ce qui autorise le cleartext HTTP et le mixed content uniquement pour l'APK local de debug.

Installation :

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Si l'adresse IP du PC change, mettre à jour `environment.android-local.ts`, puis relancer le build.

## Android release

Avant un build release, créer `android/keystore.properties` localement :

```properties
storeFile=/chemin/vers/doniso-release.jks
storePassword=********
keyAlias=doniso
keyPassword=********
```

APK release :

```bash
npm run android:apk:release
```

AAB Play Store :

```bash
npm run android:aab:release
```

Sorties :

```text
android/app/build/outputs/apk/release/app-release.apk
android/app/build/outputs/bundle/release/app-release.aab
```

## Android Studio

Ouvrir le projet Android après synchronisation :

```bash
npm run android:open
```

Utiliser Android Studio pour :

- tester sur émulateur ou téléphone réel ;
- inspecter les logs Android ;
- générer un build signé ;
- publier un AAB.

Le design de l'interface reste dans Angular et SCSS. Android Studio sert au test, au packaging et aux réglages natifs.
