import { look, mission, project, uni } from './kit.js';

const J = String.raw;
export default [
mission('while', 'Again and again', 5, 'while', {
  look: look(J`
int n = 3;
while (n > 0) {
    IO.println(n);
    n = n - 1;
}
IO.println("Go!");`, ['3\n2\n1\nGo!', '3\n2\n1\n0\nGo!', '3\nGo!'], 0, 'After each round Java asks again: is `n > 0`? When `n` is 0 the answer is no, so 0 is never printed.'),
  idea: '`while` repeats a block **as long as** the condition is true.\n\n1. Ask the question.\n2. Yes: run the block, then back to 1.\n3. No: go on after the block.\n\nSomething in the block must change the answer one day. If not, the loop never ends: an [[infinite loop]].',
  change: { task: 'This loop never ends. Run it, then add the **one missing line**, so that it prints 1, 2, 3.', code: J`
int n = 1;
while (n <= 3) {
    IO.println(n);
}`, expected: '1\n2\n3', solution: J`
int n = 1;
while (n <= 3) {
    IO.println(n);
    n = n + 1;
}`, hint: '`n` always stays 1. Make it grow at the end of the block.' },
  write: { task: 'You save **50 lei** every week for a bike of **230 lei**. How many weeks do you need? Use a loop and print `Weeks: 5`.', starter: J`
int saved = 0;
int weeks = 0;`, expected: 'Weeks: 5', solution: J`
int saved = 0;
int weeks = 0;
while (saved < 230) {
    saved = saved + 50;
    weeks = weeks + 1;
}
IO.println("Weeks: " + weeks);`, must: [{ re: /while\s*\(/, msg: 'The answer is right. Now let a `while` loop find it.' }], hints: ['Repeat as long as you do not have enough: `saved < 230`.', 'Two things change in each round: `saved` and `weeks`.'], decoys: ['while (saved > 230) {'] },
  work: '“Try again until it works, but at most 5 times” is a `while`. The “at most 5 times” is the part that people forget.',
  uni: uni('iteration with an initial test', 'structura repetitivă cu test inițial', 'prog', 'The question comes before the block, so the block may run zero times. Java also has `do { } while (...)`, which asks after the block and runs at least once.', 'How often does `while (false) { x(); }` call `x`?', 'Never. (Java even refuses to compile it, because the block can never be reached.)'),
}),

mission('for', 'Count with for', 5, 'for', {
  look: look(J`
for (int i = 0; i < 3; i++) {
    IO.println("Round " + i);
}`, ['Round 1\nRound 2\nRound 3', 'Round 0\nRound 1\nRound 2', 'Round 0\nRound 1\nRound 2\nRound 3'], 1, 'The count starts at 0 and stops **before** 3. That is still three rounds: 0, 1 and 2.'),
  idea: 'A `for` keeps the three parts of a counting loop on one line:\n\n```\nfor (int i = 0; i < 3; i++)\n     start      ask    step\n```\n`i++` means `i = i + 1`.\n\nStart at 0 and use `<`: then the number in the middle is exactly the number of rounds.',
  change: { task: 'Print the numbers of the tables: 1, 2, 3, 4. Change the start and the question.', code: J`
for (int i = 0; i < 4; i++) {
    IO.println("Table " + i);
}`, expected: 'Table 1\nTable 2\nTable 3\nTable 4', solution: J`
for (int i = 1; i <= 4; i++) {
    IO.println("Table " + i);
}`, must: [{ re: /for\s*\(/, msg: 'Keep the loop.' }], hint: 'Start at 1 and accept 4 too.' },
  write: { task: 'Print the times table of 7, from 1 to 5:\n```\n1 x 7 = 7\n2 x 7 = 14\n...\n5 x 7 = 35\n```', starter: J`
int number = 7;`, expected: '1 x 7 = 7\n2 x 7 = 14\n3 x 7 = 21\n4 x 7 = 28\n5 x 7 = 35', solution: J`
int number = 7;
for (int i = 1; i <= 5; i++) {
    IO.println(i + " x " + number + " = " + i * number);
}`, must: [{ re: /for\s*\(/, msg: 'Five lines, one loop. Use `for`.' }], hints: ['Only `i` changes from line to line.', 'Inside the loop: `IO.println(i + " x " + number + " = " + i * number);`'], decoys: ['for (int i = 1; i < 5; i++) {', 'for (int i = 1; i <= 5; i++);'] },
  work: 'Ten test users, a hundred rows, a thousand requests: a loop does not get bored, and it makes no typing mistakes.',
  uni: uni('counted loop', 'structura repetitivă cu număr cunoscut de pași', 'prog', 'Use `for` when you know the number of rounds, and `while` when you only know when to stop. Each can be rewritten as the other.', 'What is `i` after `for (int i = 0; i < 3; i++) { }`?', 'It no longer exists. `i` lives only in the loop. Inside, its last value was 2.'),
}),

mission('total', 'A total that grows', 5, 'total', {
  look: look(J`
int total = 0;
for (int i = 1; i <= 4; i++) {
    total = total + i;
}
IO.println(total);`, ['4', '10', '1\n3\n6\n10'], 1, '1 + 2 + 3 + 4 = 10. The print is after the loop, so it happens once.'),
  idea: 'To add many things you need a box that lives **outside** the loop.\n\n1. Before: `int total = 0;`\n2. Inside: `total += i;` which is short for `total = total + i;`\n3. After: use the total.\n\nCounting works the same way, with `count++`.',
  change: { task: 'The total is wrong, because the box is made new in every round. Move **one line** so that it prints 60.', code: J`
for (int i = 1; i <= 3; i++) {
    int total = 0;
    total += i * 10;
    if (i == 3) IO.println(total);
}`, expected: '60', solution: J`
int total = 0;
for (int i = 1; i <= 3; i++) {
    total += i * 10;
    if (i == 3) IO.println(total);
}`, must: [{ re: /total\s*\+=|total\s*=\s*total\s*\+/, msg: 'Keep adding inside the loop.' }], hint: 'Make the box before the loop starts.' },
  write: { task: 'Ask for **three** prices with the question `Price? ` and print the total and the average:\n```\nTotal: 10\nAverage: 3.3333333333333335\n```\nUse one loop.', starter: J`
int total = 0;`, cases: [{ input: ['2', '3', '5'], expected: 'Price? 2\nPrice? 3\nPrice? 5\nTotal: 10\nAverage: 3.3333333333333335' }, { input: ['9', '9', '9'], expected: 'Price? 9\nPrice? 9\nPrice? 9\nTotal: 27\nAverage: 9.0' }], solution: J`
int total = 0;
for (int i = 0; i < 3; i++) {
    int price = Integer.parseInt(IO.readln("Price? "));
    total += price;
}
IO.println("Total: " + total);
IO.println("Average: " + total / 3.0);`, must: [{ re: /for\s*\(|while\s*\(/, msg: 'Ask inside one loop, not three times by hand.' }], hints: ['Inside the loop: ask, then add.', 'The average needs decimals: divide by `3.0`.'], decoys: ['total = price;', 'IO.println("Average: " + total / 3);'] },
  work: 'Every report is this pattern: go through the rows, add, count, divide. SQL does it for you with `SUM` and `AVG`, in exactly this way.',
  uni: uni('accumulator', 'variabilă acumulator', 'prog', 'The start value is the one that changes nothing: 0 for a sum, 1 for a product, empty text for gluing.', 'Which start value do you need for 1 × 2 × 3 × 4?', '1. With 0 the result stays 0 for ever.'),
}),

mission('off-by-one', 'One too many', 5, 'off-by-one', {
  look: look(J`
String word = "cake";
IO.println(word.length());
IO.println(word.charAt(0));
IO.println(word.charAt(3));`, ['4\nc\ne', '4\nc\nk', '3\nc\ne'], 0, 'There are 4 letters, but Java numbers them 0, 1, 2, 3. The last one is always at `length() - 1`.'),
  idea: 'Java counts places from **0**. A word with 4 letters has the places 0, 1, 2 and 3. Place 4 does not exist, and asking for it stops the program.\n\nSo the loop over all places is:\n\n`for (int i = 0; i < word.length(); i++)`\n\nWith `<=` you go **one too far**. It is the most common loop bug there is.',
  change: { task: 'This program crashes at the end. Run it, read the message, and repair the loop.', code: J`
String word = "tea";
for (int i = 0; i <= word.length(); i++) {
    IO.println(word.charAt(i));
}`, expected: 't\ne\na', solution: J`
String word = "tea";
for (int i = 0; i < word.length(); i++) {
    IO.println(word.charAt(i));
}`, must: [{ re: /for\s*\(/, msg: 'Keep the loop.' }], hint: 'The last place is `length() - 1`. Which sign stops there?' },
  write: { task: 'Print a word **backwards** on one line. Ask `Word? `. For `stressed` you get `desserts`.', starter: J`
String word = IO.readln("Word? ");
String back = "";`, cases: [{ input: ['stressed'], expected: 'Word? stressed\ndesserts' }, { input: ['ab'], expected: 'Word? ab\nba' }], solution: J`
String word = IO.readln("Word? ");
String back = "";
for (int i = word.length() - 1; i >= 0; i--) {
    back += word.charAt(i);
}
IO.println(back);`, must: [{ re: /for\s*\(|while\s*\(/, msg: 'Do it with your own loop this time.' }], hints: ['Start at the last place and go down to 0.', '`for (int i = word.length() - 1; i >= 0; i--)`'], decoys: ['for (int i = word.length(); i >= 0; i--) {', 'for (int i = word.length() - 1; i > 0; i--) {'] },
  work: 'The last row is missing, the first item appears twice, page 11 is empty. All of these are “off by one”. Look at the first and the last item before anything else.',
  uni: uni('zero-based indexing', 'indexare de la zero', 'data', 'The number is a distance from the start. The first item is 0 steps away. That is why the valid places are 0 to n − 1.', 'How many numbers are there from `a` to `b`, both included?', '`b - a + 1`. A fence with 10 panels needs 11 posts, so this is also called the fence post error.'),
}),

mission('nested', 'A loop in a loop', 6, 'nested', {
  look: look(J`
for (int row = 1; row <= 2; row++) {
    for (int seat = 1; seat <= 3; seat++) {
        IO.print(row + "" + seat + " ");
    }
    IO.println();
}`, ['11 22', '11 12 13\n21 22 23', '11 21\n12 22\n13 23'], 1, 'For **each** row the inner loop runs completely. `IO.print` stays on the line. `IO.println()` ends it.'),
  idea: 'A loop can contain another loop. Think of a clock: the minute hand goes all the way round before the hour hand moves one step.\n\nTwo rows with three seats are 2 × 3 = 6 rounds in total.\n\n`IO.print` prints without going to a new line.',
  change: { task: 'The cinema grew. Make **3 rows with 4 seats**.', code: J`
for (int row = 1; row <= 2; row++) {
    for (int seat = 1; seat <= 3; seat++) {
        IO.print("o");
    }
    IO.println();
}`, expected: 'oooo\noooo\noooo', solution: J`
for (int row = 1; row <= 3; row++) {
    for (int seat = 1; seat <= 4; seat++) {
        IO.print("o");
    }
    IO.println();
}`, hint: 'The outer loop makes the rows, the inner loop the seats.' },
  write: { task: 'Draw stairs. Ask `Steps? `. For 4:\n```\n#\n##\n###\n####\n```', starter: J`
int steps = Integer.parseInt(IO.readln("Steps? "));`, cases: [{ input: ['4'], expected: 'Steps? 4\n#\n##\n###\n####' }, { input: ['2'], expected: 'Steps? 2\n#\n##' }], solution: J`
int steps = Integer.parseInt(IO.readln("Steps? "));
for (int row = 1; row <= steps; row++) {
    for (int i = 0; i < row; i++) {
        IO.print("#");
    }
    IO.println();
}`, hints: ['Row 1 has one `#`, row 2 has two. So the inner loop runs `row` times.', 'After the inner loop, end the line with `IO.println();`'], decoys: ['for (int i = 0; i < steps; i++) {'] },
  work: 'Compare every customer with every order and you have a loop in a loop. 1,000 × 1,000 is a million rounds. That is how fast code gets slow.',
  uni: uni('nested loops', 'structuri repetitive imbricate', 'data', 'The work multiplies. Two loops of n rounds make n × n steps. You will meet this as O(n²) in the last module.', 'How often does the body run in `for (i = 0; i < 5; i++) for (j = 0; j < i; j++)`?', '0 + 1 + 2 + 3 + 4 = 10 times.'),
}),

mission('search', 'Checkpoint: guess the number', 8, 'search', {
  look: look(J`
for (int i = 1; i <= 10; i++) {
    if (i % 4 == 0) {
        IO.println("Found " + i);
        break;
    }
}
IO.println("Done");`, ['Found 4\nFound 8\nDone', 'Found 4\nDone', 'Found 4'], 1, '`break` leaves the loop at once. 8 is never looked at. The line after the loop still runs.'),
  idea: 'When you have what you were looking for, stop. `break` leaves the loop.\n\nA [[flag]] remembers what happened:\n\n```\nboolean found = false;\n// in the loop: found = true; break;\nif (!found) ...\n```\n“Not found” is only certain **after** the whole loop.',
  change: { task: 'Find the first number from 1 to 100 that you can divide by 7 **and** by 5. The program prints all of them. Stop after the first.', code: J`
for (int i = 1; i <= 100; i++) {
    if (i % 7 == 0 && i % 5 == 0) {
        IO.println(i);
    }
}`, expected: '35', solution: J`
for (int i = 1; i <= 100; i++) {
    if (i % 7 == 0 && i % 5 == 0) {
        IO.println(i);
        break;
    }
}`, must: [{ re: /break\s*;/, msg: 'Leave the loop with `break`.' }], hint: 'One word after the print.' },
  write: { task: 'A guessing game. The secret is **7**, and there are at most **3** tries. Ask `Guess? `. Answer `Higher` or `Lower`. On a hit print `Yes!` and stop. After three misses print `It was 7`.', starter: J`
int secret = 7;
boolean found = false;`, cases: [{ input: ['5', '9', '7'], expected: 'Guess? 5\nHigher\nGuess? 9\nLower\nGuess? 7\nYes!' }, { input: ['7'], expected: 'Guess? 7\nYes!' }, { input: ['1', '2', '3'], expected: 'Guess? 1\nHigher\nGuess? 2\nHigher\nGuess? 3\nHigher\nIt was 7' }], solution: J`
int secret = 7;
boolean found = false;
for (int i = 0; i < 3; i++) {
    int guess = Integer.parseInt(IO.readln("Guess? "));
    if (guess == secret) {
        IO.println("Yes!");
        found = true;
        break;
    } else if (guess < secret) {
        IO.println("Higher");
    } else {
        IO.println("Lower");
    }
}
if (!found) {
    IO.println("It was 7");
}`, hints: ['A `for` with three rounds. In each: ask, compare, answer.', 'On a hit set `found = true;` and `break;`.', 'After the loop: `if (!found)`.'], decoys: ['if (found) {'] },
  work: 'You have just written a real game with a loop, a decision and a memory. Every login with “3 attempts left” has the same skeleton.',
  uni: uni('linear search', 'căutare liniară', 'data', 'Look at one item after the other until you find it. Best case: 1 step. Worst case: all n steps, and then you know that it is not there.', 'Why must “not found” stand after the loop and not in an `else` inside it?', 'One item that does not match says nothing about the others. You know only when all of them have been checked.'),
}),

project('project-bill', 'Project: Split the bill', 20, {
  goal: 'Build a small tool that you can really use: it splits a bill between friends, with a tip, and no ban gets lost.',
  starter: J`
IO.println("Split the bill");`,
  steps: [
    { title: 'Read the numbers', task: 'Money is safer in **bani** (whole numbers) than in lei with decimals. Ask `Bill in bani? ` and `People? `, then print `Bill: 10000, people: 3`.', cases: [{ input: ['10000', '3'], expected: 'Split the bill\nBill in bani? 10000\nPeople? 3\nBill: 10000, people: 3' }], solution: J`
IO.println("Split the bill");
int bill = Integer.parseInt(IO.readln("Bill in bani? "));
int people = Integer.parseInt(IO.readln("People? "));
IO.println("Bill: " + bill + ", people: " + people);`, hint: '`Integer.parseInt(IO.readln("..."))` reads one number.' },
    { title: 'Add the tip', task: 'After the two questions ask `Tip in %? `. Replace the last line: print `Total: 11000` for a bill of 10000 and a tip of 10.', cases: [{ input: ['10000', '3', '10'], expected: 'Split the bill\nBill in bani? 10000\nPeople? 3\nTip in %? 10\nTotal: 11000' }, { input: ['5000', '2', '0'], expected: 'Split the bill\nBill in bani? 5000\nPeople? 2\nTip in %? 0\nTotal: 5000' }], solution: J`
IO.println("Split the bill");
int bill = Integer.parseInt(IO.readln("Bill in bani? "));
int people = Integer.parseInt(IO.readln("People? "));
int tip = Integer.parseInt(IO.readln("Tip in %? "));
int total = bill + bill * tip / 100;
IO.println("Total: " + total);`, hint: 'The tip is `bill * tip / 100`. Multiply first. `tip / 100` alone is 0.' },
    { title: 'Share it fairly', task: '11000 bani for 3 people is 3666 each, and 2 are left. The first people pay one ban more. After the total print one line for each person:\n```\nPerson 1: 3667\nPerson 2: 3667\nPerson 3: 3666\n```', cases: [{ input: ['10000', '3', '10'], expected: 'Split the bill\nBill in bani? 10000\nPeople? 3\nTip in %? 10\nTotal: 11000\nPerson 1: 3667\nPerson 2: 3667\nPerson 3: 3666' }, { input: ['1000', '2', '0'], expected: 'Split the bill\nBill in bani? 1000\nPeople? 2\nTip in %? 0\nTotal: 1000\nPerson 1: 500\nPerson 2: 500' }], solution: J`
IO.println("Split the bill");
int bill = Integer.parseInt(IO.readln("Bill in bani? "));
int people = Integer.parseInt(IO.readln("People? "));
int tip = Integer.parseInt(IO.readln("Tip in %? "));
int total = bill + bill * tip / 100;
IO.println("Total: " + total);
int left = total % people;
for (int i = 1; i <= people; i++) {
    int share = total / people;
    if (i <= left) {
        share++;
    }
    IO.println("Person " + i + ": " + share);
}`, hint: '`total % people` tells you how many people pay one ban more.' },
    { title: 'Say no to nonsense', task: 'With 0 people the program crashes. Ask `People? ` **again** as long as the answer is less than 1. Nothing else changes.', cases: [{ input: ['1000', '0', '-2', '2', '0'], expected: 'Split the bill\nBill in bani? 1000\nPeople? 0\nPeople? -2\nPeople? 2\nTip in %? 0\nTotal: 1000\nPerson 1: 500\nPerson 2: 500' }, { input: ['300', '1', '10'], expected: 'Split the bill\nBill in bani? 300\nPeople? 1\nTip in %? 10\nTotal: 330\nPerson 1: 330' }], solution: J`
IO.println("Split the bill");
int bill = Integer.parseInt(IO.readln("Bill in bani? "));
int people = Integer.parseInt(IO.readln("People? "));
while (people < 1) {
    people = Integer.parseInt(IO.readln("People? "));
}
int tip = Integer.parseInt(IO.readln("Tip in %? "));
int total = bill + bill * tip / 100;
IO.println("Total: " + total);
int left = total % people;
for (int i = 1; i <= people; i++) {
    int share = total / people;
    if (i <= left) {
        share++;
    }
    IO.println("Person " + i + ": " + share);
}`, hint: 'You do not know how often they will be wrong. That is a `while`.' },
  ],
  work: 'You handled money, rounding and bad input. Payment systems have the same three problems, with more zeros.',
  more: ['Let the first person pay a fixed amount and split only the rest.', 'Print lei and bani: `36.67 lei`.', 'Refuse a tip of more than 50%.'],
}),
];
