import { look, mission, uni } from './kit.js';

const J = String.raw;
export default [
mission('reference', 'Two names, one thing', 6, 'reference', {
  look: look(J`
List<String> mine = new ArrayList<>(List.of("tea"));
List<String> yours = mine;
yours.add("cake");
IO.println(mine);`, ['[tea]', '[tea, cake]', '[cake]'], 1, 'There is only **one** list with two names. `yours = mine` copied the address, not the list.'),
  idea: 'An `int` box holds the number. A box for an object holds a [[reference]]: an arrow to the thing.\n\n`b = a` copies the arrow. Now both point to the same thing, and a change through one name is seen through the other.\n\nTo get a second thing, make one: `new ArrayList<>(a)`.',
  change: { task: '`yours` should be a real copy, so that `mine` stays `[tea]`.', code: J`
List<String> mine = new ArrayList<>(List.of("tea"));
List<String> yours = mine;
yours.add("cake");
IO.println(mine);
IO.println(yours);`, expected: '[tea]\n[tea, cake]', solution: J`
List<String> mine = new ArrayList<>(List.of("tea"));
List<String> yours = new ArrayList<>(mine);
yours.add("cake");
IO.println(mine);
IO.println(yours);`, hint: '`new ArrayList<>(mine)` makes a new list with the same things in it.' },
  write: { task: 'Write `List<Integer> sorted(List<Integer> numbers)`. It returns the numbers from small to large, and the list of the caller **must not change**. `Collections.sort(list)` sorts a list in place.', starter: J`
void main() {
    List<Integer> a = new ArrayList<>(List.of(3, 1, 2));
    IO.println(sorted(a));
    IO.println(a);
}`, expected: '[1, 2, 3]\n[3, 1, 2]', checks: 'Lab.check("the caller keeps the order", List.of(9, 1), () -> { List<Integer> x = new ArrayList<>(List.of(9, 1)); sorted(x); return x; }); Lab.check("empty", List.of(), () -> sorted(List.of()));', solution: J`
void main() {
    List<Integer> a = new ArrayList<>(List.of(3, 1, 2));
    IO.println(sorted(a));
    IO.println(a);
}

List<Integer> sorted(List<Integer> numbers) {
    List<Integer> copy = new ArrayList<>(numbers);
    Collections.sort(copy);
    return copy;
}`, hints: ['First a copy, then sort the copy, then return it.', '`List<Integer> copy = new ArrayList<>(numbers);`'], decoys: ['List<Integer> copy = numbers;', 'return Collections.sort(copy);'] },
  work: 'Test 1 passes alone and fails together with test 2: very often they share one object, and one of them changes it. Now you know what to look for.',
  uni: uni('stack and heap', 'stivă și heap', 'arch', 'Local variables live on the stack and disappear with their method. Objects live on the heap, as long as at least one reference points to them. Then the garbage collector takes them away.', 'After `a = new Cup(); b = a; a = null;` can the cup be collected?', 'No. `b` still points to it.'),
}),

mission('catch', 'When things go wrong', 6, 'catch', {
  look: look(J`
try {
    IO.println("A");
    int n = Integer.parseInt("ten");
    IO.println("B");
} catch (NumberFormatException e) {
    IO.println("C");
}
IO.println("D");`, ['A\nB\nC\nD', 'A\nC\nD', 'A\nC'], 1, '`"ten"` is not a number, so Java leaves the `try` at that line: B is skipped. After the `catch` the program goes on normally.'),
  idea: 'Some errors are part of life: people type “ten”. `try` a risky step, and `catch` the error you **expect**.\n\nThe rest of the `try` is skipped. `e.getMessage()` tells you more.\n\nTwo rules: catch the exact type, not everything. And never leave the `catch` empty, because an error that nobody sees is the worst kind.',
  change: { task: 'The program crashes when you type `many`. Catch the `NumberFormatException` and print `Not a number`.', code: J`
String typed = IO.readln("Cups? ");
int cups = Integer.parseInt(typed);
IO.println("Total: " + cups * 9);`, cases: [{ input: ['many'], expected: 'Cups? many\nNot a number' }, { input: ['2'], expected: 'Cups? 2\nTotal: 18' }], solution: J`
String typed = IO.readln("Cups? ");
try {
    int cups = Integer.parseInt(typed);
    IO.println("Total: " + cups * 9);
} catch (NumberFormatException e) {
    IO.println("Not a number");
}`, hint: 'Put the last two lines into `try { ... }`, then `catch (NumberFormatException e) { ... }`.' },
  write: { task: 'Write `int toNumber(String text, int other)`. It returns the number in the text. When the text is not a number, or is `null`, it returns `other`. Spaces around the number are fine.', starter: J`
void main() {
    IO.println(toNumber(" 42 ", 0));
    IO.println(toNumber("many", 1));
}`, expected: '42\n1', checks: 'Lab.check("null", 7, () -> toNumber(null, 7)); Lab.check("empty text", 7, () -> toNumber("", 7)); Lab.check("a negative number", -3, () -> toNumber("-3", 0));', solution: J`
void main() {
    IO.println(toNumber(" 42 ", 0));
    IO.println(toNumber("many", 1));
}

int toNumber(String text, int other) {
    if (text == null) {
        return other;
    }
    try {
        return Integer.parseInt(text.trim());
    } catch (NumberFormatException e) {
        return other;
    }
}`, hints: ['`null` means: there is no text at all. Even `text.trim()` would crash, so ask first: `if (text == null)`.', 'You can `return` from inside `try` and from inside `catch`.'], decoys: ['if (text.equals(null)) {', '} catch (NumberFormatException e) { }'] },
  work: '`NullPointerException` means: you used the dot on nothing. Read the line, find the dot, ask which name before it can be `null`.',
  uni: uni('exception handling', 'tratarea excepțiilor', 'oop', 'Java has checked exceptions, which the compiler forces you to handle, and unchecked ones such as `NullPointerException`, which usually mean a bug in the code.', 'When does a `finally` block run?', 'Always: after success, after a caught error, and also when the error goes on.'),
}),

mission('recursion', 'A method that calls itself', 7, 'recursion', {
  look: look(J`
void main() {
    down(3);
}

void down(int n) {
    if (n == 0) return;
    IO.println("in " + n);
    down(n - 1);
    IO.println("out " + n);
}`, ['in 3\nin 2\nin 1\nout 1\nout 2\nout 3', 'in 3\nout 3\nin 2\nout 2\nin 1\nout 1', 'in 3\nin 2\nin 1\nout 3\nout 2\nout 1'], 0, 'Each call waits until the one inside is finished. The last to start is the first to end, like a stack of plates.'),
  idea: 'A method may call itself. That is [[recursion]]. It needs two parts:\n\n1. **Stop**: a case so small that you know the answer.\n2. **Step**: solve it with a smaller version of the same question.\n\nEvery waiting call needs a place on the **call stack**. Without a stop the stack is full: `StackOverflowError`.\n\nOpen **Step by step** to see the calls pile up.',
  change: { task: 'The method adds 1 + 2 + … + n, but it never stops. Add the **stop**: the sum up to 0 is 0.', code: J`
void main() {
    IO.println(sum(4));
}

int sum(int n) {
    return n + sum(n - 1);
}`, expected: '10', checks: 'Lab.check("sum(0)", 0, () -> sum(0)); Lab.check("sum(1)", 1, () -> sum(1));', solution: J`
void main() {
    IO.println(sum(4));
}

int sum(int n) {
    if (n == 0) {
        return 0;
    }
    return n + sum(n - 1);
}`, must: [{ re: /sum\s*\(\s*n\s*-\s*1\s*\)/, msg: 'Keep the call `sum(n - 1)`.' }], hint: 'First line of the method: when `n` is 0, return 0.' },
  write: { task: 'Write `String reverse(String s)` **without a loop**. The idea: the reverse of `tea` is the reverse of `ea`, and then `t`. `s.substring(1)` is everything after the first letter.', starter: J`
void main() {
    IO.println(reverse("tea"));
}`, expected: 'aet', checks: 'Lab.check("empty text", "", () -> reverse("")); Lab.check("one letter", "a", () -> reverse("a")); Lab.check("stressed", "desserts", () -> reverse("stressed"));', solution: J`
void main() {
    IO.println(reverse("tea"));
}

String reverse(String s) {
    if (s.isEmpty()) {
        return "";
    }
    return reverse(s.substring(1)) + s.charAt(0);
}`, mustNot: [{ re: /\bfor\s*\(|\bwhile\s*\(|StringBuilder/, msg: 'It works. This time do it without a loop.' }], hints: ['The stop: the reverse of an empty text is an empty text.', 'The step: `reverse(rest) + firstLetter`.'], decoys: ['return s.charAt(0) + reverse(s.substring(1));', 'return reverse(s) + s.charAt(0);'] },
  work: 'Folders in folders, comments with answers, JSON in JSON: such data is recursive, and short recursive code walks through it. And a stack trace is simply the pile of waiting calls, printed.',
  uni: uni('recursion and the call stack', 'recursivitate și stiva de apeluri', 'prog', 'Each call gets a stack frame with its own parameters and the place to return to. Proving that recursion is correct works like mathematical induction: the base case and the step.', 'Can every recursion be written as a loop?', 'Yes, if you manage your own stack. The question is only which version is easier to read.'),
}),

mission('binary', 'Zeros and ones', 6, 'binary', {
  look: look(J`
int big = 2147483647;
IO.println(big + 1);
IO.println(Integer.toBinaryString(5));`, ['2147483648\n101', '-2147483648\n101', '2147483647\n5'], 1, 'An `int` has 32 bits, and this is the largest one. One more, and it falls over to the smallest, like an old car counter. Java says nothing.'),
  idea: 'Inside there are only bits: 0 or 1. Each place is worth twice the one to its right:\n\n`101` = 4 + 0 + 1 = 5\n\n32 bits make about 4.3 billion patterns, half of them for negative numbers. So an `int` ends at 2,147,483,647. After that: [[overflow]].\n\n`long` has 64 bits. Write big numbers with an `L`: `3000000000L`.',
  change: { task: 'Seconds in 100 years should be 3153600000, but the result is negative. Make the calculation `long`.', code: J`
int seconds = 60 * 60 * 24 * 365 * 100;
IO.println(seconds);`, expected: '3153600000', solution: J`
long seconds = 60L * 60 * 24 * 365 * 100;
IO.println(seconds);`, must: [{ re: /\*/, msg: 'Let Java calculate it.' }], hint: 'The box must be `long`, **and** the first number must be `60L`. Else Java multiplies ints and stores the broken result.' },
  write: { task: 'Write `int toNumber(String bits)`. It turns `"101"` into 5, with your own loop. Go from left to right: each new bit **doubles** what you have, then adds 0 or 1.', starter: J`
void main() {
    IO.println(toNumber("101"));
}`, expected: '5', checks: 'Lab.check("0", 0, () -> toNumber("0")); Lab.check("1111", 15, () -> toNumber("1111")); Lab.check("10000000", 128, () -> toNumber("10000000"));', solution: J`
void main() {
    IO.println(toNumber("101"));
}

int toNumber(String bits) {
    int n = 0;
    for (int i = 0; i < bits.length(); i++) {
        n = n * 2;
        if (bits.charAt(i) == '1') {
            n = n + 1;
        }
    }
    return n;
}`, mustNot: [{ re: /parseInt|valueOf/, msg: 'Java can do it with `parseInt(bits, 2)`. This time do it yourself.' }], hints: ['Start with 0. For `101`: 0 → 1 → 2 → 5.', 'One character is a `char` and uses single quotes: `bits.charAt(i) == \'1\'`.'], decoys: ['if (bits.charAt(i) == "1") {', 'n = n + 2;'] },
  work: 'In 2014 the view counter of a famous video passed 2,147,483,647, and the site had to move to 64 bits. Large numbers belong in your test data.',
  uni: uni("two's complement", 'complement față de doi', 'arch', 'Negative numbers are stored so that adding just works. The first bit is worth −2³¹ instead of +2³¹. That is why there is one more negative number than there are positive ones.', 'How many different values fit into 8 bits, and which range is a Java `byte`?', '256 values, from −128 to 127.'),
}),

mission('decimals', '0.1 + 0.2', 6, 'decimals', {
  look: look(J`
double sum = 0.1 + 0.2;
IO.println(sum);
IO.println(sum == 0.3);`, ['0.3\ntrue', '0.30000000000000004\nfalse', '0.3\nfalse'], 1, 'In binary 0.1 has no end, like 1/3 in decimal. The computer cuts it off, and the tiny mistakes become visible.'),
  idea: 'A `double` is fast and **almost** exact. That is fine for metres and percentages, and wrong for money.\n\nTwo rules:\n\n1. **Never compare doubles with `==`.** Ask if they are close: `Math.abs(a - b) < 0.001`.\n2. **Count money in the smallest unit**, as whole numbers: 1050 bani, not 10.50 lei. Banks also use `BigDecimal`.',
  change: { task: 'The check says `false`. Compare the right way: the difference must be smaller than 0.001.', code: J`
double sum = 0.1 + 0.2;
boolean same = sum == 0.3;
IO.println(same);`, expected: 'true', solution: J`
double sum = 0.1 + 0.2;
boolean same = Math.abs(sum - 0.3) < 0.001;
IO.println(same);`, must: [{ re: /Math\s*\.\s*abs/, msg: 'Use `Math.abs`, so that the order does not matter.' }], hint: '`Math.abs(sum - 0.3) < 0.001`' },
  write: { task: 'Write `String lei(int bani)`. It writes an amount in bani as lei with two decimals: 1050 is `10.50 lei`, 5 is `0.05 lei`. Use whole numbers only.', starter: J`
void main() {
    IO.println(lei(1050));
}`, expected: '10.50 lei', checks: 'Lab.check("lei(5)", "0.05 lei", () -> lei(5)); Lab.check("lei(100)", "1.00 lei", () -> lei(100)); Lab.check("lei(99999)", "999.99 lei", () -> lei(99999)); Lab.check("lei(0)", "0.00 lei", () -> lei(0));', solution: J`
void main() {
    IO.println(lei(1050));
}

String lei(int bani) {
    int whole = bani / 100;
    int rest = bani % 100;
    String zero = "";
    if (rest < 10) {
        zero = "0";
    }
    return whole + "." + zero + rest + " lei";
}`, mustNot: [{ re: /\bdouble\b/, msg: 'Do it without `double`. That is the point of this one.' }], hints: ['`bani / 100` is the whole part, `bani % 100` the rest.', 'When the rest is less than 10, one zero is missing in front of it.'], decoys: ['int rest = bani / 10;', 'return bani / 100.0 + " lei";'] },
  work: 'A total that is wrong by one ban in every hundredth order: somebody used `double` for money. It is a favourite of interviewers too.',
  uni: uni('floating point (IEEE 754)', 'virgulă mobilă', 'arch', 'A `double` has 1 bit for the sign, 11 for the exponent and 52 for the digits. That gives about 15 to 16 decimal digits. Only sums of powers of two, such as 0.5 or 0.75, are exact.', 'Is 0.25 + 0.5 exactly 0.75 in a `double`?', 'Yes. All three are sums of powers of two.'),
}),

mission('robust', 'Checkpoint: the messy file', 9, 'robust', {
  look: look(J`
void main() {
    int sum = 0;
    for (String line : List.of("tea;7", "cake", "soup;x")) {
        String[] parts = line.split(";");
        if (parts.length < 2) {
            IO.println("no price: " + line);
            continue;
        }
        try {
            sum += Integer.parseInt(parts[1]);
        } catch (NumberFormatException e) {
            IO.println("bad number: " + line);
        }
    }
    IO.println(sum);
}`, ['bad number: cake\nbad number: soup;x\n7', 'no price: cake\nbad number: soup;x\n7', 'no price: cake'], 1, '`continue` jumps to the next round. The `try` is **inside** the loop, so one bad line does not stop the others.'),
  idea: 'Data from outside is never clean. For each line there are three questions:\n\n1. Is the **shape** right? (two parts)\n2. Is the **type** right? (a number)\n3. Does the **value** make sense? (not negative)\n\nDecide for each “no”: skip it, repair it, or stop. And always report it. A tool that skips in silence is lying.',
  change: { task: 'One bad line stops everything. Move the `try` **into the loop**, so that the good lines count: the result is `skipped: x` and then `16`.', code: J`
void main() {
    int sum = 0;
    try {
        for (String s : List.of("7", "x", "9")) {
            sum += Integer.parseInt(s);
        }
    } catch (NumberFormatException e) {
        IO.println("skipped: x");
    }
    IO.println(sum);
}`, expected: 'skipped: x\n16', solution: J`
void main() {
    int sum = 0;
    for (String s : List.of("7", "x", "9")) {
        try {
            sum += Integer.parseInt(s);
        } catch (NumberFormatException e) {
            IO.println("skipped: " + s);
        }
    }
    IO.println(sum);
}`, hint: 'First the `for`, inside it the `try` with only the `parseInt`.' },
  write: { task: 'Write `String report(List<String> lines)`. A good line is `name;price`, with a price of 0 or more. Return the total of the good lines and the number of bad ones: `total 23, bad 2`.', starter: J`
void main() {
    IO.println(report(List.of("Tea;9", "Cake", "Soup;14", "Pie;-3")));
}`, expected: 'total 23, bad 2', checks: 'Lab.check("not a number", "total 0, bad 1", () -> report(List.of("Tea;x"))); Lab.check("three parts", "total 5, bad 1", () -> report(List.of("a;1;2", "b;5"))); Lab.check("a free item is fine", "total 0, bad 0", () -> report(List.of("Water;0"))); Lab.check("nothing", "total 0, bad 0", () -> report(List.of()));', solution: J`
void main() {
    IO.println(report(List.of("Tea;9", "Cake", "Soup;14", "Pie;-3")));
}

String report(List<String> lines) {
    int total = 0;
    int bad = 0;
    for (String line : lines) {
        int price = price(line);
        if (price < 0) {
            bad++;
        } else {
            total += price;
        }
    }
    return "total " + total + ", bad " + bad;
}

int price(String line) {
    String[] parts = line.split(";");
    if (parts.length != 2) {
        return -1;
    }
    try {
        return Integer.parseInt(parts[1]);
    } catch (NumberFormatException e) {
        return -1;
    }
}`, hints: ['A helper `int price(String line)` makes it easy: the price, or -1 when the line is bad.', 'In the helper: cut at `;`, check that there are exactly 2 parts, then `parseInt` in a `try`.', 'A negative price is bad as well, so -1 fits everything.'], decoys: ['if (parts.length < 2) {', 'if (price <= 0) {'] },
  work: 'Every import, every CSV upload, every form: shape, type, value. If you test only with clean data, your users will find the rest.',
  uni: uni('input validation', 'validarea datelor de intrare', 'prog', 'A program is robust when it behaves sensibly for wrong input as well. Equivalence partitioning helps: one test for each kind of wrong, instead of a hundred random ones.', 'Which classes of input does `name;price` have?', 'Valid; too few parts; too many parts; price not a number; price negative. Five classes, at least five tests.'),
}),
];
