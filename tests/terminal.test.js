import { describe, expect, it } from 'vitest';
import { createShell } from '../src/terminal/shell.js';
import { LAB_TASKS } from '../src/terminal/tasks.js';

const solution = [
  'pwd',
  'ls logs',
  'cd project',
  'cat README.md',
  'grep -i error ~/logs/app.log > ~/errors.txt',
  'grep -c " 200 " ~/logs/app.log',
  'mkdir ~/bugs',
  'echo "Steps to reproduce: open login" > ~/bugs/BUG-1.txt',
  'git init',
  'git add .',
  'git commit -m "Add test project"',
  'git switch -c fix/login',
  'echo "// checks the error message" >> tests/login.test.js',
  'git diff',
  'git commit -am "Check login error"',
];

describe('terminal lab shell', () => {
  it('the reference solution completes every task', () => {
    const sh = createShell();
    const outs = solution.map((l) => sh.run(l));
    expect(outs.filter((o) => o.error)).toEqual([]);
    expect(LAB_TASKS.filter((t) => !t.check(sh)).map((t) => t.id)).toEqual([]);
  });

  it('supports pipes, redirects and helpful errors', () => {
    const sh = createShell();
    expect(sh.run('cat logs/app.log | grep ERROR | wc -l').output).toBe('2');
    expect(sh.run('grep -c " 200 " logs/app.log').output).toBe('4');
    expect(sh.run('nmap').error).toBe(true);
    expect(sh.run('git status').output).toMatch(/not a git repository/);
    sh.run('echo hi > a.txt');
    sh.run('echo there >> a.txt');
    expect(sh.run('cat a.txt').output).toBe('hi\nthere');
  });

  it('git status and branch switching reflect the files', () => {
    const sh = createShell();
    sh.run('cd project');
    sh.run('git init');
    expect(sh.run('git status').output).toMatch(/Untracked files:[\s\S]*README.md/);
    sh.run('git add .');
    sh.run('git commit -m first');
    expect(sh.run('git status').output).toMatch(/working tree clean/);
    sh.run('git checkout -b feature');
    sh.run('echo new > extra.txt');
    sh.run('git add extra.txt');
    sh.run('git commit -m extra');
    sh.run('git switch main');
    expect(sh.run('ls').output).not.toMatch(/extra/);
    expect(sh.run('git log --oneline').output.split('\n')).toHaveLength(1);
  });
});
