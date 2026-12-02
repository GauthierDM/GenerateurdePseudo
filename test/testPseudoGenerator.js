// @ts-check
// Tests du générateur de pseudos : node test/testPseudoGenerator.js
import { createPseudoGenerator, generatePseudo, pseudoKey, firstNamesFor, seededRng, STYLES } from "../src/index.js";
import { BANNED_FRAGMENTS } from "../src/data/bannedFragments.js";

let failures = 0;
const check = (/** @type {boolean} */ ok, /** @type {string} */ label) => {
  if (!ok) failures++;
  console.log(`${ok ? "OK  " : "FAIL"} ${label}`);
};

// 1. Format : 3 à 10 caractères alphanumériques, jamais de fragment interdit, sur un gros échantillon.
const generator = createPseudoGenerator({ rng: seededRng(42) });
const sample = Array.from({ length: 20000 }, () => generator.next());
check(sample.every((n) => n.length >= 3 && n.length <= 10), "20 000 pseudos entre 3 et 10 caractères");
check(sample.every((n) => /^[A-Za-z0-9]+$/.test(n)), "uniquement lettres et chiffres");
check(sample.every((n) => !BANNED_FRAGMENTS.some((f) => pseudoKey(n).includes(f))), "aucun fragment interdit");

// 2. Pas de doublon, même à la casse près.
check(new Set(sample.map(pseudoKey)).size === sample.length, "aucun doublon (casse ignorée)");

// 3. Pseudos réservés (joueurs existants) jamais rendus.
const realPros = ["zen", "Vatira", "Atow", "crr", "mtzr", "M0nkey M00n", "Kaizen", "Shadow", "Daniel", "Kevin"];
const withPros = createPseudoGenerator({ rng: seededRng(7), taken: realPros });
const proKeys = new Set(realPros.map(pseudoKey));
check(Array.from({ length: 5000 }, () => withPros.next()).every((n) => !proKeys.has(pseudoKey(n))), "pseudos réservés jamais repris");
check(withPros.isTaken("MONKEYMOON") && withPros.isTaken("Mtzr"), "doublons approchants détectés (MonkeyMoon, MTZR)");

// 4. Déterministe avec la même graine.
const a = createPseudoGenerator({ rng: seededRng("seed") });
const b = createPseudoGenerator({ rng: seededRng("seed") });
check(Array.from({ length: 50 }, () => a.next()).join() === Array.from({ length: 50 }, () => b.next()).join(), "même graine, mêmes pseudos");

// 5. Chaque style produit des pseudos valides la plupart du temps (sinon il gaspille des essais).
const rng = seededRng(3);
for (const [name, style] of Object.entries(STYLES)) {
  const tries = Array.from({ length: 2000 }, () => style({ rng, firstNames: firstNamesFor(undefined) }));
  const valid = tries.filter((n) => n.length >= 3 && n.length <= 10 && /^[A-Za-z0-9]+$/.test(n)).length / tries.length;
  check(valid > 0.8, `style ${name} : ${(valid * 100).toFixed(0)} % de pseudos valides`);
}

// 6. Variété : tous les styles apparaissent, et beaucoup de pseudos de 3-4 et de 8-10 caractères.
const byLength = (/** @type {(n: number) => boolean} */ test) => sample.filter((n) => test(n.length)).length / sample.length;
check(byLength((l) => l <= 4) > 0.1, `courts (3-4) : ${(byLength((l) => l <= 4) * 100).toFixed(0)} %`);
check(byLength((l) => l >= 8) > 0.1, `longs (8-10) : ${(byLength((l) => l >= 8) * 100).toFixed(0)} %`);

// 7. La nationalité oriente les prénoms.
check(firstNamesFor("fr").includes("Maxime") && !firstNamesFor("jp").includes("Maxime"), "prénoms selon la nationalité");
check(firstNamesFor("zz").length > firstNamesFor("fr").length, "nationalité inconnue : tous les prénoms");

// 8. Style forcé et API ponctuelle.
check(/^[A-Za-z0-9]{3,10}$/.test(generatePseudo(seededRng(1), { style: "animeCharacter" })), "generatePseudo avec style forcé");

// 9. rng passé à l'appel : prioritaire sur celui du générateur.
const shared = createPseudoGenerator({ rng: () => 0.5 });
const c1 = createPseudoGenerator().next({ rng: seededRng(5) });
check(shared.next({ rng: seededRng(5) }) === c1, "rng passé à next() prioritaire");

// 10. Espace saturé : le filet de sécurité rend quand même un pseudo libre.
const tiny = createPseudoGenerator({ rng: seededRng(9), weights: { acronym: 1, cutFirstName: 0, plainFirstName: 0, noVowels: 0, animeCharacter: 0, compoundWords: 0, gamerWord: 0, favoriteTeam: 0, inventedName: 0 } });
const many = Array.from({ length: 3000 }, () => tiny.next());
check(new Set(many.map(pseudoKey)).size === many.length && many.every((n) => n.length >= 3 && n.length <= 10), "3 000 sigles forcés : toujours uniques et valides");

// 11. rng constant (tests de simulation : () => 0.5) : toujours un pseudo, jamais de boucle infinie.
const constant = createPseudoGenerator({ rng: () => 0.5 });
const fixed = Array.from({ length: 500 }, () => constant.next());
check(new Set(fixed.map(pseudoKey)).size === 500 && fixed.every((n) => /^[A-Za-z0-9]{3,10}$/.test(n)), "rng constant : 500 pseudos uniques et valides");
const zero = createPseudoGenerator({ rng: () => 0 });
check(Array.from({ length: 200 }, () => zero.next()).every((n) => n.length >= 3 && n.length <= 10), "rng toujours à 0 : valides");
const almostOne = createPseudoGenerator({ rng: () => 0.9999 });
check(Array.from({ length: 200 }, () => almostOne.next()).every((n) => n.length >= 3 && n.length <= 10), "rng toujours à 0,9999 : valides");

console.log(failures ? `\n${failures} test(s) en échec` : "\nTous les tests passent");
process.exit(failures ? 1 : 0);
