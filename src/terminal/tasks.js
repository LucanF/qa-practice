// Guided Terminal Lab tasks. Each check looks at the shell's state after a command runs.
const HOME = '/home/tester';
const ran = (s, re) => s.state.history.some((h) => re.test(h));
const file = (s, p) => s.state.files[`${HOME}/${p}`];

export const LAB_TASKS = [
  {
    id: 'term-pwd',
    group: 'Getting around',
    title: 'Find out which folder you are in.',
    hint: 'pwd means "print working directory".',
    check: (s) => ran(s, /^pwd\b/),
  },
  {
    id: 'term-ls',
    group: 'Getting around',
    title: 'List the files inside the logs folder.',
    hint: 'ls logs',
    check: (s) => ran(s, /^ls(\s+-\w+)*\s+(~\/|\.\/)?logs\/?\b/) || (s.state.cwd === `${HOME}/logs` && ran(s, /^ls\b/)),
  },
  {
    id: 'term-cat',
    group: 'Getting around',
    title: 'Go into the project folder and read README.md.',
    hint: 'cd project, then cat README.md',
    check: (s) => ran(s, /^cat\s+.*README\.md/) && ran(s, /^cd\s+.*project/),
  },
  {
    id: 'term-grep',
    group: 'Reading logs',
    title: 'Save every error line from logs/app.log into errors.txt in your home folder. Watch out: one of them is written in lower case.',
    hint: 'grep -i error ~/logs/app.log > ~/errors.txt',
    check: (s) => {
      const f = file(s, 'errors.txt');
      if (!f) return false;
      const l = f.trim().split('\n');
      return l.length === 3 && l.every((x) => /error/i.test(x));
    },
  },
  {
    id: 'term-count',
    group: 'Reading logs',
    title: 'Count how many requests in logs/app.log returned status 200, without counting by hand.',
    hint: 'grep -c " 200 " ~/logs/app.log, or pipe into wc -l',
    check: (s) => ran(s, /grep\s+.*-c.*200|grep.*200.*\|\s*wc\s+-l/),
  },
  {
    id: 'term-bug',
    group: 'Files',
    title: 'Create a bugs folder in your home folder with a file BUG-1.txt that contains the words "Steps to reproduce".',
    hint: 'mkdir ~/bugs, then echo "Steps to reproduce: ..." > ~/bugs/BUG-1.txt',
    check: (s) => /steps to reproduce/i.test(file(s, 'bugs/BUG-1.txt') || ''),
  },
  {
    id: 'git-init',
    group: 'Git basics',
    title: 'Turn the project folder into a git repository.',
    hint: 'cd ~/project, then git init',
    check: (s) => s.state.git?.root === `${HOME}/project`,
  },
  {
    id: 'git-commit',
    group: 'Git basics',
    title: 'Make your first commit with all the files in the project.',
    hint: 'git add . then git commit -m "Add test project"',
    check: (s) => {
      const c = s.state.git?.commits?.[0];
      return Boolean(c && c.tree['README.md'] && c.tree['tests/login.test.js']);
    },
  },
  {
    id: 'git-branch',
    group: 'Git basics',
    title: 'Create a branch called fix/login and switch to it.',
    hint: 'git switch -c fix/login (or git checkout -b fix/login)',
    check: (s) => s.state.git?.head === 'fix/login',
  },
  {
    id: 'git-change',
    group: 'Git basics',
    title: 'On fix/login, change tests/login.test.js and commit the change. Use git diff before committing to see what changed.',
    hint: 'echo "// checks the error message" >> tests/login.test.js, git diff, git add, git commit -m "..."',
    check: (s) => {
      const g = s.state.git;
      if (!g) return false;
      const first = g.commits[0];
      return g.commits.some((c) => c.branch === 'fix/login' && first && c.tree['tests/login.test.js'] !== first.tree['tests/login.test.js']) && ran(s, /^git\s+diff/);
    },
  },
];
