import { look, mission, uni } from './kit.js';

const J = String.raw;
export default [
mission('method', 'Give it a name', 5, 'method', {
  look: look(J`
void main() {
    IO.println("Start");
    line();
    IO.println("End");
}

void line() {
    IO.println("-----");
}`, ['Start\n-----\nEnd', 'Start\nEnd\n-----', 'Start\nEnd'], 0, 'Java starts at `main`. At `line();` it jumps into that method, runs it, and comes back to exactly the same place.'),
  idea: 'A [[method]] is a block of code with a name.\n\n- **Write** it once: `void line() { ... }`\n- **Call** it as often as you like: `line();`\n\nA method that nobody calls never runs. `void` means: it does something, but gives nothing back.\n\n`main` is a method too. Java calls it for you.',
  change: { task: 'Put a line **under** the total as well. Do not copy the dashes: call the method again.', code: J`
void main() {
    line();
    IO.println("Total: 23");
}

void line() {
    IO.println("---------");
}`, expected: '---------\nTotal: 23\n---------', solution: J`
void main() {
    line();
    IO.println("Total: 23");
    line();
}

void line() {
    IO.println("---------");
}`, must: [{ re: /line\(\);[\s\S]*line\(\);/, msg: 'The output is right. Now use a second call: `line();`' }], hint: 'A call is the name, brackets and a semicolon.' },
  write: { task: 'Write a method `greet` that prints these two lines, and call it **twice** from `main`:\n```\nHello!\nWelcome to Bean & Byte\n```', starter: J`
void main() {

}`, expected: 'Hello!\nWelcome to Bean & Byte\nHello!\nWelcome to Bean & Byte', solution: J`
void main() {
    greet();
    greet();
}

void greet() {
    IO.println("Hello!");
    IO.println("Welcome to Bean & Byte");
}`, must: [{ re: /void\s+greet\s*\(\s*\)/, msg: 'Make a method: `void greet() { ... }`, outside `main`.' }], hints: ['`greet` stands next to `main`, not inside it.', 'In `main` there are only two lines: `greet();` and `greet();`'], decoys: ['void greet;'] },
  work: 'The same five lines in four places means that a change must be made four times. One place gets forgotten. That is how many bugs are born.',
  uni: uni('subprogram', 'subprogram', 'prog', 'Functions, procedures and methods are the same idea: a named piece of a program. In Java they always belong to a class, so they are called methods.', 'What does the computer remember when it calls a method?', 'Where to go on afterwards: the return address. It is stored on the call stack, which you will see in module 7.'),
}),

mission('parameter', 'Values go in', 5, 'parameter', {
  look: look(J`
void main() {
    order("Tea", 2);
    order("Cake", 1);
}

void order(String item, int pieces) {
    IO.println(pieces + " x " + item);
}`, ['Tea x 2\nCake x 1', '2 x Tea\n1 x Cake', '2 x item\n1 x item'], 1, 'The values go in **by position**: the first into `item`, the second into `pieces`. Every call has its own values.'),
  idea: 'A [[parameter]] is a variable that gets its value from the call.\n\n```\norder("Tea", 2);\nvoid order(String item, int pieces)\n```\nThe order counts, not the name. The types must fit.\n\nOne method, many uses: that is the point.',
  change: { task: 'The price is always 9. Give the method a **second parameter** `int price`, so that both calls work.', code: J`
void main() {
    show("Coffee", 9);
    show("Cake", 14);
}

void show(String item) {
    IO.println(item + ": 9 lei");
}`, expected: 'Coffee: 9 lei\nCake: 14 lei', solution: J`
void main() {
    show("Coffee", 9);
    show("Cake", 14);
}

void show(String item, int price) {
    IO.println(item + ": " + price + " lei");
}`, hint: 'Parameters are separated by a comma: `(String item, int price)`.' },
  write: { task: 'Write `stars(String name, int points)`. It prints the name and as many stars as there are points. `main` is ready:\n```\nCoffee ****\nCake **\n```', starter: J`
void main() {
    stars("Coffee", 4);
    stars("Cake", 2);
}`, expected: 'Coffee ****\nCake **', solution: J`
void main() {
    stars("Coffee", 4);
    stars("Cake", 2);
}

void stars(String name, int points) {
    IO.print(name + " ");
    for (int i = 0; i < points; i++) {
        IO.print("*");
    }
    IO.println();
}`, must: [{ re: /void\s+stars\s*\(\s*String\s+\w+\s*,\s*int\s+\w+\s*\)/, msg: 'The method needs two parameters: `void stars(String name, int points)`.' }], hints: ['`IO.print` stays on the line. Print the name, then a loop for the stars.', 'End with `IO.println();` so that the next name starts on a new line.'], decoys: ['for (int i = 0; i <= points; i++) {'] },
  work: '`order("Tea", 2)` is easy to read. `send(true, false, 3)` is not. When you name parameters well, the next person says thank you.',
  uni: uni('formal and actual parameters', 'parametri formali și parametri efectivi', 'prog', 'The formal parameters stand in the definition: `item`, `pieces`. The actual ones stand in the call: `"Tea"`, `2`. In Java the value is copied from one to the other. This is called pass by value.', 'A method does `n = 0;` with its parameter. Does the variable of the caller change?', 'No. The method has its own copy.'),
}),

mission('return', 'A value comes back', 6, 'return', {
  look: look(J`
void main() {
    int a = twice(4);
    twice(100);
    IO.println(a + twice(1));
}

int twice(int n) {
    return n * 2;
}`, ['8\n200\n10', '10', '82'], 1, '`twice` prints nothing. It **gives back** a number. The 200 comes back too, but nobody keeps it.'),
  idea: '`return` ends the method and hands a value to the place of the call.\n\nThe type before the name says what comes back: `int twice(int n)`.\n\n**Return is not print.** A printed value is on the screen and gone. A returned value can be stored, compared, tested, or used in the next sum.',
  change: { task: '`main` wants to calculate with the price, but the method only prints it. Make it **return** the price.', code: J`
void main() {
    int total = price(3) + price(1);
    IO.println("Total: " + total);
}

void price(int cups) {
    IO.println(cups * 9);
}`, expected: 'Total: 36', solution: J`
void main() {
    int total = price(3) + price(1);
    IO.println("Total: " + total);
}

int price(int cups) {
    return cups * 9;
}`, hint: 'Two changes: `void` becomes `int`, and `IO.println(...)` becomes `return ...;`' },
  write: { task: 'Write `int larger(int a, int b)`. It returns the larger number, and prints nothing. Try it from `main` with any numbers. The checks call your method with their own.', starter: J`
void main() {
    IO.println(larger(3, 8));
}`, checks: 'Lab.check("larger(3, 8)", 8, () -> larger(3, 8)); Lab.check("larger(9, 2)", 9, () -> larger(9, 2)); Lab.check("larger(5, 5)", 5, () -> larger(5, 5)); Lab.check("larger(-4, -1)", -1, () -> larger(-4, -1));', solution: J`
void main() {
    IO.println(larger(3, 8));
}

int larger(int a, int b) {
    if (a > b) {
        return a;
    }
    return b;
}`, mustNot: [{ re: /Math\s*\.\s*max/, msg: 'Java has this ready as `Math.max`. This time write it yourself.' }], hints: ['Compare with `if`. In one road `return a;`, in the other `return b;`', 'After a `return` the method is over, so you do not even need `else`.'], decoys: ['IO.println(a);', 'if (a < b) {'] },
  work: 'A method that returns something can be tested without looking at a screen. That is why test automation loves return values.',
  uni: uni('function', 'funcție', 'prog', 'In mathematics f(4) is always the same. A method that depends only on its parameters and changes nothing outside is called a pure function. It is the easiest kind to test.', 'Is `int now()`, which returns the current second, a pure function?', 'No. The same call gives different results.'),
}),

mission('scope', 'Who can see it', 5, 'scope', {
  look: look(J`
void main() {
    int cups = 1;
    add(cups);
    IO.println(cups);
}

void add(int cups) {
    cups = cups + 1;
}`, ['2', '1', '1\n2'], 1, 'There are two boxes with the same name. `add` got a **copy**, changed it, and the copy was gone at the end of the method.'),
  idea: 'A variable lives in the braces where it was made. Outside them nobody can see it. This is its [[scope]].\n\nTwo methods can both have a `cups`, and they know nothing about each other.\n\nIf a method should change something for the caller: `return` the new value, and store it.',
  change: { task: 'Make `add` give the new value back, and store it in `main`, so that the program prints 2.', code: J`
void main() {
    int cups = 1;
    add(cups);
    IO.println(cups);
}

void add(int cups) {
    cups = cups + 1;
}`, expected: '2', solution: J`
void main() {
    int cups = 1;
    cups = add(cups);
    IO.println(cups);
}

int add(int cups) {
    return cups + 1;
}`, must: [{ re: /cups\s*=\s*add\s*\(/, msg: 'Store what comes back: `cups = add(cups);`' }], hint: 'The method becomes `int add(...)`. In `main`: `cups = add(cups);`' },
  write: { task: 'This program does not compile: `result` is not visible in the last line. Repair it, so that it prints `Cheap` for 10 and `Expensive` for 80. Keep **one** print.', starter: J`
int price = Integer.parseInt(IO.readln("Price? "));
if (price < 50) {
    String result = "Cheap";
} else {
    String result = "Expensive";
}
IO.println(result);`, cases: [{ input: ['10'], expected: 'Price? 10\nCheap' }, { input: ['80'], expected: 'Price? 80\nExpensive' }], solution: J`
int price = Integer.parseInt(IO.readln("Price? "));
String result;
if (price < 50) {
    result = "Cheap";
} else {
    result = "Expensive";
}
IO.println(result);`, mustNot: [{ re: /println[\s\S]*println/, msg: 'It works. Now keep one `println`, at the end.' }], hints: ['`result` is born inside the braces, and it ends there.', 'Make the box before the `if`: `String result;`. Inside, only give it a value.'], decoys: ['String result = "Cheap", "Expensive";'] },
  work: '“But I changed it!” is a sentence you will hear and say. The first question is always: which box did you change?',
  uni: uni('scope and lifetime', 'domeniu de vizibilitate și durată de viață', 'prog', 'Scope is where in the text a name is valid. Lifetime is how long the value exists while the program runs. For local variables the two end together.', 'Can two loops one after the other both use `int i`?', 'Yes. Each `i` lives only in its own loop.'),
}),

mission('test', 'Code that checks code', 6, 'test', {
  look: look(J`
void main() {
    check("adult", ticket(30), 20);
    check("child", ticket(6), 0);
    check("edge", ticket(7), 10);
}

int ticket(int age) {
    if (age <= 7) return 0;
    if (age < 18) return 10;
    return 20;
}

void check(String name, int got, int want) {
    if (got == want) IO.println("OK   " + name);
    else IO.println("FAIL " + name + ": " + got + ", not " + want);
}`, ['OK   adult\nOK   child\nOK   edge', 'OK   adult\nOK   child\nFAIL edge: 0, not 10', 'FAIL adult: 20, not 20\nOK   child\nOK   edge'], 1, 'The rule says “from 7 it is half”. `<= 7` lets 7 travel free. The test on the edge finds it, the other two do not.'),
  idea: 'A [[test]] calls your code with a known value and compares the answer with what you **expect**.\n\nThree parts: prepare, call, compare.\n\nWrite the expected value from the **rule**, not from what the code prints today. Else you only test that the bug is still there.',
  change: { task: 'One test fails, and the test is right. Fix the bug in `ticket`, not the test.', code: J`
void main() {
    check("child", ticket(6), 0);
    check("edge", ticket(7), 10);
}

int ticket(int age) {
    if (age <= 7) return 0;
    if (age < 18) return 10;
    return 20;
}

void check(String name, int got, int want) {
    if (got == want) IO.println("OK   " + name);
    else IO.println("FAIL " + name + ": " + got + ", not " + want);
}`, expected: 'OK   child\nOK   edge', checks: 'Lab.check("ticket(7)", 10, () -> ticket(7)); Lab.check("ticket(6)", 0, () -> ticket(6));', solution: J`
void main() {
    check("child", ticket(6), 0);
    check("edge", ticket(7), 10);
}

int ticket(int age) {
    if (age < 7) return 0;
    if (age < 18) return 10;
    return 20;
}

void check(String name, int got, int want) {
    if (got == want) IO.println("OK   " + name);
    else IO.println("FAIL " + name + ": " + got + ", not " + want);
}`, hint: '7 is no longer free.' },
  write: { task: 'First the tests, then the code. `main` has three tests for `delivery`. The rule: **15** lei, but free **from 100**. Write `int delivery(int order)` until all are OK.', starter: J`
void main() {
    check("small", delivery(40), 15);
    check("just below", delivery(99), 15);
    check("edge", delivery(100), 0);
}

void check(String name, int got, int want) {
    if (got == want) IO.println("OK   " + name);
    else IO.println("FAIL " + name + ": " + got + ", not " + want);
}`, expected: 'OK   small\nOK   just below\nOK   edge', checks: 'Lab.check("delivery(0)", 15, () -> delivery(0)); Lab.check("delivery(250)", 0, () -> delivery(250));', solution: J`
void main() {
    check("small", delivery(40), 15);
    check("just below", delivery(99), 15);
    check("edge", delivery(100), 0);
}

int delivery(int order) {
    if (order >= 100) {
        return 0;
    }
    return 15;
}

void check(String name, int got, int want) {
    if (got == want) IO.println("OK   " + name);
    else IO.println("FAIL " + name + ": " + got + ", not " + want);
}`, hints: ['The method gets the order and returns the price of the delivery.', '“From 100” includes 100: `order >= 100`.'], decoys: ['if (order > 100) {'] },
  work: 'You have just written a tiny JUnit. In the Java track of this course you use the real one, and nothing in it will be a surprise.',
  uni: uni('unit test', 'test unitar', 'prog', 'A unit test checks one small piece alone. Writing the test before the code is called test-driven development: red, green, then tidy up.', 'All tests pass. Is the program correct?', 'Not proven. Tests show that bugs are there, never that there are none (Dijkstra).'),
}),

mission('split', 'Checkpoint: the password rules', 8, 'split', {
  look: look(J`
void main() {
    IO.println(strong("tea"));
    IO.println(strong("greentea42"));
}

boolean strong(String p) {
    return longEnough(p) && hasDigit(p);
}

boolean longEnough(String p) {
    return p.length() >= 8;
}

boolean hasDigit(String p) {
    for (int i = 0; i < p.length(); i++) {
        if (Character.isDigit(p.charAt(i))) return true;
    }
    return false;
}`, ['false\ntrue', 'true\ntrue', 'false\nfalse'], 0, '`strong` reads like a sentence: long enough **and** has a digit. Each small question lives in its own method.'),
  idea: 'Big problems are small problems in a row. Give each small question its own method, with a name that says what it answers.\n\nThen the main method reads like the rule itself.\n\nA sign that you should split: you want to write a comment above a block. Make that comment the **name** of a method.',
  change: { task: 'New rule: a strong password has **no spaces**. Write `boolean noSpace(String p)` and use it in `strong`. `p.contains(" ")` tells you if there is one.', code: J`
void main() {
    IO.println(strong("green tea 42"));
    IO.println(strong("greentea42"));
}

boolean strong(String p) {
    return p.length() >= 8;
}`, expected: 'false\ntrue', checks: 'Lab.check("noSpace(\\"a b\\")", false, () -> noSpace("a b")); Lab.check("noSpace(\\"ab\\")", true, () -> noSpace("ab")); Lab.check("strong(\\"tea\\")", false, () -> strong("tea"));', solution: J`
void main() {
    IO.println(strong("green tea 42"));
    IO.println(strong("greentea42"));
}

boolean strong(String p) {
    return p.length() >= 8 && noSpace(p);
}

boolean noSpace(String p) {
    return !p.contains(" ");
}`, hint: '`return !p.contains(" ");` and then `&& noSpace(p)`.' },
  write: { task: 'Write three methods for a user name:\n- `boolean goodLength(String n)`: 3 to 12 letters\n- `boolean onlyLetters(String n)`: every character is a letter (`Character.isLetter(c)`)\n- `boolean valid(String n)`: both are true', starter: J`
void main() {
    IO.println(valid("Ana"));
    IO.println(valid("R2D2"));
}`, checks: 'Lab.check("goodLength(\\"ab\\")", false, () -> goodLength("ab")); Lab.check("goodLength(\\"abc\\")", true, () -> goodLength("abc")); Lab.check("goodLength, 12 letters", true, () -> goodLength("abcdefghijkl")); Lab.check("goodLength, 13 letters", false, () -> goodLength("abcdefghijklm")); Lab.check("onlyLetters(\\"Ana\\")", true, () -> onlyLetters("Ana")); Lab.check("onlyLetters(\\"An1\\")", false, () -> onlyLetters("An1")); Lab.check("onlyLetters(\\"1na\\")", false, () -> onlyLetters("1na")); Lab.check("valid(\\"Ana\\")", true, () -> valid("Ana")); Lab.check("valid(\\"R2D2\\")", false, () -> valid("R2D2")); Lab.check("valid(\\"An\\")", false, () -> valid("An"));', solution: J`
void main() {
    IO.println(valid("Ana"));
    IO.println(valid("R2D2"));
}

boolean valid(String n) {
    return goodLength(n) && onlyLetters(n);
}

boolean goodLength(String n) {
    return n.length() >= 3 && n.length() <= 12;
}

boolean onlyLetters(String n) {
    for (int i = 0; i < n.length(); i++) {
        if (!Character.isLetter(n.charAt(i))) {
            return false;
        }
    }
    return true;
}`, hints: ['Start with `goodLength`. It is one line with `&&`.', 'In `onlyLetters` go through all places. One wrong character is enough for `return false;`', '`return true;` stands **after** the loop. Only then have you seen them all.'], decoys: ['return n.length() > 3 && n.length() < 12;', 'if (Character.isLetter(n.charAt(i))) {'] },
  work: 'A 200 line method with no parts cannot be tested in pieces. When a developer says “this is hard to test”, the answer is usually to split it.',
  uni: uni('top-down design', 'proiectare descendentă', 'prog', 'Start with the whole question, divide it into smaller ones, and go on until each is easy. Bottom-up works the other way round: first the small tools, then the whole.', 'What is a sign that a method does too much?', 'You need the word “and” to describe it.'),
}),
];
