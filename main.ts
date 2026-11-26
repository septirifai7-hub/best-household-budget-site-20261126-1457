// HomeLedger hand-in program (Node 22, standard library only).
//
// The site is the static files in app/ beside this file: plain HTML, CSS and
// ES modules, no build step, nothing loaded over the network. This program
// hands the site in: it copies app/ and screenshots/ into the output
// directory and writes dossier.json there, the summary the judge reads
// (screenshots, first-load files and bytes, and the source), built with the
// vendored make.fun library. Leave vendor/makefun-frontend.ts untouched:
// the scorer rebuilds the dossier with its own copy and requires the two
// to match byte for byte.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// It must write the same bytes on every run.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The caps are the scorer's own: only text_max_bytes shapes the bytes, the
// rest refuse an entry the scorer would refuse anyway (more than 4 shots or
// one over 256 KiB; app/ over 993 entries or 16 MiB — app/ shares /output's
// 1000-entry, 64 MiB cap with screenshots/ and dossier.json, so leave room).
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
