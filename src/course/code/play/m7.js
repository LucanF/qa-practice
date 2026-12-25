// The "Play" screens of module 7: inside the computer. Kinds in kinds.js.
const J = (s) => s.trim();
export default {
  'code-reference': [
    { kind: 'memory', title: 'Two names, one list', say: 'A box for an object holds an arrow, a [[reference]]. Watch what `=` copies.', code: J(`
List<String> mine = new ArrayList<>();
mine.add("tea");
List<String> yours = mine;
yours.add("cake");
IO.println(mine);`), steps: [
      { line: 1, q: '`mine` gets a tea. How many lists exist?', options: ['1', '2'], a: 0, nudge: 'Count the word `new`.', say: 'One list, one arrow.', see: { names: { mine: '#1' }, things: { 1: ['"tea"'] } } },
      { line: 2, q: '`yours = mine`. What is copied?', options: ['the list', 'the arrow'], a: 1, nudge: 'Do you see a `new` in this line?', say: 'Two arrows, still one list.', see: { names: { yours: '#1' } } },
      { line: 3, q: '`yours.add("cake")`. Where does the cake go?', options: ['into the only list', 'into a list of yours'], a: 0, nudge: 'Follow the arrow of `yours`.', say: 'Both names see it, because both look at the same thing.', see: { things: { 1: ['"tea"', '"cake"'] } } },
      { line: 4, q: 'What is printed for `mine`?', options: ['[tea]', '[tea, cake]'], a: 1, out: true, nudge: 'Follow the arrow of `mine`.', say: 'Nobody touched `mine`, and yet it changed. Now you know why.' }] },
    { kind: 'memory', title: 'A real copy', say: 'One word makes the difference: `new`.', code: J(`
List<String> mine = new ArrayList<>(List.of("tea"));
List<String> yours = new ArrayList<>(mine);
yours.add("cake");
IO.println(mine);`), first: { names: { mine: '#1' }, things: { 1: ['"tea"'] } }, steps: [
      { line: 1, q: '`new ArrayList<>(mine)`. How many lists are there now?', options: ['1', '2'], a: 1, nudge: '`new` always makes a new thing.', say: 'The same tea, but in a second list.', see: { names: { yours: '#2' }, things: { 2: ['"tea"'] } } },
      { line: 2, q: 'Which list gets the cake?', options: ['the first', 'the second'], a: 1, nudge: 'Follow the arrow of `yours`.', say: 'And the other one sleeps on.', see: { things: { 2: ['"tea"', '"cake"'] } } },
      { line: 3, q: 'What is printed?', options: ['[tea]', '[tea, cake]'], a: 0, out: true, nudge: 'Follow the arrow of `mine`.', say: 'A copy costs one line, and saves you hours of searching.' }] },
    { kind: 'sort', title: 'Value or arrow?', say: 'What does each box hold: the thing itself, or an arrow to it?', bins: ['the value', 'an arrow'], about: ['= makes a copy', '= shares it'], items: [{ text: 'int cups', bin: 0, why: 'A number sits right in the box.' }, { text: 'List<String> menu', bin: 1, why: 'A list is an object.' }, { text: 'boolean open', bin: 0, why: 'true or false sits right in the box.' }, { text: 'Cup mine', bin: 1, why: 'Made with `new`, so it is an object.' }, { text: 'double price', bin: 0, why: 'A number sits right in the box.' }], why: 'Small letter: value. Capital letter: arrow. It is as simple as that in Java.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'A second arrow', code: 'yours = mine;' }, { see: 'A second list', code: 'yours = new ArrayList<>(mine);' }, { see: 'No arrow at all', code: 'yours = null;' }] },
  ],

  'code-catch': [
    { kind: 'memory', title: 'The safety net', say: 'Below the trapeze hangs a net. The show goes on. Which lines run?', code: J(`
try {
    IO.println("A");
    int n = Integer.parseInt("ten");
    IO.println("B");
} catch (NumberFormatException e) {
    IO.println("C");
}
IO.println("D");`), steps: [
      { line: 1, q: 'What is printed first?', options: ['A', 'B'], a: 0, out: true, nudge: 'From the top.', say: 'All good so far.' },
      { line: 2, q: '`"ten"` is not a number. Where does Java go?', options: ['to the next line', 'to the catch'], a: 1, nudge: 'It fell. What hangs below?', say: 'It falls into the net. The rest of the `try` is skipped.' },
      { line: 5, q: 'What is printed now?', options: ['B', 'C'], a: 1, out: true, nudge: 'We are inside the net.', say: 'B was never printed.' },
      { line: 7, q: 'And then?', options: ['the program stops', 'D'], a: 1, out: 'D', nudge: 'It fell into a net, not on the floor.', say: 'The show goes on.' }] },
    { kind: 'sort', title: 'A net for what?', say: 'Some errors are part of life: `catch` them. Others are bugs: repair them. Sort.', bins: ['catch it', 'fix the code'], about: ['part of life', 'a bug'], items: [{ text: 'Somebody typed “ten”', bin: 0, why: 'People do that. The program must be ready.' }, { text: 'Place 5 of a list with 5', bin: 1, why: 'The loop goes one too far. A net would only hide it.' }, { text: 'The file is not there', bin: 0, why: 'Files disappear. The program must be ready.' }, { text: 'A dot on null', bin: 1, why: 'Somebody forgot to fill a box. Find out who.' }], why: 'A net under everything hides the bugs you want to find.' },
    { kind: 'spot', title: 'The worst net', say: 'This program always says that everything is fine.', rows: ['try {', '    save(order);', '} catch (Exception e) |{ }|', 'IO.println("Saved!");'], asks: [{ q: 'Which part hides every error? Tap it.', a: '2.1', say: 'An empty net. The order is lost, and the customer reads “Saved!”.', nudge: 'What happens with the error once it is caught?' }] },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'The risky step', code: 'try { … }' }, { see: 'The net, for one kind', code: 'catch (NumberFormatException e)' }, { see: 'What happened?', code: 'e.getMessage()' }] },
  ],

  'code-recursion': [
    { kind: 'memory', title: 'A pile of waiting calls', say: 'You ask: how many people stand in front of you? Everybody asks the next one, and waits.', code: J(`
int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}

void main() {
    IO.println(sum(2));
}`), first: { pile: ['main', 'sum(2)'] }, steps: [
      { line: 2, q: '`sum(2)` needs `2 + sum(1)`. What must it do?', options: ['wait for sum(1)', 'return 2'], a: 0, nudge: 'It does not know `sum(1)` yet.', say: 'It asks, and waits below.', see: { pile: ['main', 'sum(2) waits: 2 + ?', 'sum(1)'] } },
      { line: 2, q: '`sum(1)` needs `1 + sum(0)`. And now?', options: ['return 1', 'ask and wait'], a: 1, nudge: 'The same story once more.', say: 'The pile grows.', see: { pile: ['main', 'sum(2) waits: 2 + ?', 'sum(1) waits: 1 + ?', 'sum(0)'] } },
      { line: 1, q: '`sum(0)`: the stop! What does it return?', options: ['0', '1'], a: 0, nudge: 'Read the first line of the method.', say: 'The first one who knows the answer. Now the pile goes down.', see: { pile: ['main', 'sum(2) waits: 2 + ?', 'sum(1) = 1 + 0'] } },
      { line: 2, q: '`sum(1)` is `1 + 0`. It gives 1. What does `sum(2)` give?', options: ['2', '3'], a: 1, nudge: '2 + 1.', say: 'The last to ask was the first to answer.', see: { pile: ['main'] }, out: '3' }] },
    { kind: 'knobs', title: 'Do not forget the stop', say: 'Without a stop the pile grows until the memory is full. Make it print **3**, **2**, **1**.', code: 'void down(int n) {\n    if (n == {0}) return;\n    IO.println(n);\n    down(n - 1);\n}\n\nvoid main() {\n    down(3);\n}', knobs: [['3', '1', '0']], outputs: { 0: '', 1: '3\n2', 2: '3\n2\n1' }, goal: '3\n2\n1', nudge: { 0: 'It stops before it has printed anything.', 1: 'It stops at 1, before the 1 is printed.' }, why: 'Every recursion needs a stop, and every step must come closer to it.' },
    { kind: 'knobs', title: 'Before or after?', say: 'The print can stand before or after the call. Print **1, 2, 3**, upwards.', code: 'void count(int n) {\n    if (n == 0) return;\n    {0}\n    {1}\n}\n\nvoid main() {\n    count(3);\n}', knobs: [['IO.println(n);', 'count(n - 1);'], ['count(n - 1);', 'IO.println(n);']], outputs: { '00': '3\n2\n1', '01': '3\n3', 10: '', 11: '1\n2\n3' }, goal: '1\n2\n3', nudge: { '00': 'It prints first and asks later, so 3 comes first.', '01': 'Two prints and no call. Each knob has two sides.', 10: 'Two calls and no print.' }, why: 'First go all the way down, then print on the way back up.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'The stop', code: 'if (n == 0) return 0;' }, { see: 'The same question, smaller', code: 'sum(n - 1)' }, { see: 'Together', code: 'return n + sum(n - 1);' }, { see: 'No stop', code: 'StackOverflowError' }] },
  ],

  'code-binary': [
    { kind: 'bits', title: 'Four lights', say: 'A computer has only lights: on or off. Each one is worth **twice** its right neighbour. Make a **5**.', places: [8, 4, 2, 1], goal: 5, why: '4 + 1. A computer writes 5 as `0101`, or simply `101`.' },
    { kind: 'bits', title: 'A larger one', say: 'Now make a **13**. Start with the largest light that fits.', places: [16, 8, 4, 2, 1], goal: 13, why: '8 + 4 + 1. Every number has exactly one pattern of lights.' },
    { kind: 'bits', title: 'All of them', say: 'What is the largest number with four lights? It is **15**. Turn it on.', places: [8, 4, 2, 1], goal: 15, why: '15, one less than 16. And one more? There is no fifth light, so everything falls back to 0.' },
    { kind: 'knobs', title: 'The counter falls over', say: 'An `int` has 32 lights and ends at 2147483647. Give the number more room, and print **2147483648**.', code: '{0} big = 2147483647;\nbig = big + 1;\nIO.println(big);', knobs: [['int', 'long']], outputs: { 0: '-2147483648', 1: '2147483648' }, goal: '2147483648', miss: 'Like an old car counter: after the largest comes the smallest. This is [[overflow]], and Java says nothing.', why: '`long` has 64 lights. Large numbers belong in your test data!' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'Lights: 4 and 1', code: '101  →  5' }, { see: '32 lights', code: 'int' }, { see: '64 lights', code: 'long big = 3000000000L;' }, { see: 'Show me the lights', code: 'Integer.toBinaryString(5)' }] },
  ],

  'code-decimals': [
    { kind: 'sort', title: 'Does it ever end?', say: 'Write 1/3 with decimals: 0.3333… It never ends. A computer cuts it off. Which of these end?', bins: ['ends', 'never ends'], about: ['exact', 'cut off'], items: [{ text: '1/2', bin: 0, why: '0.5, and done.' }, { text: '1/3', bin: 1, why: '0.3333 and so on for ever.' }, { text: '1/4', bin: 0, why: '0.25, and done.' }, { text: '2/3', bin: 1, why: '0.6666 and so on for ever.' }], why: 'A computer works with halves, quarters, eighths. There 0.1 is like 1/3 for us: it never ends.' },
    { kind: 'knobs', title: 'Nearly is not equal', say: '0.1 + 0.2 is 0.30000000000000004. Ask the right question, and get **true**.', code: 'double sum = 0.1 + 0.2;\nIO.println({0});', knobs: [['sum == 0.3', 'sum < 0.3', 'Math.abs(sum - 0.3) < 0.001']], outputs: { 0: 'false', 1: 'false', 2: 'true' }, goal: 'true', nudge: { 0: 'They differ in the 17th digit, and `==` sees it.', 1: 'It is a tiny bit **more** than 0.3.' }, why: 'Do not ask “is it the same?”. Ask “is it close enough?”.' },
    { kind: 'share', title: 'Count the coins', say: 'Banks do not count in 10.50 lei. They count coins: 100 bani in a leu. Here 6 coins fill a box: make **2 full boxes** and **3 coins** over.', thing: 'coins', per: 6, from: 8, max: 29, goal: { full: 2, rest: 3 }, why: '`/` for the full boxes, `%` for the rest. With 100 in a box you have lei and bani, and never a wrong cent.' },
    { kind: 'knobs', title: 'The missing zero', say: '1005 bani are 10 lei and 5 bani. Print **10.05**.', code: 'int bani = 1005;\nint rest = bani % 100;\nString zero = {0};\nIO.println(bani / 100 + "." + zero + rest);', knobs: [['""', '"0"', 'rest < 10 ? "0" : ""']], outputs: { 0: '10.5', 1: '10.05', 2: '10.05' }, goal: '10.05', miss: '10.5 is ten and a half. That is 45 bani too much!', why: 'A fixed zero works here, but not for 1050. The question `rest < 10` works for all of them. Test both!' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'Nearly exact', code: 'double' }, { see: 'Close enough?', code: 'Math.abs(a - b) < 0.001' }, { see: 'Money: count the coins', code: 'int bani = 1050;' }, { see: 'Lei, and the rest', code: 'bani / 100   bani % 100' }] },
  ],

  'code-robust': [
    { kind: 'sort', title: 'Three guards', say: 'Every line should be `name;price`. Three guards stand in a row. Which one stops each line?', bins: ['shape', 'type', 'value'], about: ['two parts?', 'a number?', 'makes sense?'], items: [{ text: 'Cake', bin: 0, why: 'There is no `;`, so only one part.' }, { text: 'Soup;x', bin: 1, why: 'Two parts, but `x` is not a number.' }, { text: 'Pie;-3', bin: 2, why: 'Two parts and a number. But who sells a pie for -3?' }, { text: 'Tea;7;8', bin: 0, why: 'Three parts.' }, { text: 'Milk;', bin: 0, why: 'Nothing after the `;`. Java’s `split` gives you only one part.' }], why: 'Shape, type, value, in this order. The next guard can trust the one before.' },
    { kind: 'boxes', title: 'Where does the net hang?', say: 'Three lines, the second one is broken. The net hangs around the **whole** loop.', code: 'int sum = 0;\ntry {\n    for (String s : List.of("7", "x", "9")) {\n        sum += Integer.parseInt(s);\n    }\n} catch (NumberFormatException e) { }\nIO.println(sum);', steps: [
      { line: 3, q: 'First line: “7”. What is in the box?', options: ['7', '0'], a: 0, box: 'sum', nudge: '0 + 7.', say: 'Good.' },
      { line: 3, q: 'Second line: “x”. Where does Java fall?', options: ['out of the loop', 'to the “9”'], a: 0, nudge: 'Where does the net hang: inside the loop, or outside?', say: 'The net is outside, so the loop is over.' },
      { line: 6, q: 'What is printed?', options: ['16', '7'], a: 1, out: true, nudge: 'Did anybody add the 9?', say: 'One bad line cost you all the good ones after it. And nobody was told.' }] },
    { kind: 'order', title: 'Hang it inside', say: 'Now the net hangs **inside** the loop. Print **bad: x** and then **16**.', cards: [{ code: 'int sum = 0;' }, { code: 'for (String s : List.of("7", "x", "9")) {', needs: [0] }, { code: '    try { sum += Integer.parseInt(s); }', needs: [1] }, { code: '    catch (NumberFormatException e) { IO.println("bad: " + s); } }', out: 'bad: x', needs: [2] }, { code: 'IO.println(sum);', out: '16', needs: [3] }], goal: 'bad: x\n16', early: 'The red line is too early. Box, loop, try, catch, and the print at the very end.', why: 'Now each line has its own net. The bad one is named, and the good ones count.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'Shape', code: 'parts.length != 2' }, { see: 'Type', code: 'try { Integer.parseInt(x) }' }, { see: 'Value', code: 'price < 0' }, { see: 'Next line, please', code: 'continue;' }] },
  ],
};
