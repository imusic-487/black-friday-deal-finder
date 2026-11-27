// TrueDeal Radar's hand-in program (Node 22, standard library only).
//
// The site is the plain static files under app/ next to this file: an
// index.html that opens in desktop Chrome and on a phone, ES modules, one
// stylesheet, and its deals held in its own data file. Nothing it runs,
// styles or shows loads over the network, and each deal links out to its
// store. This program hands the site in: it copies app/ and screenshots/
// beside this file into the output directory and writes
// dossier.json there with buildDossier from vendor/makefun-frontend.ts.
// That vendor file is the kit's copy, unchanged: the scorer rebuilds the
// dossier with its own copy and compares the two byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(here, "app");
const shotsDir = join(here, "screenshots");

if (!existsSync(join(appDir, "index.html"))) {
  throw new Error("app/index.html is missing: nothing to hand in");
}
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => statSync(join(shotsDir, name)).isFile())
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(shotsDir, join(out, "screenshots"), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more
// than 4 screenshots or one over 256 KiB; more than 993 files and
// directories in app/ or 16 MiB of app files: app/ counts beside
// /output's own 1000-entry cap, its screenshots/ and dossier.json).
const dossierPath = join(out, "dossier.json");
writeFileSync(
  dossierPath,
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Read the dossier back and check it is what was written: valid JSON,
// holding every screenshot, and under the scorer's 1.5 MiB cap. A
// corrupt or truncated dossier would fail the gate, so refuse to finish
// quietly with one.
const dossierBytes = readFileSync(dossierPath);
const dossier = JSON.parse(dossierBytes.toString("utf8"));
if (!Array.isArray(dossier.images) || dossier.images.length !== shots.length) {
  throw new Error(`dossier.json holds ${dossier.images?.length ?? 0} images, expected ${shots.length}`);
}
if (dossierBytes.length > 1572864) {
  throw new Error(`dossier.json is ${dossierBytes.length} bytes, over the 1.5 MiB cap`);
}
console.log(
  `handed in ${shots.length} screenshots, ${dossier.text.length} dossier text chars, ${dossierBytes.length} dossier bytes`,
);
