# Compiler Azurotec AI sous Windows

Les installateurs doivent être construits sur un PC Windows x64 ou un runner GitHub `windows-latest`. Cette machine Linux ne produit pas de `.exe`/`.msi` validé : la compilation croisée des helpers voix et contrôle Windows n’est pas une procédure réaliste ici (API Windows et dépendances natives).

## Sur le PC Windows

1. Installer Git pour Windows (avec Git Bash), Node.js 22 ou supérieur (24 utilisé en CI), Rust stable récent avec la chaîne MSVC, et Visual Studio Build Tools avec **Développement Desktop en C++**, MSVC x64 et Windows SDK. Installer WebView2 Evergreen et le redistribuable Visual C++ x64 : le script copie `msvcp140.dll`, `msvcp140_1.dll`, `vcruntime140.dll` et `vcruntime140_1.dll` depuis `C:\Windows\System32`.
2. Activer la fonctionnalité facultative **VBSCRIPT** pour WiX/MSI si elle manque. Voir les [prérequis Tauri](https://v2.tauri.app/start/prerequisites/) et la [documentation des installateurs Windows](https://v2.tauri.app/distribute/windows-installer/).
3. Copier ce dépôt et ouvrir **Git Bash** dans `showcase/tauri`. Ne pas utiliser WSL : le build doit utiliser Rust et Node Windows. Vérifier `rustc -vV` (hôte `x86_64-pc-windows-msvc`), `node --version`, puis exécuter :

```bash
rustup update stable
rustup target add x86_64-pc-windows-msvc
cargo install tauri-cli --version '^2' --locked
cd sidecar
npm ci
npm test
cd ..
TAURI_BUNDLES=nsis,msi ./build.sh release --target x86_64-pc-windows-msvc
```

Le script construit le sidecar, embarque Node, compile les helpers voix et contrôle, copie le runtime VC++, puis appelle Tauri. Une connexion Internet est nécessaire au téléchargement des dépendances et outils de packaging. En cas d’erreur MSI `light.exe`, vérifier VBSCRIPT.

Sorties sous `showcase/tauri/src-tauri/target/x86_64-pc-windows-msvc/release/bundle/` :

- `nsis/*-setup.exe` : installation NSIS, avec choix français/anglais ; nom stable en CI `Azurotec-windows-x64-setup.exe`.
- `msi/*fr-FR.msi` et `msi/*en-US.msi` : MSI WiX localisés ; noms stables `Azurotec-windows-x64.msi` (français) et `Azurotec-windows-x64-en-US.msi`.

Installer **un seul** de ces formats sur le PC de test. Vérifier le démarrage, l’icône de notification, FR par défaut, Général → FR/EN, la persistance après redémarrage, le microphone, les helpers et la désinstallation. Les installateurs sont non signés : aucun certificat Windows n’est configuré.

## Avec GitHub Actions, ultérieurement

Le fichier `.github/workflows/windows-build.yml` est prêt : une fois ce code hébergé à votre initiative, ouvrir **Actions → Windows installers (manual) → Run workflow**, sélectionner la branche contenant ces modifications, puis télécharger l’artefact `Azurotec-windows-x64`. Ce workflow teste et construit sur Windows, conserve les trois installateurs et ne crée aucune release. Il ne demande que `contents: read`.

`.github/workflows/release.yml` construit aussi NSIS + MSI et conserve les noms stables ci-dessus. Attention : ce workflow de release existant crée une **release brouillon** pour toutes les plateformes ; utiliser le workflow Windows manuel pour un simple artefact de build.

Aucun push, nouveau dépôt distant, lancement de workflow ou publication n’a été effectué pour cet addendum.

## Configuration vérifiée et langue

- Produit `Azurotec AI`, identifiant `com.azurotec.ai`, éditeur `Azurotec`, site `https://azurotec.com`.
- `tauri.windows.conf.json` embarque `azurotec-ai-node`, `azurotec-ai-voice`, `azurotec-ai-hands` et les quatre DLL VC++.
- `icons/icon.ico` est déjà l’icône Azurotec, générée localement par `scripts/generate-icons.py` depuis le logo officiel ; aucun remplacement du rebranding n’est nécessaire.
- Français par défaut, choix FR/EN enregistré dans les réglages. Les réponses suivent ce choix. La reconnaissance configurable macOS démarre en `fr-FR`. Parakeet Windows/Linux n’expose aucun paramètre de langue : reconnaissance automatique multilingue, sans faux sélecteur. Gemini synthétise le texte français avec les voix existantes ; les voix propres aux apparences sont conservées. Aucun nouveau fournisseur ni clé payante.

Avant toute distribution, proposer le code source modifié complet conformément à l’AGPL-3.0 ; conserver `LICENSE`, `NOTICE` et les attributions amont.
