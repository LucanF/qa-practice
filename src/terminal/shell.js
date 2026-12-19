// A small, safe, in-memory shell for the Terminal Lab. Nothing here touches the real machine.
// The file system is a flat map of absolute paths; git is simulated with snapshots of tracked files.

const HOME = '/home/tester';

export const SEED = {
  [`${HOME}/notes.txt`]: 'Welcome to the Terminal Lab.\nType "help" to see the commands you can use.\n',
  [`${HOME}/logs/app.log`]: [
    '2026-12-18 09:00:01 INFO  Server started on port 8080',
    '2026-12-18 09:00:05 INFO  GET /api/products 200 34ms',
    '2026-12-18 09:01:12 WARN  Slow query on /api/orders took 1820ms',
    '2026-12-18 09:02:44 ERROR Payment failed: card declined (order 1042)',
    '2026-12-18 09:03:10 INFO  GET /api/cart 200 12ms',
    '2026-12-18 09:04:57 ERROR Timeout calling inventory service (order 1043)',
    '2026-12-18 09:05:30 INFO  POST /api/login 200 88ms',
    '2026-12-18 09:06:02 error Login failed for user qa@example.com',
    '2026-12-18 09:07:15 INFO  GET /api/products 200 29ms',
  ].join('\n') + '\n',
  [`${HOME}/logs/old.log`]: '2026-12-01 08:00:00 INFO  Nothing interesting here\n',
  [`${HOME}/project/README.md`]: '# ShopLite tests\n\nAutomated checks for the ShopLite demo shop.\n',
  [`${HOME}/project/tests/login.test.js`]: "test('user can log in', async () => {\n  // TODO\n});\n",
};

function norm(path) {
  const out = [];
  for (const part of path.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return '/' + out.join('/');
}

function tokenize(line) {
  const tokens = [];
  let cur = '';
  let quote = null;
  let has = false;
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      has = true;
    } else if (ch === ' ' || ch === '\t') {
      if (has || cur) tokens.push(cur);
      cur = '';
      has = false;
    } else if (ch === '|' || ch === '>') {
      if (has || cur) tokens.push(cur);
      cur = '';
      has = false;
      if (ch === '>' && tokens[tokens.length - 1] === '>') tokens[tokens.length - 1] = '>>';
      else tokens.push(ch);
    } else cur += ch;
  }
  if (quote) throw new Error('unterminated quote');
  if (has || cur) tokens.push(cur);
  return tokens;
}

