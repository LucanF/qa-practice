import { look, mission, uni } from './kit.js';
import play from './play/m1.js';

const J = String.raw;
export default [
mission('print', 'Say something', 4, 'print', {
  look: look(J`
IO.println("Good morning");
IO.println("2 + 2");
IO.println(2 + 2);`, ['Good morning\n2 + 2\n4', 'Good morning\n4\n4', 'Good morning\n2 + 2\n2 + 2'], 0, 'The quotes make the difference. In quotes it is text, so Java prints it as it stands. Without quotes, Java calculates first.'),
  idea: 'A program is a list of instructions. Java starts at `main` and goes down, one line at a time.\n\n`IO.println(...)` prints one line. [[Text|string]] goes between quotes. Every instruction ends with a [[semicolon]].',
  change: { task: 'The café closes at 18. Add a **third line** to the sign, so that it says `Closed: 18`.', code: J`
IO.println("Bean & Byte");
IO.println("Open: 8");`, expected: 'Bean & Byte\nOpen: 8\nClosed: 18', solution: J`
IO.println("Bean & Byte");
IO.println("Open: 8");
IO.println("Closed: 18");`, hint: 'Copy the last line and change the text between the quotes.' },
  write: { task: 'Print this receipt. Do not type 23: let Java **calculate** 9 + 14.\n```\nCoffee: 9\nCake: 14\nTotal:\n23\n```', starter: J`
IO.println("Coffee: 9");`, expected: 'Coffee: 9\nCake: 14\nTotal:\n23', solution: J`
IO.println("Coffee: 9");
IO.println("Cake: 14");
IO.println("Total:");
IO.println(9 + 14);`, must: [{ re: /9\s*\+\s*14|14\s*\+\s*9/, msg: 'The output is right. Now let Java do the sum: write 9 + 14 without quotes.' }], hints: ['You need four `println` lines, one for each line of the receipt.', 'Text needs quotes. The sum must not have them.'], decoys: ['IO.println("9 + 14");'] },
  work: 'Printing is the oldest debugging tool. When a program does something strange, people still print a value to see what is going on.',
  uni: uni('sequential execution', 'execuție secvențială', 'prog', 'Instructions run in the order in which they are written, unless something changes that order. Later you will meet the two things that do: decisions and loops.', 'What is the difference between a statement and an expression?', 'An expression has a value, such as `2 + 2`. A statement does something, such as `IO.println(2 + 2);`.'),
}),

mission('variables', 'A box with a name', 5, 'variable', {
  look: look(J`
int guests = 3;
guests = 5;
IO.println("guests");
IO.println(guests);`, ['3\n5', 'guests\n5', 'guests\n3', '5\n5'], 1, '`"guests"` in quotes is only a word. `guests` without quotes is the box, and its last value is 5.'),
  idea: 'A [[variable]] is a box with a name and a value.\n\n`int guests = 3;` makes the box. `guests = 5;` puts a new value in it, and the old one is gone.\n\nRead `=` as “gets”, not as “equals”. `int` means a whole number. You write it once, when you make the box.',
  change: { task: 'A coffee now costs **11**. Change one value only, and look at the total.', code: J`
int coffee = 9;
int cups = 4;
int total = coffee * cups;
IO.println(total);`, expected: '44', solution: J`
int coffee = 11;
int cups = 4;
int total = coffee * cups;
IO.println(total);`, must: [{ re: /coffee\s*=\s*11/, msg: 'Change the value of `coffee`. The rest follows by itself.' }], hint: 'The price is in the first line.' },
  write: { task: 'You walked 4200 steps and your goal is 10000. Make a variable `left`, **calculate** it from the other two, and print:\n```\nSteps left:\n5800\n```', starter: J`
int steps = 4200;
int goal = 10000;`, expected: 'Steps left:\n5800', solution: J`
int steps = 4200;
int goal = 10000;
int left = goal - steps;
IO.println("Steps left:");
IO.println(left);`, must: [{ re: /\bleft\s*=\s*goal\s*-\s*steps/, msg: 'Calculate `left` from `goal` and `steps`, so it stays right when they change.' }], hints: ['What is left is the goal minus the steps.', '`int left = goal - steps;`'], decoys: ['int left = steps - goal;'] },
  work: 'A value with a name is easier to change and to understand. `4200` says nothing. `steps` says everything.',
  uni: uni('assignment', 'atribuire', 'prog', 'The right side is worked out first, then the result is stored under the name on the left. That is why `x = x + 1` makes sense in code, although it is nonsense in mathematics.', 'After `int a = 1; int b = a; a = 7;` what is `b`?', 'It is 1. `b` got a copy of the value. Changing `a` later does not touch it.'),
}),

mission('types', 'Every value has a type', 5, 'type', {
  look: look(J`
IO.println(5 + 3);
IO.println("5" + 3);
IO.println(7 / 2);`, ['8\n8\n3.5', '8\n53\n3.5', '8\n53\n3', '8\n8\n3'], 2, 'Two surprises. `"5" + 3` glues text together. And `7 / 2` has two whole numbers, so the result is whole too: the `.5` is cut off.'),
  idea: 'Java wants to know what kind of value a box holds. That is its [[type]].\n\n- `int`: a whole number, `42`\n- `double`: a number with decimals, `4.5`\n- `String`: text, `"tea"`\n- `boolean`: `true` or `false`\n\nThe type decides what `+` and `/` do.',
  change: { task: 'Two friends share 7 lei, and one coin gets lost. Make the program print `3.5`. Change the **type** of `money`.', code: J`
int money = 7;
int friends = 2;
IO.println(money / friends);`, expected: '3.5', solution: J`
double money = 7;
int friends = 2;
IO.println(money / friends);`, must: [{ re: /double\s+money/, msg: 'Make `money` a `double`.' }], hint: 'Which type can hold decimals?' },
  write: { task: 'Describe one product with **four variables**: `name` is Tea, `price` is 4.5, `pieces` is 12 and `inStock` is true. Give each the type that fits, then print them on four lines.', starter: J`
String name = "Tea";`, expected: 'Tea\n4.5\n12\ntrue', solution: J`
String name = "Tea";
double price = 4.5;
int pieces = 12;
boolean inStock = true;
IO.println(name);
IO.println(price);
IO.println(pieces);
IO.println(inStock);`, must: [{ re: /double\s+price/, msg: '`price` has decimals, so it needs `double`.' }, { re: /int\s+pieces/, msg: '`pieces` is a whole number: `int`.' }, { re: /boolean\s+inStock/, msg: '`inStock` is true or false: `boolean`.' }], hints: ['`true` has no quotes. With quotes it would be a word.', '`double price = 4.5;` and `boolean inStock = true;`'], decoys: ['int price = 4.5;', 'boolean inStock = "true";'] },
  work: 'Many bugs are type bugs: a price that arrives as text, or a division that loses its decimals. Now you know where to look.',
  uni: uni('static typing', 'tipare statică', 'prog', 'Java checks the types before the program runs, so it is a statically typed language. Python and JavaScript check while it runs. You find the mistake earlier in Java, and you write a little more.', 'What is the value of `1 / 2 * 4.0` in Java?', '0.0. Java goes from left to right: `1 / 2` is 0, because both are whole numbers. Then `0 * 4.0` is 0.0.'),
}),

mission('expressions', 'Text meets numbers', 5, 'expr', {
  look: look(J`
int a = 2;
IO.println("Sum: " + a + a);
IO.println("Sum: " + (a + a));`, ['Sum: 4\nSum: 4', 'Sum: 22\nSum: 22', 'Sum: 22\nSum: 4'], 2, 'Java works from left to right. `"Sum: " + a` is already text, so the next `+` glues too. Brackets go first, so the second line adds.'),
  idea: '`+` between two numbers adds. As soon as one side is text, it **glues**.\n\nJava reads from left to right. `*`, `/` and `%` go before `+` and `-`. Brackets always go first.\n\n`%` gives the [[remainder]]: `17 % 5` is 2, because 17 is 3 × 5 and 2 are left.',
  change: { task: 'A film takes 135 minutes. The hours are right, the minutes are not. They should be what is **left over** after the full hours: `2 h 15 min`.', code: J`
int length = 135;
int hours = length / 60;
int minutes = length;
IO.println(hours + " h " + minutes + " min");`, expected: '2 h 15 min', solution: J`
int length = 135;
int hours = length / 60;
int minutes = length % 60;
IO.println(hours + " h " + minutes + " min");`, hint: 'The left-over part is what `%` gives you.' },
  write: { task: 'Print one line from the two variables. It must also be right when somebody changes them:\n```\n3 x 12 = 36 lei\n```', starter: J`
int pieces = 3;
int price = 12;`, expected: '3 x 12 = 36 lei', solution: J`
int pieces = 3;
int price = 12;
IO.println(pieces + " x " + price + " = " + pieces * price + " lei");`, must: [{ re: /pieces\s*\*\s*price|price\s*\*\s*pieces/, msg: 'Calculate the result: `pieces * price`.' }], hints: ['Glue the parts with `+`. The spaces belong inside the quotes: `" x "`.', '`pieces + " x " + price + " = " + ...`'], decoys: ['IO.println("pieces x price = 36 lei");'] },
  work: 'A report that says “Total: 22” instead of 4 is a real bug, and you will recognise it at once.',
  uni: uni('operator precedence', 'precedența operatorilor', 'prog', 'Every operator has a rank. When two have the same rank, Java goes from left to right. Good programmers do not learn the whole table: they use brackets when a reader could hesitate.', 'What does `1 + 2 + "3" + 4 + 5` give?', '`"3345"`. First 1 + 2 = 3 with numbers. Then text appears, and from there everything is glued.'),
}),

mission('input', 'Ask the person', 6, 'input', {
  look: look(J`
String name = IO.readln("Name? ");
String age = IO.readln("Age? ");
IO.println(name + " will be " + age + 1);`, ['Name? Ana\nAge? 30\nAna will be 31', 'Name? Ana\nAge? 30\nAna will be 301', 'Name? Ana\nAge? 30\nname will be age1'], 1, 'What a person types is always text, even when it looks like a number. So `"30" + 1` glues to `301`.', { q: 'You type `Ana`, then `30`. What is on the screen?', input: ['Ana', '30'] }),
  idea: '`IO.readln("Age? ")` prints the question, waits, and gives you what was typed. It is **always text**.\n\n`Integer.parseInt(text)` turns that text into an `int`. After that you can calculate with it.\n\nWhen you run the program, type your answer in the terminal.',
  change: { task: 'Make the program calculate. For 30 it must print `Next year: 31`.', code: J`
String typed = IO.readln("Age? ");
IO.println("Next year: " + typed + 1);`, cases: [{ input: ['30'], expected: 'Age? 30\nNext year: 31' }, { input: ['17'], expected: 'Age? 17\nNext year: 18' }], solution: J`
String typed = IO.readln("Age? ");
int age = Integer.parseInt(typed);
IO.println("Next year: " + (age + 1));`, hint: 'Two things: make an `int` with `Integer.parseInt(typed)`, and put brackets around the sum.' },
  write: { task: 'Two people share a bill. Ask `Bill? `, turn the answer into a whole number and print the half. For 25 it is `Each: 12.5`.', starter: J`
String typed = IO.readln("Bill? ");`, cases: [{ input: ['25'], expected: 'Bill? 25\nEach: 12.5' }, { input: ['8'], expected: 'Bill? 8\nEach: 4.0' }], solution: J`
String typed = IO.readln("Bill? ");
int bill = Integer.parseInt(typed);
IO.println("Each: " + bill / 2.0);`, hints: ['First text to number, then the division.', 'Whole number divided by whole number loses the decimals. Divide by `2.0`.'], decoys: ['IO.println("Each: " + bill / 2);', 'int bill = typed;'] },
  work: 'Every form, every file and every web address gives you text. “It is a number, but it came as text” is a daily situation.',
  uni: uni('parsing', 'parsare', 'prog', 'Parsing means reading text and turning it into data with a meaning. A compiler does it with your whole program. `parseInt` does it with one number.', 'What happens with `Integer.parseInt("12a")`?', 'The program stops with a `NumberFormatException`, because the text is not a number. Good programs expect that and ask again.'),
}),

mission('errors', 'Checkpoint: the till', 7, 'error', {
  look: look(J`
int coffee = 9;
int cake = 14
IO.println(coffee + cake);`, ['It prints 23', 'It does not start: line 3 has a problem', 'It prints 9, then it stops'], 1, 'A `;` is missing at the end of line 3. Java reads the whole program before it runs anything, so not even the good lines run.', { q: 'What happens when you run this?', fixed: true, breaks: 3 }),
  idea: 'A red message is not a punishment. It is an address: **file, line, reason**.\n\n`Main.java:3: error: ‘;’ expected`\n\nRead only the **first** error and go to that line. If it looks fine, look at the end of the line before. Fix it and run again. Often the other errors disappear with it.',
  change: { task: 'This program does not start. Run it, read the first message, fix it. There are **two** mistakes.', code: J`
String shop = "Bean & Byte;
int open = 8;
IO.println(shop + " opens at " + opens);`, expected: 'Bean & Byte opens at 8', solution: J`
String shop = "Bean & Byte";
int open = 8;
IO.println(shop + " opens at " + open);`, hint: 'First a quote is missing. Then look at the name of the second variable, letter by letter.' },
  write: { task: 'A small till. Ask `Price? ` and `Cups? `. The customer pays with 50. Print the total and the change. For 9 and 3:\n```\nTotal: 27\nChange: 23\n```', starter: J`
int paid = 50;`, cases: [{ input: ['9', '3'], expected: 'Price? 9\nCups? 3\nTotal: 27\nChange: 23' }, { input: ['12', '4'], expected: 'Price? 12\nCups? 4\nTotal: 48\nChange: 2' }], solution: J`
int paid = 50;
int price = Integer.parseInt(IO.readln("Price? "));
int cups = Integer.parseInt(IO.readln("Cups? "));
int total = price * cups;
IO.println("Total: " + total);
IO.println("Change: " + (paid - total));`, hints: ['Read two numbers, calculate the total, then the change.', 'You can put one call inside the other: `Integer.parseInt(IO.readln("Price? "))`.', 'Text plus a subtraction needs brackets: `"Change: " + (paid - total)`.'], decoys: ['IO.println("Change: " + paid - total);', 'int total = price + cups;'] },
  work: 'People who read the message fix it in one minute. People who are afraid of it need an hour. That is most of the difference.',
  uni: uni('syntax and semantic errors', 'erori de sintaxă și de semantică', 'prog', 'A syntax error breaks the grammar: a missing `;`. A semantic error is good grammar without a meaning: a name that does not exist. A logic error is the worst one: the program runs and is wrong.', 'Which of the three can a compiler not find for you?', 'The logic error. The compiler does not know what you wanted. That is why tests exist.'),
}),
].map((m) => ({ ...m, play: play[m.id], min: m.min + 2 }));
