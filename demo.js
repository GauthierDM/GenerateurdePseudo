// @ts-check
// Aperçu en console : node demo.js [nombre] [nationalité] [style]
// Exemples : node demo.js 30 fr   |   node demo.js 20 jp animeCharacter
import { createPseudoGenerator } from "./src/index.js";

const [count = "40", nationality, style] = process.argv.slice(2);
const generator = createPseudoGenerator();
const names = Array.from({ length: Number(count) }, () =>
  generator.next({ nationality, style: /** @type {any} */ (style) }),
);
console.log(names.join("  "));
