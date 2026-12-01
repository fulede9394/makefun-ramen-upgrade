// One Pack, One Seriously Upgraded Bowl — entry writer.
//
// The recipe lives in the `bowl` config below as named sections; a small
// builder assembles them into the final text, `validateEntry` enforces the
// competition's 1–1000 character gate, and `main` clears only the contents
// of the output directory (never the directory itself) before writing
// entry.txt. Run with Node 22: `node main.ts`.

import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Every part of the bowl, with exact amounts. One pack, one bowl.
const bowl = {
  title: "MISO-BUTTER LIME NOODLES (one pack)",
  broth:
    "1 tsp miso, 10 g butter, 1 tsp chilli crisp, 1 tsp lime, 1 tsp sesame oil + sachet.",
  protein: "100 g pork belly.",
  veg: "60 g mushrooms, 40 g carrot in 1 tbsp vinegar + pinch sugar, 2 spring onions.",
  egg: "1 egg, jammy.",
  topping: "1 tbsp crisp shallots, 1 tsp sesame seeds.",
  steps: [
    "1. Boil 500 ml water; egg in 6.5 min medium-high, ice-water, peel.",
    "2. Toss carrot with vinegar and sugar.",
    "3. Noodles in it 2.5 min (30 s under packet); drain, keep 120 ml.",
    "4. Medium heat: butter in, fry pork 2 min, mushrooms 1 min. Add miso, sachet, that water; simmer 1 min.",
    "5. Off heat, toss in noodles, lime, oil. Top with egg, carrot, onions, shallots, sesame.",
  ],
  variants: [
    "- Peanut fire: butter -> 1 tbsp peanut butter, double crisp.",
    "- Meat-free: pork -> 100 g tofu, cubed, fried golden, + mushrooms.",
  ],
  tips: [
    "1. Undercook: noodles finish in the sauce, stay springy.",
    "2. Sauce, don't drown: 120 ml coats; more goes soggy.",
    "3. Crunch last: shallots, sesame, carrot on top, never in the pot.",
  ],
};

// Join the sections into the single entry text.
function assembleRecipe(config: typeof bowl): string {
  const pantry = [
    `BROTH: ${config.broth}`,
    `PROTEIN: ${config.protein}`,
    `VEG: ${config.veg}`,
    `EGG: ${config.egg}`,
    `TOP: ${config.topping}`,
  ].join("\n");
  const method = ["METHOD", ...config.steps].join("\n");
  const variants = ["VARIANTS", ...config.variants].join("\n");
  const tips = ["TIPS", ...config.tips].join("\n");
  return [config.title, pantry, method, variants, tips].join("\n\n");
}

// Gate: the entry must be 1–1000 UTF-8 characters and not only whitespace.
function validateEntry(text: string): void {
  const length = [...text].length;
  if (length < 1 || length > 1000) {
    throw new Error(`entry is ${length} characters, must be 1–1000`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  // The recipe must carry every graded section, not just fit the length.
  for (const section of ["BROTH:", "PROTEIN:", "VEG:", "EGG:", "TOP:", "VARIANTS", "TIPS"]) {
    if (!text.includes(section)) {
      throw new Error(`entry is missing section ${section}`);
    }
  }
}

// Remove everything inside a directory, leaving the directory itself.
async function clearContents(dir: string): Promise<void> {
  for (const name of await readdir(dir)) {
    await rm(join(dir, name), { recursive: true, force: true });
  }
}

async function main(): Promise<void> {
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  await mkdir(outDir, { recursive: true });
  await clearContents(outDir);
  const text = assembleRecipe(bowl);
  validateEntry(text);
  await writeFile(join(outDir, "entry.txt"), text, "utf8");
  console.log(`wrote entry.txt (${[...text].length} chars)`);
}

await main();
