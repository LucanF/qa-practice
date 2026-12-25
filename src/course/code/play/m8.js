// The "Play" screens of module 8: algorithms. Kinds in kinds.js.
const J = (s) => s.trim();
export default {
  'code-steps': [
    { kind: 'sort', title: 'Twice the people', say: 'A party grows from 10 to 20 people. How does the work grow?', bins: ['the same', '2 times', '4 times'], about: ['O(1)', 'O(n)', 'O(n²)'], items: [{ text: 'Everybody gets a drink', bin: 1, why: 'One step for each person.' }, { text: 'Turn on the light', bin: 0, why: 'One switch, no matter how many come.' }, { text: 'Everybody shakes hands with everybody', bin: 2, why: 'Twice as many people, and each has twice as many hands to shake.' }, { text: 'Read the guest list once', bin: 1, why: 'One line for each person.' }, { text: 'Look at place 5 of a list', bin: 0, why: 'You go straight to it.' }], why: 'This is [[Big O|big-o]]: not how long it takes, but how it **grows**.' },
    { kind: 'knobs', title: 'Watch it explode', say: 'A loop in a loop. Make `n` ten times larger, and get **10000** steps.', code: 'int n = {0};\nint steps = 0;\nfor (int i = 0; i < n; i++)\n    for (int j = 0; j < n; j++) steps++;\nIO.println(steps);', knobs: [['10', '20', '100']], outputs: { 0: '100', 1: '400', 2: '10000' }, goal: '10000', nudge: { 0: '10 × 10.', 1: 'Twice the data, four times the work. Go on.' }, why: 'Ten times the data, a **hundred** times the work. With 20,000 rows that is 400 million steps.' },
    { kind: 'boxes', title: 'A better memory', say: 'Is any number there twice? Instead of comparing all pairs, remember what you have seen.', code: 'Set<Integer> seen = new HashSet<>();\nfor (int n : List.of(4, 8, 4)) {\n    if (!seen.add(n)) IO.println("double: " + n);\n}', steps: [
      { line: 2, q: 'The 4 comes. Have we seen it?', options: ['yes', 'no'], a: 1, box: 'seen', put: '4', nudge: 'The memory is still empty.', say: 'New, so we remember it.' },
      { line: 2, q: 'The 8 comes. Seen before?', options: ['yes', 'no'], a: 1, box: 'seen', put: '4 8', nudge: 'Only the 4 is in the memory.', say: 'We remember it too.' },
      { line: 2, q: 'Again a 4. Seen before?', options: ['yes', 'no'], a: 0, out: 'double: 4', nudge: 'Look into the memory.', say: 'Three steps instead of nine comparisons. A little memory saves a lot of time.' }] },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'O(1): one look', code: 'map.get("tea")' }, { see: 'O(n): one loop', code: 'for (int p : prices)' }, { see: 'O(n²): a loop in a loop', code: 'for (…) for (…)' }, { see: 'Seen before?', code: '!seen.add(n)' }] },
  ],

  'code-binary-search': [
    { kind: 'halve', title: 'Three looks for seven boxes', say: 'The numbers are sorted, but the boxes are closed. Find the **41**.', data: [5, 12, 20, 33, 41, 58, 70], find: 41, why: 'Seven boxes, and three looks are always enough: 7, 3, 1.' },
    { kind: 'halve', title: 'Twice as many, one look more', say: 'Fifteen boxes. Find the **24**. How many looks do you think you need?', data: [3, 8, 11, 17, 24, 30, 36, 42, 49, 55, 61, 68, 74, 80, 93], find: 24, why: 'Double the boxes, and you need only **one** look more. A million boxes: 20 looks.' },
    { kind: 'sort', title: 'When does it work?', say: 'You throw away half without looking. When may you do that?', bins: ['works', 'does not'], about: ['sorted', 'not sorted'], items: [{ text: 'A dictionary', bin: 0, why: 'From A to Z.' }, { text: 'A shuffled deck of cards', bin: 1, why: 'The left half tells you nothing about the right half.' }, { text: 'Versions: good, good, bad, bad', bin: 0, why: 'First all good ones, then all bad ones. That is an order too!' }, { text: 'Orders as they came in, by price', bin: 1, why: 'They are sorted by time, not by price.' }], why: 'The third one is real: `git bisect` finds the commit that broke the app in this way.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'The middle box', code: 'int mid = (low + high) / 2;' }, { see: 'Throw the left side away', code: 'low = mid + 1;' }, { see: 'Throw the right side away', code: 'high = mid - 1;' }, { see: 'As long as a box is left', code: 'while (low <= high)' }] },
  ],

  'code-sorting': [
    { kind: 'bubble', title: 'Neighbours', say: 'You can only compare two neighbours. The smaller one goes to the left. Sort them.', data: [7, 3, 5], why: 'The 7 walked all the way to the right. Three numbers, three looks.' },
    { kind: 'bubble', title: 'One more number', say: 'Four numbers. After each pass the largest one is at its place, and turns yellow.', data: [6, 9, 2, 4], why: 'Six looks for four numbers. For 100 numbers it is 4,950. You could feel it: this is a loop in a loop.' },
    { kind: 'boxes', title: 'Two cups and a swap', say: 'Swap coffee and tea. You need a third cup, or one of them is lost.', code: 'int a = 9;\nint b = 5;\nint keep = a;\na = b;\nb = keep;\nIO.println(a + " " + b);', steps: [
      { line: 0, q: 'What goes into `a`?', options: ['9', '5'], a: 0, box: 'a', nudge: 'Read the line.', say: 'And 5 will go into `b`.' },
      { line: 1, q: 'And into `b`?', options: ['9', '5'], a: 1, box: 'b', nudge: 'Read the line.', say: 'Now the third cup.' },
      { line: 2, q: 'What does `keep` get?', options: ['5', '9'], a: 1, box: 'keep', nudge: 'A copy of what is in `a`.', say: 'The 9 is safe.' },
      { line: 3, q: '`a = b`. What is in `a` now?', options: ['5', '9'], a: 0, box: 'a', nudge: 'Look into `b`.', say: 'Without `keep` the 9 would be gone now.' },
      { line: 4, q: 'And in `b`?', options: ['5', '9'], a: 1, box: 'b', nudge: 'Who still has the old value of `a`?', say: 'Swapped.' },
      { line: 5, q: 'What is printed?', options: ['5 9', '9 5'], a: 0, out: true, nudge: 'First `a`, then `b`.', say: 'Three lines that you will know by heart.' }] },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'Wrong order?', code: 'if (a[i] > a[i + 1])' }, { see: 'The third cup', code: 'int keep = a[i];' }, { see: 'Swap', code: 'a[i] = a[i + 1];  a[i + 1] = keep;' }, { see: 'At work', code: 'Collections.sort(list);' }] },
  ],

  'code-stack': [
    { kind: 'memory', title: 'A pile of plates', say: 'You always take the plate on top. Your Back button works like this.', code: J(`
Deque<String> pages = new ArrayDeque<>();
pages.push("home");
pages.push("menu");
pages.push("tea");
IO.println(pages.pop());
IO.println(pages.peek());`), steps: [
      { line: 2, q: 'You go to “home”, then to “menu”. What is on top?', options: ['home', 'menu'], a: 1, nudge: '`push` puts it on top.', say: 'The newest is always on top.', see: { names: { pages: '#1' }, things: { 1: { pile: ['"home"', '"menu"'] } } } },
      { line: 3, q: 'Then to “tea”. What is at the bottom?', options: ['home', 'tea'], a: 0, nudge: 'Nobody has touched the first plate.', say: 'Three pages high.', see: { things: { 1: { pile: ['"home"', '"menu"', '"tea"'] } } } },
      { line: 4, q: 'You press Back: `pop()`. Which one comes off?', options: ['home', 'tea'], a: 1, out: true, nudge: 'You can only take the one on top.', say: 'Last in, first out. This is a [[stack]].', see: { things: { 1: { pile: ['"home"', '"menu"'] } } } },
      { line: 5, q: '`peek()` only looks. What does it see?', options: ['menu', 'home'], a: 0, out: true, nudge: 'What is on top now?', say: 'It looks, and leaves it there.' }] },
    { kind: 'sort', title: 'Pile or line?', say: 'A pile: last in, first out. A line: first in, first out. Which one is it?', bins: ['pile', 'line'], about: ['stack', 'queue'], items: [{ text: 'Undo in a text', bin: 0, why: 'You undo the **last** thing first.' }, { text: 'People at the till', bin: 1, why: 'Who came first is served first. Else there is trouble.' }, { text: 'Pages to print', bin: 1, why: 'The first document comes out first.' }, { text: 'Methods that wait', bin: 0, why: 'You have seen it in module 7: the last call answers first.' }], why: 'Same boxes, one difference: from which end you take.' },
    { kind: 'knobs', title: 'Be fair', say: 'Ana came first, and she should be served first. Make a line. Print **Ana**.', code: 'Deque<String> line = new ArrayDeque<>();\nline.{0}("Ana");\nline.{0}("Dan");\nIO.println(line.remove());', knobs: [['push', 'add']], outputs: { 0: 'Dan', 1: 'Ana' }, goal: 'Ana', miss: '`push` puts Dan in front of Ana. That is a pile.', why: '`add` goes to the end, `remove` takes the front.' },
    { kind: 'memory', title: 'Every bracket needs a partner', say: 'Is `( { )` correct? Put every opening one on the pile. A closing one takes the top.', code: J(`
Deque<Character> open = new ArrayDeque<>();
open.push('(');
open.push('{');
char top = open.pop();
IO.println(top == '(');`), steps: [
      { line: 1, q: 'The first one is `(`. What do you do?', options: ['put it on the pile', 'take one off'], a: 0, nudge: 'It opens something.', say: 'It waits for its partner.', see: { names: { open: '#1' }, things: { 1: { pile: ["'('"] } } } },
      { line: 2, q: 'Then `{`. What is on top now?', options: ['(', '{'], a: 1, nudge: 'It opens something too.', say: 'Now `}` must come first, and then `)`.', see: { things: { 1: { pile: ["'('", "'{'"] } } } },
      { line: 3, q: 'But `)` comes. Which one do you take off?', options: ['(', '{'], a: 1, nudge: 'You can only take the top.', say: 'The top is `{`, and the closing one is `)`.', see: { names: { top: "'{'" }, things: { 1: { pile: ["'('"] } } } },
      { line: 4, q: 'Do they fit together?', options: ['true', 'false'], a: 1, out: true, nudge: 'Is `{` the partner of `)`?', say: 'Not correct. The Java compiler checks your braces in exactly this way.' }] },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'On top', code: 'pages.push("tea");' }, { see: 'Take the top', code: 'pages.pop()' }, { see: 'Only look', code: 'pages.peek()' }, { see: 'A line instead', code: 'line.add("Ana");  line.remove()' }] },
  ],

  'code-streams': [
    { kind: 'stream', title: 'A belt with stations', say: 'The prices go down the belt. Choose one station, so that only the prices over 8 arrive.', data: [9, 14, 7, 20], pool: ['twice', 'over8'], slots: 1, solution: [1], goal: [9, 14, 20], nudge: { twice: 'All four arrived, and they are twice as large. You want fewer, not larger.' }, miss: 'Not yet.', why: '`filter` lets some through and stops the others. Nothing is changed.' },
    { kind: 'stream', title: 'Two stations', say: 'Now you want them doubled as well. But first throw out the 7. The order matters!', data: [9, 14, 7, 20], pool: ['twice', 'over8'], slots: 2, solution: [1, 0], goal: [18, 28, 40], nudge: { twice: 'The 7 became 14. Nobody stopped it.', over8: 'The right ones, but they are not doubled yet.', 'twice>over8': 'The 7 was doubled to 14 **first**, and 14 is over 8. So it slipped through.' }, miss: 'Not yet.', why: 'First choose, then change. The other way round the 7 slips in as 14.' },
    { kind: 'stream', title: 'The two smallest', say: 'Find the two cheapest prices. One of the three stations is not needed.', data: [9, 14, 7, 20], pool: ['two', 'plus1', 'sorted'], slots: 2, solution: [2, 0], goal: [7, 9], nudge: { 'two>sorted': 'You took the first two, 9 and 14, and sorted only those. The 7 never had a chance.', two: 'These are the first two in the row, not the two cheapest.', sorted: 'In order now, but all four are still there.' }, miss: 'You want the small ones in front, and then only two of them.', why: 'Sort first, then cut. “Top 3 of everything” is always these two stations.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'Put it on the belt', code: 'prices.stream()' }, { see: 'Keep some', code: '.filter(p -> p > 8)' }, { see: 'Change each one', code: '.map(p -> p * 2)' }, { see: 'Into a new list', code: '.toList()' }] },
  ],

  'code-two-sum': [
    { kind: 'line', title: 'The missing half', say: 'Two numbers should make **10**. You have a 4 in your hand. Tap its partner.', cond: '4 + x == 10', v: 'x', from: 1, to: 9, goal: [6], why: '`10 - 4`. You do not have to try all numbers. You **know** which one you need.' },
    { kind: 'boxes', title: 'The slow way', say: 'First the simple solution: everybody with everybody. The numbers are 4, 9, 1, and you want 10.', code: 'int[] a = {4, 9, 1};\nfor (int i = 0; i < 3; i++)\n    for (int j = i + 1; j < 3; j++)\n        if (a[i] + a[j] == 10) IO.println(i + " " + j);', steps: [
      { line: 3, q: 'First 4 + 9. Is it 10?', options: ['yes', 'no'], a: 1, box: 'sum', put: '13', nudge: 'It is 13.', say: 'Next pair.' },
      { line: 3, q: '4 + 1?', options: ['yes', 'no'], a: 1, box: 'sum', put: '5', nudge: 'It is 5.', say: 'The 4 has no partner. Now the 9.' },
      { line: 3, q: '9 + 1?', options: ['yes', 'no'], a: 0, box: 'sum', put: '10', out: '1 2', nudge: 'Count again.', say: 'Places 1 and 2. In an interview, say this solution first: it works. Then make it faster.' }] },
    { kind: 'memory', title: 'The fast way', say: 'One loop, and a map that remembers who you have met, and where.', code: J(`
Map<Integer, Integer> seenAt = new HashMap<>();
int[] a = {4, 9, 1};
for (int i = 0; i < a.length; i++) {
    int partner = 10 - a[i];
    if (seenAt.containsKey(partner))
        IO.println(seenAt.get(partner) + " " + i);
    seenAt.put(a[i], i);
}`), first: { names: { seenAt: '#1' }, things: { 1: { map: {} } } }, steps: [
      { line: 3, q: 'The 4 needs a partner. Which one?', options: ['6', '10'], a: 0, nudge: '10 - 4.', say: 'Have we met a 6? No. So we write down: 4 was at place 0.', see: { things: { 1: { map: { 4: 0 } } } } },
      { line: 3, q: 'The 9 needs…', options: ['9', '1'], a: 1, nudge: '10 - 9.', say: 'Have we met a 1? Not yet. Write down: 9 at place 1.', see: { things: { 1: { map: { 4: 0, 9: 1 } } } } },
      { line: 4, q: 'The 1 needs a 9. Is it in the map?', options: ['yes', 'no'], a: 0, nudge: 'Look at the left side of the map.', say: 'Met at place 1. No searching: the map knows it at once.' },
      { line: 5, q: 'What is printed?', options: ['1 2', '9 1'], a: 0, out: true, nudge: 'The **places**, not the numbers.', say: 'Three steps instead of three pairs. For 10,000 numbers: 10,000 instead of 50 million.' }] },
    { kind: 'recap', title: 'How to answer in an interview', rows: [{ see: '1. The simple way first', code: 'for (…) for (…)' }, { see: '2. What do I search again and again?', code: 'partner = 10 - a[i]' }, { see: '3. Remember it in a map', code: 'seenAt.put(a[i], i);' }, { see: '4. Test the strange ones', code: '{}   {5}   {5, 5}' }] },
  ],
};
