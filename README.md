# Azurotec AI

Azurotec AI is a calm, precise desktop collaborator for businesses and makers, built with Tauri 2 and a Node sidecar. Local development fork; no published Azurotec binaries or installer feed are configured.

Brand: [Azurotec](https://azurotec.com) · contact@azurotec.com

## Build locally

Requirements: Node.js 22 or newer, npm, Rust/Cargo, and the Tauri 2 platform prerequisites (GTK 3, WebKitGTK 4.1, ALSA and X11 development libraries on Linux; Xcode command line tools on macOS; Windows build tools on Windows). The build downloads Node and dependencies; do not configure paid providers unless you intend to use them.

```sh
cd showcase/tauri/sidecar
npm ci
npm test
npm run build
cd ..
./build.sh dev
# Release bundle for this OS, locally:
./build.sh
```

On Windows, run the build script from a Bash environment with the Rust Windows target and build tools installed. Linux remains beta. In-app updates are disabled. `get.sh` and `get.ps1` only explain how to build this source tree.

## Data and appearance

Data lives in `~/AzurotecAI`, including `Data`, `Agents` and `Skills`. Existing roots migrate in order: `~/Roamies` → `~/Jarvis` → `~/AzurotecAI`, without overwriting an existing destination. Failed moves retain the old root. `AZUROTEC_AI_DATA_DIR` overrides the home base for tests. Provider sign-in remains shared with GG Coder in `~/.gg/auth.json`.

The default appearance and wake name are **Azurotec** (say **Hey Azurotec**). Saved legacy appearances migrate to Azurotec. Other appearances remain available. The official Azurotec SVG, Syne and Manrope fonts are in `showcase/brand/`, with their OFL licenses. Icons are derived locally from that SVG.

Configuration examples: [classic voice](docs/settings.classic.example.json) and [live voice](docs/settings.live.example.json). These are reference examples, not provider credentials.

## Based on

Based on [Jarvis](https://github.com/EricTechPro/jarvis) by Eric Tech (AGPL-3.0),
which is based on [Roamies](https://github.com/KenKaiii/Roamies) by Ken Kai (KenKaiii).
Agent framework: [gg-framework](https://github.com/KenKaiii/gg-framework) by Ken Kai.
This fork was modified by Azurotec, 29 November 2026.

The modified source must be offered to users under AGPL-3.0 before any distribution.
The upstream repository is attribution, not the source of these modifications.

See [LICENSE](LICENSE) (unchanged AGPL-3.0) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Publish the complete modified source in a public repository before distributing this app to clients. No such publication is performed by this local rebrand.

`slides/` and historical artwork in `docs/art/` are upstream Eric Tech talk material retained for source completeness, not Azurotec marketing.

Updated 29 November 2026 by Azurotec. Method: local source rebrand, migration tests and local UI inspection. This desktop interface is not a public website; search indexing, canonical URLs and sitemaps do not apply to its private application screens.
