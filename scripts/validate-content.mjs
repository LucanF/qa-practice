// Validates every content file so broken contributions fail CI with a clear message.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', 'content');
const errors = [];
const ids = new Set();
const fail = (file, msg) => errors.push(`${file}: ${msg}`);
const isText = (v) => typeof v === 'string' && v.trim().length > 0;

function load(dir) {
  return fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.json')).map((f) => {
    const rel = `content/${dir}/${f}`;
    try {
      return [rel, JSON.parse(fs.readFileSync(path.join(root, dir, f), 'utf8'))];
    } catch (e) {
      fail(rel, `invalid JSON (${e.message})`);
      return [rel, null];
    }
  });
}

function uniqueId(file, id) {
  if (!/^[a-z0-9-]+$/.test(id || '')) return fail(file, `id "${id}" must be lowercase letters, digits and dashes`);
  if (ids.has(id)) fail(file, `duplicate id "${id}"`);
  ids.add(id);
}

let questions = 0;
for (const [file, data] of load('questions')) {
  if (!data) continue;
  if (!isText(data.category)) fail(file, 'missing "category"');
  if (data.track !== undefined && !['web', 'game', 'shared'].includes(data.track)) fail(file, '"track" must be "web", "game" or "shared"');
  if (data.level !== undefined && !['core', 'lead'].includes(data.level)) fail(file, '"level" must be "core" or "lead"');
  if (!Array.isArray(data.questions) || !data.questions.length) fail(file, '"questions" must be a non-empty array');
  for (const q of data.questions || []) {
    uniqueId(file, q.id);
    if (!isText(q.question)) fail(file, `${q.id}: missing "question"`);
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6 || !q.options.every(isText)) {
      fail(file, `${q.id}: "options" must have 2–6 non-empty strings`);
    } else if (new Set(q.options).size !== q.options.length) fail(file, `${q.id}: duplicate options`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options || []).length) fail(file, `${q.id}: "answer" must be an index into options`);
    if (!isText(q.explanation)) fail(file, `${q.id}: missing "explanation"`);
    questions++;
  }
}

let cards = 0;
for (const [file, data] of load('interview')) {
  if (!data) continue;
  if (!isText(data.category)) fail(file, 'missing "category"');
  if (data.track !== undefined && !['web', 'game', 'shared'].includes(data.track)) fail(file, '"track" must be "web", "game" or "shared"');
  if (data.level !== undefined && !['core', 'lead'].includes(data.level)) fail(file, '"level" must be "core" or "lead"');
  for (const c of data.cards || []) {
    uniqueId(file, c.id);
    if (!isText(c.question)) fail(file, `${c.id}: missing "question"`);
    if (!Array.isArray(c.keyPoints) || !c.keyPoints.length || !c.keyPoints.every(isText)) fail(file, `${c.id}: "keyPoints" must be non-empty strings`);
    cards++;
  }
}

let apiCases = 0;
for (const [file, data] of load('api-lab')) {
  if (!data) continue;
  for (const c of data.cases || []) {
    uniqueId(file, c.id);
    if (!['happy', 'negative'].includes(c.type)) fail(file, `${c.id}: "type" must be "happy" or "negative"`);
    if (!isText(c.title) || !isText(c.group) || !isText(c.explanation)) fail(file, `${c.id}: needs title, group and explanation`);
    if (!c.request || !isText(c.request.method) || !isText(c.request.path)) fail(file, `${c.id}: request needs method and path`);
    if (!c.expect || !Number.isInteger(c.expect.status)) fail(file, `${c.id}: expect.status must be an integer`);
    apiCases++;
  }
}

if (errors.length) {
  console.error(`Content validation failed (${errors.length}):\n - ${errors.join('\n - ')}`);
  process.exit(1);
}
console.log(`Content OK: ${questions} questions, ${cards} interview cards, ${apiCases} API cases.`);
