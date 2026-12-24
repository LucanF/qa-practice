# playwright-lab

The Playwright missions of the course, run with the real Playwright on your computer.

```bash
npm ci
npx playwright install chromium
npm run lab:playwright -- --ui
```

- Your code is in `tests/`. Tests are red until you finish them.
- One file: `npm run lab:playwright -- 01-first`
- Sample answers: `npm run lab:playwright -- --solutions`
- Planted bugs: open `/nibbl/index.html?bug=wrong-receipt` in `page.goto`. A good test turns red.
