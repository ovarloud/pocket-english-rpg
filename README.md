# Pocket English RPG

Un jeu de rôle en anglais **100 % local et hors-ligne** (PWA pour **iPhone** et **Android**), pensé pour des collégiennes de 13 ans (niveau **A2 → B1**).

Plutôt que des listes de vocabulaire à apprendre par cœur, chaque partie est un **micro-scénario concret de 3 à 5 minutes** où l’on réagit, assemble des phrases naturelles et écrit de courts messages polis — sans compte, sans serveur, sans cloud et sans abonnement.

---

## Ce qui est inclus

- **8 micro-scénarios concrets (anglais britannique vivant)** :
  1. **London Coffee Shop** (`A2`) — Commander une boisson et une pâtisserie à Soho, demander du lait d’avoine, payer en sans-contact et demander le Wi-Fi.
  2. **Lost Luggage at Heathrow** (`A2+`) — Signaler une valise manquante, la décrire, donner son vol et laisser une consigne de livraison.
  3. **Camden Market Bargain** (`A2+`) — Demander le prix, négocier un lot de deux tote bags pour les jumelles avec le sourire.
  4. **Polite Message in English** (`B1`) — Prévenir sa famille d’accueil anglaise d’un retard de bus avec le bon ton.
  5. **London Underground** (`A2`) — Trouver une ligne alternative, demander le quai et bipper sa carte.
  6. **New British Penpal Chat** (`A2`) — Échanger naturellement avec une correspondante anglaise de 13 ans.
  7. **Restaurant Order Mix-up** (`A2+`) — Signaler une erreur de commande, préciser une allergie et demander *the bill*.
  8. **Cinema Plans in Soho** (`B1`) — Organiser une sortie ciné entre ados et réserver deux places côte à côte.
- **3 mécaniques variées** : dialogues à embranchements (avec jauges *Clarity* et *Politeness* et feedback anti-franglais en français), phrases à assembler par blocs, et mini-messages écrits évalués **localement** (normalisation, tolérance aux petites fautes de frappe et détection des faux-amis).
- **Aides en français déblocables** : traduction pliable de chaque réplique + bouton « Indice FR ».
- **Voix anglaise native (TTS)** : lecture à vitesse normale (`1.0x`) ou lente (`0.8x`) via la synthèse vocale du téléphone (`en-GB` prioritaire), sans aucun appel réseau.
- **2 profils jumelles 100 % locaux** : prénoms éditables, avatars SVG, thèmes couleur personnalisables, **10 badges**, **Carnet d’expressions** rempli automatiquement, **Défi entre sœurs** en *Pass & Play* sur le même téléphone, et export/import de sauvegarde JSON locale.

---

## Installer sur iPhone et Android (puis jouer en mode avion)

### Option A — Depuis GitHub Pages (le plus simple pour installer sur les téléphones)

1. Dans GitHub : va dans **Settings → Pages → Build and deployment** et sélectionne **Source: GitHub Actions**.
2. Après le déploiement automatique, ouvre l’URL `https://ovarloud.github.io/pocket-english-rpg/` sur chaque téléphone.
3. **Sur iPhone (Safari)** :
   - Touche l’icône **Partager** (carré avec flèche vers le haut).
   - Sélectionne **Sur l’écran d’accueil**, puis **Ajouter**.
4. **Sur Android (Chrome)** :
   - Touche le menu **⋮** puis **Installer l’application** (ou **Ajouter à l’écran d’accueil**).
5. Lance ensuite l’icône **PocketEN** une fois : le Service Worker met tout en cache localement. **Tu peux ensuite activer le mode avion** — l’application et toute la progression fonctionnent à 100 % hors-ligne.

> Note confidentialité : aucune donnée n’est envoyée vers GitHub ni aucun serveur externe. GitHub Pages ne sert qu’à télécharger les fichiers statiques initiaux. Tout le jeu et les profils restent uniquement dans le `localStorage` de chaque téléphone.

### Option B — Lancement 100 % local sur le Wi-Fi domestique (sans Internet)

Sur un ordinateur connecté au même Wi-Fi que les téléphones :

```bash
npm install
npm run build
npm run preview -- --host
```

Ouvre ensuite l’adresse locale affichée (ex. `http://192.168.1.XX:4173`) depuis le navigateur du téléphone.

---

## Ajouter facilement un nouveau micro-scénario

1. Crée un fichier typé dans `src/data/scenarios/monScenario.ts` (en suivant l’interface `Scenario` de `src/types/game.ts`).
2. Importe-le et ajoute-le dans `ALL_SCENARIOS` dans `src/data/scenarios/index.ts`.
3. Lance la validation automatique du graphe :

```bash
npm test
```

Le test `scenarios.integrity.test.ts` vérifie automatiquement qu’il n’y a aucun lien cassé, aucun nœud orphelin, aucun cycle et que tous les jetons des exercices `builder` sont bien présents.

---

## Scripts disponibles

- `npm run dev` — Serveur de développement accessible sur le réseau local (`--host`)
- `npm test` — Suite de tests unitaires Vitest (intégrité des 8 scénarios, moteur d’évaluation locale, runner, stockage multi-profils)
- `npm run typecheck` — Vérification TypeScript stricte (`tsc --noEmit`)
- `npm run build` — Build de production PWA (génère `dist/`, `manifest.webmanifest` et `sw.js`)
- `npm run preview` — Prévisualisation locale du build de production (`--host`)