export function createShell(saved) {
  const state = saved || { cwd: HOME, files: { ...SEED }, dirs: [], git: null, history: [] };

  const abs = (p) => norm(!p ? state.cwd : p === '~' ? HOME : p.startsWith('~/') ? HOME + p.slice(1) : p.startsWith('/') ? p : `${state.cwd}/${p}`);
  const isFile = (p) => Object.prototype.hasOwnProperty.call(state.files, p);
  const isDir = (p) => p === '/' || state.dirs.includes(p) || Object.keys(state.files).some((f) => f.startsWith(p + '/')) || state.dirs.some((d) => d.startsWith(p + '/'));
  const short = (p) => (p === HOME ? '~' : p.startsWith(HOME + '/') ? '~' + p.slice(HOME.length) : p);
  const children = (dir) => {
    const names = new Set();
    for (const p of [...Object.keys(state.files), ...state.dirs]) {
      if (p.startsWith(dir === '/' ? '/' : dir + '/') && p !== dir) names.add(p.slice(dir === '/' ? 1 : dir.length + 1).split('/')[0]);
    }
    return [...names].sort();
  };
  const read = (p) => {
    const a = abs(p);
    if (isFile(a)) return state.files[a];
    throw new Error(`${p}: ${isDir(a) ? 'Is a directory' : 'No such file or directory'}`);
  };
  const write = (p, content, append = false) => {
    const a = abs(p);
    if (isDir(a)) throw new Error(`${p}: Is a directory`);
    const parent = a.slice(0, a.lastIndexOf('/')) || '/';
    if (!isDir(parent)) throw new Error(`${p}: No such file or directory`);
    state.files[a] = (append && isFile(a) ? state.files[a] : '') + content;
  };

  // ---- git (simulated) ----
  const repoRoot = () => {
    if (!state.git) return null;
    return state.cwd === state.git.root || state.cwd.startsWith(state.git.root + '/') ? state.git.root : null;
  };
  const workTree = (root) => Object.fromEntries(Object.entries(state.files).filter(([p]) => p.startsWith(root + '/')).map(([p, c]) => [p.slice(root.length + 1), c]));
  const headCommit = () => {
    const g = state.git;
    const id = g.branches[g.head];
    return id ? g.commits.find((c) => c.id === id) : null;
  };
  const headTree = () => headCommit()?.tree || {};

  function git(args) {
    const [sub, ...rest] = args;
    if (!sub) return 'usage: git <command> [<args>]\nTry: init, status, add, commit, log, branch, switch, checkout, diff';
    if (sub === 'init') {
      if (state.git && repoRoot()) return `Reinitialized existing Git repository in ${state.git.root}/.git/`;
      state.git = { root: state.cwd, head: 'main', branches: { main: null }, commits: [], index: {} };
      return `Initialized empty Git repository in ${state.cwd}/.git/`;
    }
    const root = repoRoot();
    if (!root) throw new Error('fatal: not a git repository (or any of the parent directories): .git');
    const g = state.git;
    const work = workTree(root);
    const head = headTree();
    const rel = (p) => abs(p).slice(root.length + 1);

    if (sub === 'add') {
      if (!rest.length) return 'Nothing specified, nothing added.';
      for (const p of rest) {
        if (p === '.' || p === '-A' || p === '--all') {
          Object.assign(g.index, work);
          for (const k of Object.keys(g.index)) if (!(k in work)) g.index[k] = null;
          continue;
        }
        const r = rel(p);
        const matches = Object.keys(work).filter((k) => k === r || k.startsWith(r + '/'));
        if (!matches.length) throw new Error(`fatal: pathspec '${p}' did not match any files`);
        for (const k of matches) g.index[k] = work[k];
      }
      return '';
    }
    if (sub === 'status') {
      const staged = Object.keys(g.index).filter((k) => g.index[k] !== head[k]);
      const stagedView = { ...head, ...g.index };
      const modified = Object.keys(work).filter((k) => k in stagedView && stagedView[k] !== null && stagedView[k] !== work[k]);
      const untracked = Object.keys(work).filter((k) => !(k in stagedView) || stagedView[k] === null);
      const lines = [`On branch ${g.head}`];
      if (!g.commits.length) lines.push('', 'No commits yet');
      if (staged.length) lines.push('', 'Changes to be committed:', ...staged.map((k) => `\t${g.index[k] === null ? 'deleted' : k in head ? 'modified' : 'new file'}:   ${k}`));
      if (modified.length) lines.push('', 'Changes not staged for commit:', ...modified.map((k) => `\tmodified:   ${k}`));
      if (untracked.length) lines.push('', 'Untracked files:', ...untracked.map((k) => `\t${k}`));
      if (!staged.length && !modified.length && !untracked.length) lines.push('nothing to commit, working tree clean');
      return lines.join('\n');
    }
    if (sub === 'commit') {
      const mi = rest.findIndex((a) => a === '-m' || a === '-am');
      if (rest[mi] === '-am') for (const k of Object.keys(work)) if (k in head || k in g.index) g.index[k] = work[k];
      if (mi < 0 || !rest[mi + 1]) throw new Error('error: please add a message with -m "your message"');
      const tree = { ...head };
      let changed = false;
      for (const [k, v] of Object.entries(g.index)) {
        if (tree[k] === v) continue;
        changed = true;
        if (v === null) delete tree[k];
        else tree[k] = v;
      }
      if (!changed) return `On branch ${g.head}\nnothing to commit, working tree clean`;
      const id = Math.random().toString(16).slice(2, 9).padEnd(7, '0');
      g.commits.push({ id, message: rest[mi + 1], tree, parent: g.branches[g.head], branch: g.head });
      g.branches[g.head] = id;
      g.index = {};
      return `[${g.head} ${id}] ${rest[mi + 1]}\n ${Object.keys(tree).length} file(s) tracked`;
    }
    if (sub === 'log') {
      const out = [];
      for (let c = headCommit(); c; c = g.commits.find((x) => x.id === c.parent)) {
        out.push(rest.includes('--oneline') ? `${c.id} ${c.message}` : `commit ${c.id}\nAuthor: Tester <tester@example.com>\n\n    ${c.message}\n`);
      }
      if (!out.length) throw new Error(`fatal: your current branch '${g.head}' does not have any commits yet`);
      return out.join('\n');
    }
    if (sub === 'branch') {
      if (!rest.length) return Object.keys(g.branches).sort().map((b) => (b === g.head ? `* ${b}` : `  ${b}`)).join('\n');
      const name = rest[0];
      if (name in g.branches) throw new Error(`fatal: a branch named '${name}' already exists`);
      if (!g.branches[g.head]) throw new Error(`fatal: not a valid object name: '${g.head}'`);
      g.branches[name] = g.branches[g.head];
      return '';
    }
    if (sub === 'switch' || sub === 'checkout') {
      const create = rest[0] === '-b' || rest[0] === '-c';
      const name = create ? rest[1] : rest[0];
      if (!name) throw new Error(`fatal: missing branch name`);
      if (create) {
        if (name in g.branches) throw new Error(`fatal: a branch named '${name}' already exists`);
        g.branches[name] = g.branches[g.head];
        g.head = name;
        return `Switched to a new branch '${name}'`;
      }
      if (!(name in g.branches)) throw new Error(`error: pathspec '${name}' did not match any branch known to git`);
      const target = g.branches[name] ? g.commits.find((c) => c.id === g.branches[name]).tree : {};
      for (const k of Object.keys(head)) delete state.files[`${root}/${k}`];
      for (const [k, v] of Object.entries(target)) state.files[`${root}/${k}`] = v;
      g.head = name;
      return `Switched to branch '${name}'`;
    }
    if (sub === 'diff') {
      const base = { ...head, ...g.index };
      const out = [];
      for (const k of Object.keys(work)) {
        if (!(k in base) || base[k] === null || base[k] === work[k]) continue;
        const a = base[k].split('\n');
        const b = work[k].split('\n');
        out.push(`diff --git a/${k} b/${k}`, `--- a/${k}`, `+++ b/${k}`);
        a.filter((l) => !b.includes(l)).forEach((l) => out.push(`-${l}`));
        b.filter((l) => !a.includes(l)).forEach((l) => out.push(`+${l}`));
      }
      return out.join('\n');
    }
    throw new Error(`git: '${sub}' is not available in this lab. Try: init, status, add, commit, log, branch, switch, checkout, diff`);
  }

  // ---- commands ----
  const flags = (args) => {
    const f = new Set();
    const rest = [];
    for (const a of args) {
      if (/^-[a-zA-Z]+$/.test(a)) [...a.slice(1)].forEach((c) => f.add(c));
      else rest.push(a);
    }
    return [f, rest];
  };
  const lines = (s) => (s === '' ? [] : s.replace(/\n$/, '').split('\n'));

  const commands = {
    help: () =>
      [
        'Commands you can use here:',
        '  pwd, ls [-a], cd <dir>, cat <file>, echo <text> [> file | >> file]',
        '  mkdir <dir>, touch <file>, rm [-r] <path>, cp <from> <to>, mv <from> <to>',
        '  grep [-i] [-n] [-c] [-v] <pattern> [file], head [-n N], tail [-n N], wc [-l]',
        '  history, clear, whoami, date',
        '  git init | status | add | commit -m | log [--oneline] | branch | switch [-c] | checkout [-b] | diff',
        'Pipes work too, for example: cat logs/app.log | grep ERROR | wc -l',
      ].join('\n'),
    pwd: () => state.cwd,
    whoami: () => 'tester',
    date: () => new Date().toString(),
    history: () => state.history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n'),
    ls: (args) => {
      const [f, rest] = flags(args);
      const target = abs(rest[0] || '.');
      if (isFile(target)) return rest[0];
      if (!isDir(target)) throw new Error(`ls: cannot access '${rest[0]}': No such file or directory`);
      let names = children(target).map((n) => (isDir(`${target === '/' ? '' : target}/${n}`) ? n + '/' : n));
      if (f.has('a')) names = ['./', '../', ...(state.git && state.git.root === target ? ['.git/'] : []), ...names];
      return names.join(f.has('l') ? '\n' : '  ');
    },
    cd: (args) => {
      const target = abs(args[0] || '~');
      if (!isDir(target)) throw new Error(`cd: ${args[0]}: No such file or directory`);
      state.cwd = target;
      return '';
    },
    cat: (args, input) => (args.length ? args.map(read).join('') : input),
    echo: (args) => args.join(' ') + '\n',
    mkdir: (args) => {
      const [, rest] = flags(args);
      for (const d of rest) {
        const a = abs(d);
        if (isDir(a) || isFile(a)) throw new Error(`mkdir: cannot create directory '${d}': File exists`);
        state.dirs.push(a);
      }
      return '';
    },
    touch: (args) => {
      for (const p of args) if (!isFile(abs(p))) write(p, '');
      return '';
    },
    rm: (args) => {
      const [f, rest] = flags(args);
      for (const p of rest) {
        const a = abs(p);
        if (isFile(a)) delete state.files[a];
        else if (isDir(a)) {
          if (!f.has('r')) throw new Error(`rm: cannot remove '${p}': Is a directory (use rm -r)`);
          for (const k of Object.keys(state.files)) if (k.startsWith(a + '/')) delete state.files[k];
          state.dirs = state.dirs.filter((d) => d !== a && !d.startsWith(a + '/'));
        } else throw new Error(`rm: cannot remove '${p}': No such file or directory`);
      }
      return '';
    },
    cp: ([from, to]) => {
      const dest = isDir(abs(to)) ? `${to}/${from.split('/').pop()}` : to;
      write(dest, read(from));
      return '';
    },
    mv: ([from, to]) => {
      commands.cp([from, to]);
      delete state.files[abs(from)];
      return '';
    },
    grep: (args, input) => {
      const [f, rest] = flags(args);
      const [pattern, file] = rest;
      if (!pattern) throw new Error('usage: grep [-i] [-n] [-c] [-v] <pattern> [file]');
      const text = file ? read(file) : input;
      const needle = f.has('i') ? pattern.toLowerCase() : pattern;
      const hits = lines(text)
        .map((l, i) => [l, i + 1])
        .filter(([l]) => (f.has('i') ? l.toLowerCase() : l).includes(needle) !== f.has('v'));
      if (f.has('c')) return String(hits.length);
      return hits.map(([l, n]) => (f.has('n') ? `${n}:${l}` : l)).join('\n');
    },
    head: (args, input) => {
      const n = args[0] === '-n' ? Number(args[1]) : 10;
      const file = args[0] === '-n' ? args[2] : args[0];
      return lines(file ? read(file) : input).slice(0, n).join('\n');
    },
    tail: (args, input) => {
      const n = args[0] === '-n' ? Number(args[1]) : 10;
      const file = args[0] === '-n' ? args[2] : args[0];
      return lines(file ? read(file) : input).slice(-n).join('\n');
    },
    wc: (args, input) => {
      const [f, rest] = flags(args);
      const text = rest[0] ? read(rest[0]) : input;
      const l = lines(text).length;
      if (f.has('l')) return String(l);
      return `${l} ${text.split(/\s+/).filter(Boolean).length} ${text.length}`;
    },
    git,
  };

  function runSegment(tokens, input) {
    const [name, ...args] = tokens;
    const cmd = commands[name];
    if (!cmd) throw new Error(`${name}: command not found (type "help" to see what this lab supports)`);
    return cmd(args, input);
  }

  function run(line) {
    const trimmed = line.trim();
    if (!trimmed) return { output: '' };
    state.history.push(trimmed);
    if (trimmed === 'clear') return { output: '', clear: true };
    try {
      const tokens = tokenize(trimmed);
      let redirect = null;
      const ri = tokens.findIndex((t) => t === '>' || t === '>>');
      if (ri >= 0) {
        if (!tokens[ri + 1]) throw new Error('syntax error: expected a file name after ' + tokens[ri]);
        redirect = { append: tokens[ri] === '>>', file: tokens[ri + 1] };
        tokens.splice(ri);
      }
      const segments = [[]];
      for (const t of tokens) (t === '|' ? segments.push([]) : segments[segments.length - 1].push(t));
      let out = '';
      for (const seg of segments) {
        if (!seg.length) throw new Error('syntax error near |');
        out = runSegment(seg, out);
        if (out && !out.endsWith('\n') && seg !== segments[segments.length - 1]) out += '\n';
      }
      if (redirect) {
        write(redirect.file, out && !out.endsWith('\n') ? out + '\n' : out, redirect.append);
        return { output: '' };
      }
      return { output: out.replace(/\n$/, '') };
    } catch (e) {
      return { output: e.message, error: true };
    }
  }

  return { run, state, prompt: () => `tester@lab:${short(state.cwd)}$`, abs, isFile, isDir };
}
