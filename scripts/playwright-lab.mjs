// Runs the Playwright missions of the course with the real Playwright.
//   npm run lab:playwright                 your code in playwright-lab/tests (created from the starters, never overwritten)
//   npm run lab:playwright -- --ui         any Playwright option works
//   npm run lab:playwright -- --solutions  the sample answers
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import track from '../src/course/pw/index.js';

const lab = path.resolve(import.meta.dirname, '..', 'playwright-lab');
const args = process.argv.slice(2);
const solutions = args.includes('--solutions');
const dir = path.join(lab, solutions ? '.solutions' : 'tests');
fs.mkdirSync(dir, { recursive: true });
track.chapters.flatMap((c) => c.missions).forEach((m, i) => {
  const file = path.join(dir, `${String(i + 1).padStart(2, '0')}-${m.id.replace('pw-', '')}.spec.ts`);
  if (solutions || !fs.existsSync(file)) fs.writeFileSync(file, `// ${m.title}. The task: https://qa-practice.vercel.app/#/playwright/${m.id}\n${solutions ? m.solution : m.starter}\n`);
});
if (args.includes('--prepare')) process.exit(0);
const run = spawnSync('npx', ['playwright', 'test', ...args.filter((a) => a !== '--solutions')], { cwd: lab, stdio: 'inherit', env: { ...process.env, ...(solutions ? { SOLUTIONS: '1' } : {}) } });
process.exit(run.status ?? 1);
