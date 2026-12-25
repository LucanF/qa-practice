// The "Play" screens of module 6: objects. Kinds in kinds.js.
const J = (s) => s.trim();
export default {
  'code-class': [
    { kind: 'memory', title: 'One plan, two houses', say: 'A [[class]] is the plan. With `new` you build a real one. Build two.', code: J(`
class Counter {
    int value = 0;
    void click() { value++; }
}

void main() {
    Counter a = new Counter();
    Counter b = new Counter();
    a.click();
    a.click();
    IO.println(a.value + " " + b.value);
}`), steps: [
      { line: 6, q: 'The first `new`. What does the new counter remember?', options: ['value = 0', 'nothing'], a: 0, nudge: 'Read the plan: which field is there, and how does it start?', say: 'Built from the plan, with its own `value`.', see: { names: { a: '#1' }, things: { 1: { is: 'Counter', value: 0 } } } },
      { line: 7, q: '`new` again. What happens?', options: ['b points to the same one', 'a second counter'], a: 1, nudge: '`new` always builds.', say: 'Same plan, another house.', see: { names: { b: '#2' }, things: { 2: { is: 'Counter', value: 0 } } } },
      { line: 8, q: '`a.click()`. Which one changes?', options: ['only the one of a', 'both'], a: 0, nudge: 'The name before the dot says who.', say: 'The dot means “of this one”.', see: { things: { 1: { is: 'Counter', value: 1 } } } },
      { line: 9, q: 'Once more. What is in `a` now?', options: ['1', '2'], a: 1, nudge: 'It had 1 already, and it does not forget.', say: 'An object remembers between two calls.', see: { things: { 1: { is: 'Counter', value: 2 } } } },
      { line: 10, q: 'What is printed?', options: ['2 2', '2 0'], a: 1, out: true, nudge: 'Did anybody click `b`?', say: 'Two objects, two memories.' }] },
    { kind: 'sort', title: 'Remember, or do?', say: 'You draw the plan for a lamp. What does it **remember**, and what can it **do**?', bins: ['field', 'method'], about: ['remembers', 'does'], items: [{ text: 'is it on?', bin: 0, why: 'A lamp must remember this until somebody presses again.' }, { text: 'press the button', bin: 1, why: 'Something happens here.' }, { text: 'its colour', bin: 0, why: 'It stays with the lamp.' }, { text: 'blink three times', bin: 1, why: 'Something happens here.' }], why: 'Nouns become fields, verbs become methods. Not always, but a very good start.' },
    { kind: 'knobs', title: 'On, off, on', say: 'Press three times, and the lamp should be **true**. After two it must be off again. Which line works?', code: 'class Lamp {\n    boolean on = false;\n    void press() { {0} }\n}\n\nvoid main() {\n    Lamp l = new Lamp();\n    l.press(); l.press();\n    IO.println(l.on);\n    l.press();\n    IO.println(l.on);\n}', knobs: [['on = true;', 'on = false;', 'on = !on;']], outputs: { 0: 'true\ntrue', 1: 'false\nfalse', 2: 'false\ntrue' }, goal: 'false\ntrue', nudge: { 0: 'This lamp can never be turned off.', 1: 'This lamp stays dark for ever.' }, why: '`!on` is the opposite of what it was.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'The plan', code: 'class Counter { … }' }, { see: 'It remembers', code: 'int value = 0;' }, { see: 'Build one', code: 'Counter a = new Counter();' }, { see: 'This one, please', code: 'a.click();' }] },
  ],

  'code-constructor': [
    { kind: 'order', plain: true, title: 'Nothing half-finished', say: 'In a coffee shop nobody gets an empty cup without a name. In which order does it happen?', cards: [{ code: 'take a new cup', out: '1 cup' }, { code: 'write the name on it', out: '2 name' }, { code: 'fill it', out: '3 coffee' }, { code: 'hand it over', out: '4 ready' }], goal: '1 cup\n2 name\n3 coffee\n4 ready', miss: 'The name goes on before it is full, and hand it over at the very end.', why: 'A [[constructor]] is the barista: it gets everything ready **before** anybody has the object.' },
    { kind: 'memory', title: 'Values go into the fields', say: 'Watch where the two values land.', code: J(`
class Cup {
    String owner;
    int ml;

    Cup(String name, int size) {
        owner = name;
        ml = size;
    }
}

void main() {
    Cup a = new Cup("Ana", 300);
    IO.println(a.ml);
}`), steps: [
      { line: 11, q: '`new Cup("Ana", 300)`. What is in the fields before the constructor runs?', options: ['null and 0', 'Ana and 300'], a: 0, nudge: 'Nobody has filled them yet. Java puts “nothing” in.', say: 'An empty cup. Now the barista starts.', see: { things: { 1: { is: 'Cup', owner: 'null', ml: 0 } } } },
      { line: 5, q: '`owner = name;` What lands in `owner`?', options: ['"Ana"', '300'], a: 0, nudge: 'The first value went into `name`.', say: 'The name is on the cup.', see: { things: { 1: { is: 'Cup', owner: '"Ana"', ml: 0 } } } },
      { line: 6, q: 'And in `ml`?', options: ['0', '300'], a: 1, nudge: '`size` holds the second value.', say: 'Ready. Only now `a` gets it.', see: { names: { a: '#1' }, things: { 1: { is: 'Cup', owner: '"Ana"', ml: 300 } } } },
      { line: 12, q: 'What is printed?', options: ['300', '0'], a: 0, out: true, nudge: 'Look at the cup.', say: 'Born ready.' }] },
    { kind: 'knobs', title: 'Which ml?', say: 'The box from the call and the field have the same name. Say which one is the field. Print **300**.', code: 'class Cup {\n    int ml;\n    Cup(int ml) { {0} = ml; }\n}\n\nvoid main() {\n    IO.println(new Cup(300).ml);\n}', knobs: [['ml', 'this.ml']], outputs: { 0: '0', 1: '300' }, goal: '300', miss: 'Java takes the nearest `ml`, the one from the call. It copies the box into itself, and the field stays 0.', why: '`this.ml` means: the `ml` of **this** cup.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'The barista: no void, no int', code: 'Cup(String owner, int ml) { … }' }, { see: 'Into the field', code: 'this.ml = ml;' }, { see: 'Order one', code: 'new Cup("Ana", 300)' }] },
  ],

  'code-private': [
    { kind: 'sort', title: 'The cash desk', say: 'The money is behind a counter, with one cashier. What does the cashier let through?', bins: ['fine', 'refused'], about: ['the rule holds', 'the rule would break'], items: [{ text: 'put in 50', bin: 0, why: 'More money is always fine.' }, { text: 'put in -500', bin: 1, why: 'That is stealing with extra steps.' }, { text: 'how much is there?', bin: 0, why: 'Looking does not change anything.' }, { text: 'I just set it to 1000000', bin: 1, why: 'Nobody writes the number directly. That is the whole point of the counter.' }], why: '`private` is the counter. The methods are the cashier.' },
    { kind: 'knobs', title: 'Open or closed?', say: 'Somebody writes a wrong number straight into the open field. Send the same number through the guard, and print **50**.', code: 'class Wallet {\n    int money = 0;\n    void put(int x) { if (x > 0) money += x; }\n}\n\nvoid main() {\n    Wallet w = new Wallet();\n    w.put(50);\n    {0}\n    IO.println(w.money);\n}', knobs: [['w.money = -999;', 'w.put(-999);']], outputs: { 0: '-999', 1: '50' }, goal: '50', miss: 'The field is open, so everybody can write into it. The guard in `put` was never asked.', why: 'Through `put` the guard says no. And `private` closes the field, so that nobody can walk around the guard.' },
    { kind: 'memory', title: 'The guard at work', say: 'A bottle with 500 ml. You can only take what is there.', code: J(`
class Bottle {
    private int ml = 500;
    void drink(int x) { if (x <= ml) ml -= x; }
    int left() { return ml; }
}

void main() {
    Bottle b = new Bottle();
    b.drink(400);
    b.drink(400);
    IO.println(b.left());
}`), steps: [
      { line: 7, q: 'A new bottle. How much is in it?', options: ['500', '0'], a: 0, nudge: 'Read the field in the plan.', say: 'Full.', see: { names: { b: '#1' }, things: { 1: { is: 'Bottle', ml: 500 } } } },
      { line: 8, q: '`drink(400)`. How much is left?', options: ['100', '500'], a: 0, nudge: 'Is 400 at most 500? Then the guard lets you drink.', say: 'The guard said yes.', see: { things: { 1: { is: 'Bottle', ml: 100 } } } },
      { line: 9, q: 'Again `drink(400)`. And now?', options: ['-300', '100'], a: 1, nudge: 'Is 400 at most 100?', say: 'The guard said no, and nothing changed. A bottle with -300 ml cannot exist.' },
      { line: 10, q: 'What is printed?', options: ['100', '-300'], a: 0, out: true, nudge: 'Look at the bottle.', say: 'The rule lives in one place, and everybody must go past it.' }] },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'Behind the counter', code: 'private int money;' }, { see: 'The cashier checks', code: 'if (amount > 0) money += amount;' }, { see: 'Look, do not touch', code: 'int balance() { return money; }' }] },
  ],

  'code-throw': [
    { kind: 'sort', title: 'Quiet or loud?', say: 'A waiter gets the order “0 coffees”. Which reaction helps the guest?', bins: ['helps', 'hides it'], about: ['the mistake is found', 'found much later'], items: [{ text: 'Says nothing, brings nothing', bin: 1, why: 'The guest waits for an hour and does not know why.' }, { text: '“Zero? Please say 1 or more.”', bin: 0, why: 'At once, and with the reason.' }, { text: 'Brings one, it will be fine', bin: 1, why: 'Now there is a wrong bill somewhere.' }, { text: 'Stops and names the number', bin: 0, why: 'The best message has the wrong value in it.' }], why: '`throw` is the waiter who speaks up. Loud, at once, with the reason.' },
    { kind: 'memory', title: 'Everything stops', say: 'Nobody catches this error. Which lines still run?', code: J(`
void main() {
    IO.println("Before");
    order(0);
    IO.println("After");
}

void order(int cups) {
    if (cups < 1) {
        throw new IllegalArgumentException("cups: " + cups);
    }
    IO.println("Making " + cups);
}`), first: { pile: ['main'] }, crash: 'IllegalArgumentException: cups: 0', steps: [
      { line: 1, q: 'What is printed first?', options: ['Before', 'After'], a: 0, out: true, nudge: 'From the top.', say: 'All good so far.' },
      { line: 7, q: '`order(0)`. Is `cups < 1`?', options: ['true', 'false'], a: 0, nudge: 'Is 0 less than 1?', say: 'So Java goes into the braces, to `throw`.', see: { pile: ['main', 'order'] } },
      { line: 8, q: '`throw`! Is “Making 0” printed?', options: ['yes', 'no'], a: 1, nudge: '`throw` leaves the method at once, like an emergency exit.', say: 'The method is over. The error goes up to `main`.', see: { pile: ['main'] } },
      { line: 3, q: 'Nobody in `main` catches it. Is “After” printed?', options: ['yes', 'no'], a: 1, nudge: 'The error leaves `main` too.', say: 'The program stops, with your message in red.', see: { pile: [] } }] },
    { kind: 'spot', title: 'A message for the night shift', say: 'At 3 in the morning somebody reads one of these. Which one can they work with?', message: true, rows: ['|error|', '|something went wrong|', '|price must not be negative: -5|', '|invalid input|'], asks: [{ q: 'Tap the most useful message.', a: '2.1', say: 'What was wrong, what the rule is, and the value. No guessing.', nudge: 'Which one tells you the rule **and** the value?' }] },
    { kind: 'boxes', title: 'Check first, change later', say: 'This method changes first and checks later. Look what stays behind.', code: 'int balance = 10;\nvoid withdraw(int x) {\n    balance -= x;\n    if (balance < 0) throw new IllegalStateException();\n}\nvoid main() {\n    try { withdraw(30); } catch (IllegalStateException e) { }\n    IO.println(balance);\n}', steps: [
      { line: 0, q: 'How much is there?', options: ['10', '30'], a: 0, box: 'balance', nudge: 'Read the first line.', say: 'Ten lei. Somebody wants 30.' },
      { line: 2, q: 'The method subtracts at once. What is in the box?', options: ['10', '-20'], a: 1, box: 'balance', nudge: '10 - 30.', say: 'Minus 20. Only **now** comes the check.' },
      { line: 3, q: 'The error flies. Does the box go back to 10?', options: ['yes', 'no'], a: 1, nudge: 'Does any line put the money back?', say: '`throw` leaves. It does not clean up.' },
      { line: 7, q: 'What is printed?', options: ['-20', '10'], a: 0, out: true, nudge: 'Look into the box.', say: 'Refused, and the money is gone anyway. So: check first, change after.' }] },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'Stop, loudly', code: 'throw new …("…");' }, { see: 'The value is wrong', code: 'IllegalArgumentException' }, { see: 'Not possible right now', code: 'IllegalStateException' }, { see: 'A good message', code: '"price must not be negative: " + price' }] },
  ],

  'code-interface': [
    { kind: 'sort', title: 'The same button', say: 'Every remote control has a “play” button. The device decides what happens. Who does what?', bins: ['music', 'picture', 'nothing'], about: ['', '', 'no such button'], items: [{ text: 'radio.play()', bin: 0, why: 'A radio has only sound.' }, { text: 'tv.play()', bin: 1, why: 'A TV shows a picture.' }, { text: 'chair.play()', bin: 2, why: 'A chair never promised to have a play button.' }, { text: 'speaker.play()', bin: 0, why: 'A speaker has only sound.' }], why: 'An [[interface]] is the promise “I have this button”. What it does is up to each one.' },
    { kind: 'memory', title: 'Everybody answers for themselves', say: 'The loop asks all of them the same question.', code: J(`
interface Animal { String sound(); }
class Dog implements Animal {
    public String sound() { return "Woof"; }
}
class Cat implements Animal {
    public String sound() { return "Meow"; }
}

void main() {
    for (Animal a : List.of(new Dog(), new Cat())) {
        IO.println(a.sound());
    }
}`), first: { things: { 1: { is: 'Dog' }, 2: { is: 'Cat' } } }, steps: [
      { line: 9, q: 'First round. Who is `a`?', options: ['the dog', 'the cat'], a: 0, nudge: 'The first one in the list.', say: 'The loop only knows: it is an `Animal`.', see: { names: { a: '#1' } } },
      { line: 10, q: '`a.sound()`. What do we hear?', options: ['Animal', 'Woof'], a: 1, out: true, nudge: 'The object at the end of the arrow answers.', say: 'The dog answered, in its own way.' },
      { line: 9, q: 'Second round. Where does the arrow point?', options: ['to the cat', 'to the dog'], a: 0, nudge: 'The next one in the list.', say: 'Same name, another animal.', see: { names: { a: '#2' } } },
      { line: 10, q: 'The same line again. And now?', options: ['Woof', 'Meow'], a: 1, out: true, nudge: 'Who answers this time?', say: 'One line of code, two answers. The famous word for this is polymorphism.' }] },
    { kind: 'knobs', title: 'Break the promise', say: 'A cow joins. Java only accepts her when she keeps the promise. Print **Moo**.', code: 'interface Animal { String sound(); }\nclass Cow implements Animal {\n    {0}\n}\n\nvoid main() {\n    Animal a = new Cow();\n    IO.println(a.sound());\n}', knobs: [['public String eat() { return "Grass"; }', 'public String sound() { return "Moo"; }']], outputs: { 0: '!She can eat, but the promise says `sound()`. “Cow does not override abstract method sound()”.', 1: 'Moo' }, goal: 'Moo', why: 'The compiler checks the promise. A year later somebody adds a goat, and the loop needs no change.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'The promise', code: 'interface Animal { String sound(); }' }, { see: 'I keep it', code: 'class Dog implements Animal' }, { see: 'Everybody who promised', code: 'List<Animal>' }, { see: 'Ask, no matter who', code: 'a.sound()' }] },
  ],

  'code-shop': [
    { kind: 'sort', title: 'Who has the data?', say: 'Three objects in a shop. Ask each question to the one who **knows** the answer.', bins: ['Item', 'Basket', 'Customer'], about: ['name, price', 'items, pieces', 'name, address'], items: [{ text: 'What do you cost?', bin: 0, why: 'The price is written on the item.' }, { text: 'What is the total?', bin: 1, why: 'Only the basket knows what is in it.' }, { text: 'Where do we deliver?', bin: 2, why: 'The address belongs to the customer.' }, { text: 'How many pieces?', bin: 1, why: 'The basket knows how many went in.' }], why: '“Who has the data?” is the question that good programs are built with.' },
    { kind: 'memory', title: 'The basket asks the item', say: 'Two objects talk to each other. The basket does not know prices.', code: J(`
record Item(String name, int price) { }
class Basket {
    private int sum = 0;
    void add(Item item, int pieces) {
        sum += item.price() * pieces;
    }
    int total() { return sum; }
}

void main() {
    Basket b = new Basket();
    b.add(new Item("Tea", 7), 2);
    b.add(new Item("Cake", 14), 1);
    IO.println(b.total());
}`), steps: [
      { line: 10, q: 'A new basket. What is its sum?', options: ['0', 'nothing'], a: 0, nudge: 'Read the field.', say: 'Empty.', see: { names: { b: '#1' }, things: { 1: { is: 'Basket', sum: 0 } } } },
      { line: 4, q: 'Two teas come in. The basket asks: `item.price()`. Who answers?', options: ['the basket', 'the tea'], a: 1, nudge: 'Who stands before the dot?', say: '“7”, says the tea. 7 × 2 = 14.', see: { names: { item: '#2' }, things: { 1: { is: 'Basket', sum: 14 }, 2: { is: 'Item', name: '"Tea"', price: 7 } } } },
      { line: 4, q: 'One cake for 14. What is the sum now?', options: ['14', '28'], a: 1, nudge: 'There were already 14 in the basket.', say: 'The basket remembers the sum, not the prices.', see: { things: { 1: { is: 'Basket', sum: 28 }, 2: { is: 'Item', name: '"Cake"', price: 14 } } } },
      { line: 13, q: 'What is printed?', options: ['28', '21'], a: 0, out: true, nudge: 'Look into the basket.', say: 'Everybody did the job they have the data for.', see: { names: { item: null }, things: { 2: null } } }] },
    { kind: 'sort', title: 'Walk every arrow', say: 'A library book is **here** or **out**. Which moves are allowed?', bins: ['true', 'false'], about: ['it works', 'refused'], items: [{ text: 'here → borrow', bin: 0, why: 'It stands on the shelf. Take it.' }, { text: 'out → borrow', bin: 1, why: 'Somebody else has it.' }, { text: 'out → give back', bin: 0, why: 'Welcome back.' }, { text: 'here → give back', bin: 1, why: 'It was never away.' }], why: 'Two states, two moves, four tests. Testers call this state transition testing.' },
    { kind: 'recap', title: 'The picture, in Java', rows: [{ see: 'Knows its price', code: 'record Item(String name, int price) { }' }, { see: 'Asks, and adds up', code: 'sum += item.price() * pieces;' }, { see: 'Has things inside', code: 'private List<Item> items' }] },
  ],
};
