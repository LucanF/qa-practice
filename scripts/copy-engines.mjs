// Copies the in-browser engines (Java compiler, SQLite) from node_modules to public/engines.
// They are large, so they are not committed and are only downloaded when a lab needs them.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public', 'engines');
const java = path.join(root, 'node_modules/@live-codes/java-wasm/dist');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'java/teavm'), { recursive: true });
fs.mkdirSync(path.join(out, 'sql'), { recursive: true });

// The published worker compiles exactly one file. Our lessons need several (your class + the tests),
// so let "source" also be a list of [fileName, code] pairs.
const single = 'o.addSourceFile("Main.java",t)';
const worker = fs.readFileSync(path.join(java, 'worker-java.js'), 'utf8');
if (worker.split(single).length !== 2) {
  console.error('copy-engines: worker-java.js changed, update the multi-file patch.');
  process.exit(1);
}
fs.writeFileSync(
  path.join(out, 'java/worker-java.js'),
  worker.replace(single, '(Array.isArray(t)?t:[["Main.java",t]]).forEach(f=>o.addSourceFile(f[0],f[1]))'),
);
for (const f of fs.readdirSync(path.join(java, 'teavm'))) fs.copyFileSync(path.join(java, 'teavm', f), path.join(out, 'java/teavm', f));
for (const f of ['LICENSE', 'THIRD-PARTY-NOTICES.md']) fs.copyFileSync(path.join(java, '..', f), path.join(out, 'java', f));
fs.copyFileSync(path.join(root, 'node_modules/sql.js/dist/sql-wasm-browser.wasm'), path.join(out, 'sql/sql-wasm-browser.wasm'));
console.log('Engines ready in public/engines.');
