# pseudo-generator

Générateur de pseudos de joueurs e-sport, en JavaScript pur (modules ES, aucune dépendance).
Conçu pour les régens de [rl-manager](../rl-manager), réutilisable dans n'importe quel projet.

```
KcNoah  MTZR  Yoriichi  MonkeyBee  crr  Maxou  Kyotaroo  shdw  Vatiro  NaviTom  LazyPanda  Tomz
```

## Règles

- **3 à 10 caractères**, lettres et chiffres uniquement (chiffres seulement dans les tags d'équipe : G2, C9, T1).
- **Jamais deux fois le même pseudo**, ni un pseudo déjà pris, casse et ponctuation ignorées
  (`MonkeyMoon` est refusé si `M0nkey M00n` existe).
- **Aucun fragment injurieux** (liste dans `src/data/bannedFragments.js`).
- **Prénoms selon la nationalité** du joueur (un Français s'appellera plutôt Maxou qu'Haruto).

## Styles

| Style | Exemple | Part |
| --- | --- | --- |
| `cutFirstName` : prénom coupé et stylisé | Maxime → Maxou, Thomas → Tomz | 20 % |
| `animeCharacter` : personnage d'animé | Yoriichi, Kyotaro, Gojoo | 14 % |
| `gamerWord` : mot « gamer » stylisé | Blaze, Nitroo, xVenom | 13 % |
| `compoundWords` : deux mots | MonkeyMoon, FairyPeak, LazyPanda | 12 % |
| `noVowels` : raccourci sans voyelles | Matzer → MTZR, Shadow → shdw | 11 % |
| `inventedName` : nom inventé | Vatiro, Kairox, Zuno | 11 % |
| `favoriteTeam` : équipe préférée à 11 ans + prénom | KcNoah, NaviTom, FazeLeo | 7 % |
| `plainFirstName` : prénom presque entier | Daniel, Kevin, Caleb | 6 % |
| `acronym` : sigle de 3-4 lettres | CRR, KNS, MTT | 6 % |

Les parts se changent avec l'option `weights`.

## Installation

Copier le dossier `src/` dans le projet (ou ajouter ce dépôt en sous-module git), puis importer `src/index.js`.

## Utilisation

```js
import { createPseudoGenerator, seededRng } from "./pseudo-generator/src/index.js";

// Un générateur garde en mémoire les pseudos pris.
const pseudos = createPseudoGenerator({
  rng: Math.random,               // ou seededRng(42) pour des résultats reproductibles
  taken: ["zen", "Vatira", "crr"], // pseudos déjà utilisés
});

pseudos.next();                          // "Maxou"
pseudos.next({ nationality: "jp" });     // "Haruk"
pseudos.next({ style: "animeCharacter" }); // "Yoriichi"
pseudos.next({ rng: simulationRng });    // rng de l'appelant pour cet appel
pseudos.reserve(["Atow", "Oski"]);       // ajoute des pseudos pris
pseudos.isTaken("ATOW");                 // true
```

Pseudo ponctuel, sans mémoire : `generatePseudo(rng, { nationality: "fr" })`.

## Commandes

```bash
npm test                          # ou : node test/testPseudoGenerator.js
node demo.js 40                   # 40 pseudos au hasard
node demo.js 30 fr                # 30 pseudos de joueurs français
node demo.js 20 "" animeCharacter # 20 pseudos d'un seul style
```

## Structure

```
src/
  index.js            API publique
  pseudoGenerator.js  générateur : choix du style, validation, doublons
  styles/styles.js    un style = une fonction pure (rng, contexte) → pseudo
  text.js             coupe, retrait des voyelles, lettres « gamer », casse
  random.js           tirages, rng déterministe (seededRng)
  data/               listes : prénoms par langue, noms, animé, mots, équipes e-sport, fragments interdits
test/testPseudoGenerator.js
demo.js
```

Ajouter un style : écrire la fonction dans `src/styles/styles.js`, l'ajouter à `STYLES`, puis lui donner un poids
dans `DEFAULT_STYLE_WEIGHTS` (`src/pseudoGenerator.js`).

## Sources des listes

Prénoms les plus donnés par pays (INSEE, ONS, SSA, IBGE et instituts équivalents), personnages des animés les plus
populaires (Demon Slayer, Naruto, One Piece, Jujutsu Kaisen, Bleach, Blue Lock…), organisations e-sport connues
(Liquipedia) et style des pseudos de la scène Rocket League.
