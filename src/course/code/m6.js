import { look, mission, project, uni } from './kit.js';

const J = String.raw;
export default [
mission('class', 'Things with a memory', 6, 'class', {
  look: look(J`
void main() {
    Counter a = new Counter();
    Counter b = new Counter();
    a.click();
    a.click();
    b.click();
    IO.println(a.value + " " + b.value);
}

class Counter {
    int value = 0;

    void click() {
        value++;
    }
}`, ['3 3', '2 1', '1 1'], 1, 'One [[class]], two objects. Each has its **own** `value`. Clicking `a` does nothing to `b`.'),
  idea: 'A [[class]] is a plan. An [[object]] is the thing built from it with `new`.\n\nAn object has:\n- [[fields|field]]: what it remembers (`value`)\n- methods: what it can do (`click`)\n\nThe dot means “of this one”: `a.click()` clicks `a`. A field stays alive as long as the object does.',
  change: { task: 'Teach the counter to go back to 0. Add a method `reset`, and call it before the print.', code: J`
void main() {
    Counter c = new Counter();
    c.click();
    c.click();
    IO.println(c.value);
}

class Counter {
    int value = 0;

    void click() {
        value++;
    }
}`, expected: '0', solution: J`
void main() {
    Counter c = new Counter();
    c.click();
    c.click();
    c.reset();
    IO.println(c.value);
}

class Counter {
    int value = 0;

    void click() {
        value++;
    }

    void reset() {
        value = 0;
    }
}`, must: [{ re: /void\s+reset\s*\(\s*\)/, msg: 'Write the method `void reset()` inside the class.' }], hint: 'Inside the class: `void reset() { value = 0; }`. In `main`: `c.reset();`' },
  write: { task: 'Write a class `Lamp`. It has a field `boolean on`, which starts as `false`, and a method `press()` that turns it on or off.', starter: J`
void main() {
    Lamp lamp = new Lamp();
    lamp.press();
    IO.println(lamp.on);
}`, expected: 'true', checks: 'Lab.check("a new lamp", false, () -> new Lamp().on); Lab.check("pressed twice", false, () -> { Lamp l = new Lamp(); l.press(); l.press(); return l.on; }); Lab.check("two lamps are separate", false, () -> { Lamp a = new Lamp(); Lamp b = new Lamp(); a.press(); return b.on; });', solution: J`
void main() {
    Lamp lamp = new Lamp();
    lamp.press();
    IO.println(lamp.on);
}

class Lamp {
    boolean on = false;

    void press() {
        on = !on;
    }
}`, hints: ['A class with one field and one method, like `Counter`.', '`on = !on;` turns true into false and false into true.'], decoys: ['on = true;'] },
  work: 'A button, a page, a user, an order: in test automation each becomes a class. `loginPage.open()` reads like English.',
  uni: uni('class and object', 'clasă și obiect', 'oop', 'The class is the type, the object is one instance of it. The values of the fields are the state. The methods are the behaviour.', 'Name the class, the object, the state and the behaviour in `a.click()`.', 'Class `Counter`, object `a`, state `value`, behaviour `click`.'),
}),

mission('constructor', 'Born ready', 6, 'constructor', {
  look: look(J`
void main() {
    Cup a = new Cup("Ana", 300);
    IO.println(a.owner + " " + a.ml);
}

class Cup {
    String owner;
    int ml;

    Cup(String name, int size) {
        owner = name;
        ml = size;
    }
}`, ['name size', 'null 0', 'Ana 300'], 2, '`new Cup("Ana", 300)` calls the [[constructor]]. It puts the two values into the fields, before anybody can use the cup.'),
  idea: 'A [[constructor]] runs once, at `new`. It has the name of the class and no return type.\n\nIts job: nobody gets a half-finished object.\n\nWhen parameter and field have the same name, `this.ml` is the field:\n\n```\nCup(int ml) { this.ml = ml; }\n```\nWithout `this`, the parameter is copied into itself and the field stays 0.',
  change: { task: 'It prints 0. The constructor copies the parameter into itself. Repair it with `this`.', code: J`
void main() {
    IO.println(new Cup(300).ml);
}

class Cup {
    int ml;

    Cup(int ml) {
        ml = ml;
    }
}`, expected: '300', solution: J`
void main() {
    IO.println(new Cup(300).ml);
}

class Cup {
    int ml;

    Cup(int ml) {
        this.ml = ml;
    }
}`, hint: '`this.ml = ml;` puts the parameter into the field.' },
  write: { task: 'Write a class `Ticket` with a constructor `Ticket(String film, int row)`, two fields with these names, and a method `String text()` that returns `Up, row 5`.', starter: J`
void main() {
    Ticket t = new Ticket("Up", 5);
    IO.println(t.text());
}`, expected: 'Up, row 5', checks: 'Lab.check("another ticket", "Dune, row 12", () -> new Ticket("Dune", 12).text()); Lab.check("the field row", 3, () -> new Ticket("Up", 3).row);', solution: J`
void main() {
    Ticket t = new Ticket("Up", 5);
    IO.println(t.text());
}

class Ticket {
    String film;
    int row;

    Ticket(String film, int row) {
        this.film = film;
        this.row = row;
    }

    String text() {
        return film + ", row " + row;
    }
}`, hints: ['Fields first, then the constructor, then the method.', 'In the constructor: `this.film = film;` and `this.row = row;`', '`text()` returns, it does not print.'], decoys: ['film = film;', 'void Ticket(String film, int row) {'] },
  work: '“How did we get an order without a customer?” Because somebody could create one. A good constructor makes that impossible.',
  uni: uni('constructor and this', 'constructor și this', 'oop', 'If you write no constructor, Java adds an empty one. As soon as you write your own, the empty one is gone.', 'What is wrong with `void Cup(int ml) { ... }` as a constructor?', 'With a return type it is a normal method that only happens to have that name. `new Cup(300)` will not find it.'),
}),

mission('private', 'Protect the rule', 6, 'private', {
  look: look(J`
void main() {
    Wallet w = new Wallet();
    w.put(50);
    w.put(-500);
    IO.println(w.balance());
}

class Wallet {
    private int money = 0;

    void put(int amount) {
        if (amount > 0) money += amount;
    }

    int balance() {
        return money;
    }
}`, ['50', '-450', '550'], 0, 'The only way to the money is `put`, and `put` refuses a negative amount. The rule has one door and one guard.'),
  idea: 'If everybody can write to a field, everybody can break your rule.\n\n`private` closes the field. Only methods of the same class can use it. Others must go through your methods, and there you check.\n\nThis is called [[encapsulation]]. The rule “never below zero” then lives in **one** place.',
  change: { task: 'Somebody can drink more than there is. In `drink`, take the amount only when there is enough.', code: J`
void main() {
    Bottle b = new Bottle();
    b.drink(400);
    b.drink(400);
    IO.println(b.left());
}

class Bottle {
    private int ml = 500;

    void drink(int amount) {
        ml -= amount;
    }

    int left() {
        return ml;
    }
}`, expected: '100', solution: J`
void main() {
    Bottle b = new Bottle();
    b.drink(400);
    b.drink(400);
    IO.println(b.left());
}

class Bottle {
    private int ml = 500;

    void drink(int amount) {
        if (amount <= ml) {
            ml -= amount;
        }
    }

    int left() {
        return ml;
    }
}`, hint: 'Compare `amount` with `ml` before you subtract.' },
  write: { task: 'Write a class `Parking` with a **private** field for the free places.\n- `Parking(int places)`\n- `boolean enter()`: takes a place and returns `true`, or returns `false` when it is full\n- `int free()`', starter: J`
void main() {
    Parking p = new Parking(1);
    IO.println(p.enter());
    IO.println(p.enter());
    IO.println(p.free());
}`, expected: 'true\nfalse\n0', checks: 'Lab.check("3 places, 1 car", 2, () -> { Parking p = new Parking(3); p.enter(); return p.free(); }); Lab.check("no places at all", false, () -> new Parking(0).enter());', solution: J`
void main() {
    Parking p = new Parking(1);
    IO.println(p.enter());
    IO.println(p.enter());
    IO.println(p.free());
}

class Parking {
    private int places;

    Parking(int places) {
        this.places = places;
    }

    boolean enter() {
        if (places == 0) {
            return false;
        }
        places--;
        return true;
    }

    int free() {
        return places;
    }
}`, must: [{ re: /private\s+int\s+\w+/, msg: 'It works. Now close the field: `private int ...`.' }], hints: ['`enter` asks first: is it full? Then `return false;`', 'If not: one place less, and `return true;`'], decoys: ['public int places;', 'if (places < 0) {'] },
  work: 'When a wrong value appears in a private field, you have only the few methods of one class to look at. With a public field you have the whole program.',
  uni: uni('encapsulation', 'încapsulare', 'oop', 'One of the four ideas of object-oriented programming. The others are abstraction, inheritance and polymorphism. The inside is hidden, the outside is a small set of methods.', 'What is an invariant?', 'A rule that is always true for an object, for example “never below zero”. Every method must keep it.'),
}),

mission('throw', 'Say no, loudly', 6, 'throw', {
  look: look(J`
void main() {
    IO.println("Before");
    order(0);
    IO.println("After");
}

void order(int cups) {
    if (cups < 1) {
        throw new IllegalArgumentException("cups must be 1 or more");
    }
    IO.println("Making " + cups);
}`, ['Before\nAfter', 'Before', 'Before\nMaking 0\nAfter'], 1, '`throw` stops the method at once, and `main` too, because nobody catches it. The terminal shows the red message with your own words.', { crash: true }),
  idea: 'Sometimes a method cannot do its job. Quietly doing nothing hides the mistake. `throw` stops and says **what** is wrong:\n\n```\nthrow new IllegalArgumentException("...");\n```\nThe error appears where it happened, not three screens later.\n\nWrite the message for the person who will read it at night: what was wrong, and which value.',
  change: { task: 'Put the wrong **value** into the message: `price must not be negative: -5`.', code: J`
void main() {
    IO.println(withTax(100));
}

int withTax(int price) {
    if (price < 0) {
        throw new IllegalArgumentException("error");
    }
    return price * 121 / 100;
}`, expected: '121', checks: 'Lab.check("the message for -5", "price must not be negative: -5", () -> { try { withTax(-5); return "no error"; } catch (IllegalArgumentException e) { return e.getMessage(); } }); Lab.check("0 is allowed", 0, () -> withTax(0));', solution: J`
void main() {
    IO.println(withTax(100));
}

int withTax(int price) {
    if (price < 0) {
        throw new IllegalArgumentException("price must not be negative: " + price);
    }
    return price * 121 / 100;
}`, hint: 'Glue the value to the text, as in a print.' },
  write: { task: 'Write a class `Account` with a private balance that starts at 0.\n- `void deposit(int amount)`: throws an `IllegalArgumentException` when the amount is less than 1\n- `void withdraw(int amount)`: throws an `IllegalStateException` when there is not enough money\n- `int balance()`', starter: J`
void main() {
    Account a = new Account();
    a.deposit(100);
    a.withdraw(30);
    IO.println(a.balance());
}`, expected: '70', checks: 'Lab.checkThrows("deposit(0)", IllegalArgumentException.class, () -> { new Account().deposit(0); return "no error"; }); Lab.checkThrows("withdraw too much", IllegalStateException.class, () -> { new Account().withdraw(1); return "no error"; }); Lab.check("withdraw everything", 0, () -> { Account a = new Account(); a.deposit(5); a.withdraw(5); return a.balance(); }); Lab.check("after a refusal nothing has changed", 10, () -> { Account a = new Account(); a.deposit(10); try { a.withdraw(11); } catch (IllegalStateException e) { } return a.balance(); });', solution: J`
void main() {
    Account a = new Account();
    a.deposit(100);
    a.withdraw(30);
    IO.println(a.balance());
}

class Account {
    private int balance = 0;

    void deposit(int amount) {
        if (amount < 1) {
            throw new IllegalArgumentException("amount must be 1 or more: " + amount);
        }
        balance += amount;
    }

    void withdraw(int amount) {
        if (amount > balance) {
            throw new IllegalStateException("not enough money: " + balance);
        }
        balance -= amount;
    }

    int balance() {
        return balance;
    }
}`, must: [{ re: /private\s+int\s+\w+/, msg: 'Keep the balance `private`.' }], hints: ['Check first, change after. Then a refused call leaves everything as it was.', 'IllegalArgument: the value itself is wrong. IllegalState: the value is fine, but not now.'], decoys: ['if (amount >= balance) {', 'IO.println("not enough money");'] },
  work: 'A good test checks the “no” as well: the wrong call must fail, with the right error, and nothing may have changed.',
  uni: uni('exception', 'excepție', 'oop', 'An exception leaves the normal way and travels up through the calling methods until one catches it. If none does, the program ends.', 'What does “fail fast” mean?', 'Stop at the first sign of a wrong state, close to the cause. It is much cheaper to find than a wrong total a week later.'),
}),

mission('interface', 'Same question, different answers', 7, 'interface', {
  look: look(J`
void main() {
    List<Animal> all = List.of(new Dog(), new Cat(), new Dog());
    for (Animal a : all) {
        IO.println(a.sound());
    }
}

interface Animal {
    String sound();
}

class Dog implements Animal {
    public String sound() { return "Woof"; }
}

class Cat implements Animal {
    public String sound() { return "Meow"; }
}`, ['Woof\nMeow\nWoof', 'Woof\nWoof\nWoof', 'Animal\nAnimal\nAnimal'], 0, 'The loop asks everybody the same question. Each object answers in its own way. The loop does not know, or care, who is who.'),
  idea: 'An [[interface]] is a promise: “whoever is an `Animal` has a `sound()`”.\n\n- `interface Animal { String sound(); }` is the promise, with no code\n- `class Dog implements Animal` keeps it\n\nCode that uses `Animal` works with every animal, also with one that somebody writes next year. The methods of the promise are `public`.',
  change: { task: 'Add a class `Cow` that says `Moo`, and put one into the list. The loop stays as it is.', code: J`
void main() {
    List<Animal> all = List.of(new Dog());
    for (Animal a : all) {
        IO.println(a.sound());
    }
}

interface Animal {
    String sound();
}

class Dog implements Animal {
    public String sound() { return "Woof"; }
}`, expected: 'Woof\nMoo', solution: J`
void main() {
    List<Animal> all = List.of(new Dog(), new Cow());
    for (Animal a : all) {
        IO.println(a.sound());
    }
}

interface Animal {
    String sound();
}

class Dog implements Animal {
    public String sound() { return "Woof"; }
}

class Cow implements Animal {
    public String sound() { return "Moo"; }
}`, must: [{ re: /class\s+Cow\s+implements\s+Animal/, msg: 'Make a class: `class Cow implements Animal`.' }], hint: 'Copy `Dog`, and change the name and the sound.' },
  write: { task: 'A shop has two kinds of discount. Write two classes that keep the promise `Discount`:\n- `Percent(int percent)`: 10 takes 10% off\n- `Fixed(int lei)`: takes that many lei off, but the price never goes below 0', starter: J`
void main() {
    IO.println(new Percent(10).apply(200));
    IO.println(new Fixed(30).apply(200));
}

interface Discount {
    int apply(int price);
}`, expected: '180\n170', checks: 'Lab.check("50% of 80", 40, () -> new Percent(50).apply(80)); Lab.check("0%", 80, () -> new Percent(0).apply(80)); Lab.check("30 lei off 20", 0, () -> new Fixed(30).apply(20)); Lab.check("one after the other", 60, () -> { int p = 100; for (Discount d : List.of(new Percent(30), new Fixed(10))) p = d.apply(p); return p; });', solution: J`
void main() {
    IO.println(new Percent(10).apply(200));
    IO.println(new Fixed(30).apply(200));
}

interface Discount {
    int apply(int price);
}

class Percent implements Discount {
    int percent;

    Percent(int percent) {
        this.percent = percent;
    }

    public int apply(int price) {
        return price - price * percent / 100;
    }
}

class Fixed implements Discount {
    int lei;

    Fixed(int lei) {
        this.lei = lei;
    }

    public int apply(int price) {
        if (lei > price) {
            return 0;
        }
        return price - lei;
    }
}`, hints: ['Each class needs a field, a constructor, and `public int apply(int price)`.', 'In `Percent`: `price - price * percent / 100`. Multiply first.', 'In `Fixed`: when `lei` is more than the price, return 0.'], decoys: ['int apply(int price) {', 'return price * percent / 100;'] },
  work: 'In automation `WebDriver` is an interface. Your test speaks to the promise, and Chrome, Firefox and Edge each keep it in their own way.',
  uni: uni('polymorphism', 'polimorfism', 'oop', 'Many forms: one call, and the object decides at run time which code runs. Older courses show it with `extends` and a parent class. Today people often prefer interfaces.', 'What is the difference between overloading and overriding?', 'Overloading: same name, different parameters, chosen by the compiler. Overriding: same signature in another class, chosen while the program runs.'),
}),

mission('shop', 'Checkpoint: the basket', 9, 'objects-together', {
  look: look(J`
void main() {
    Basket basket = new Basket();
    basket.add(new Item("Tea", 7), 2);
    basket.add(new Item("Cake", 14), 1);
    IO.println(basket.total());
}

record Item(String name, int price) { }

class Basket {
    private int sum = 0;

    void add(Item item, int pieces) {
        sum += item.price() * pieces;
    }

    int total() {
        return sum;
    }
}`, ['21', '28', '3'], 1, '2 × 7 + 14 = 28. The basket does not know prices. It asks each item. Everybody does the job they have the data for.'),
  idea: 'Real programs are objects that talk to each other. Who should do what? A good question is: **who has the data?**\n\nThe item knows its price. The basket knows its items. So the basket adds up, and the item does not know that baskets exist.\n\nAn object can hold a list of other objects as a private field.',
  change: { task: 'Add a method `int count()` to the basket: how many pieces are in it. Then print it.', code: J`
void main() {
    Basket basket = new Basket();
    basket.add(new Item("Tea", 7), 2);
    basket.add(new Item("Cake", 14), 1);
    IO.println(basket.total());
}

record Item(String name, int price) { }

class Basket {
    private int sum = 0;

    void add(Item item, int pieces) {
        sum += item.price() * pieces;
    }

    int total() {
        return sum;
    }
}`, expected: '28\n3', checks: 'Lab.check("an empty basket", 0, () -> new Basket().count());', solution: J`
void main() {
    Basket basket = new Basket();
    basket.add(new Item("Tea", 7), 2);
    basket.add(new Item("Cake", 14), 1);
    IO.println(basket.total());
    IO.println(basket.count());
}

record Item(String name, int price) { }

class Basket {
    private int sum = 0;
    private int pieces = 0;

    void add(Item item, int pieces) {
        sum += item.price() * pieces;
        this.pieces += pieces;
    }

    int total() {
        return sum;
    }

    int count() {
        return pieces;
    }
}`, hint: 'A second private field that grows in `add`. If it has the same name as the parameter, use `this.`' },
  write: { task: 'Write a class `Library`. The record `Book` is ready.\n- `void add(Book b)`\n- `boolean borrow(String title)`: `true` when the book is there and not borrowed yet\n- `boolean giveBack(String title)`: `true` when it was borrowed\n- `int available()`: how many can be borrowed now', starter: J`
void main() {
    Library lib = new Library();
    lib.add(new Book("Momo", 1973));
    IO.println(lib.borrow("Momo"));
    IO.println(lib.borrow("Momo"));
}

record Book(String title, int year) { }`, expected: 'true\nfalse', checks: 'Lab.check("unknown book", false, () -> new Library().borrow("Nothing")); Lab.check("available after one is borrowed", 1, () -> { Library l = new Library(); l.add(new Book("A", 1)); l.add(new Book("B", 2)); l.borrow("A"); return l.available(); }); Lab.check("give it back, borrow again", "true true", () -> { Library l = new Library(); l.add(new Book("A", 1)); l.borrow("A"); return l.giveBack("A") + " " + l.borrow("A"); }); Lab.check("give back what was not borrowed", false, () -> { Library l = new Library(); l.add(new Book("A", 1)); return l.giveBack("A"); });', solution: J`
void main() {
    Library lib = new Library();
    lib.add(new Book("Momo", 1973));
    IO.println(lib.borrow("Momo"));
    IO.println(lib.borrow("Momo"));
}

record Book(String title, int year) { }

class Library {
    private Set<String> here = new HashSet<>();
    private Set<String> out = new HashSet<>();

    void add(Book b) {
        here.add(b.title());
    }

    boolean borrow(String title) {
        if (!here.contains(title)) {
            return false;
        }
        here.remove(title);
        out.add(title);
        return true;
    }

    boolean giveBack(String title) {
        if (!out.contains(title)) {
            return false;
        }
        out.remove(title);
        here.add(title);
        return true;
    }

    int available() {
        return here.size();
    }
}`, hints: ['Two private lists are enough: the titles that are here, and the titles that are out.', '`borrow` moves a title from one to the other. `giveBack` moves it back.', 'A `HashSet` is a list without doubles and without order. A `List<String>` works too.'], decoys: ['if (here.contains(title)) {'] },
  work: 'Borrow twice, give back twice, borrow what is not there: these are state transitions. Testers draw them as circles and arrows, and then walk every arrow.',
  uni: uni('composition', 'compunere', 'oop', 'An object is made of other objects: a basket has items. The advice “prefer composition to inheritance” means: ask “has a” before you ask “is a”.', 'Is a basket a list, or does it have a list?', 'It has one. If it were a list, everybody could call `clear()` and `set()` on it, and your rules would be gone.'),
}),

project('project-menu', 'Project: A menu that is a web page', 25, {
  goal: 'Java writes a real web page for a café: names, prices, vegan labels, a search. You see it in the **Page** tab. The café is invented.',
  page: true,
  starter: J`
void main() {
    IO.println("<h1>Bean & Byte</h1>");
}`,
  steps: [
    { title: 'One dish, one line', task: 'Write `String html(Dish d)`. It returns one line of the web page:\n```\n<li>Tea: 7 lei</li>\n```\nPrint it from `main` and open the **Page** tab.', prepare: J`
void main() {
    IO.println("<h1>Bean & Byte</h1>");
}

record Dish(String name, int price, boolean vegan) { }`, checks: 'Lab.check("tea", "<li>Tea: 7 lei</li>", () -> html(new Dish("Tea", 7, false))); Lab.check("soup", "<li>Soup: 18 lei</li>", () -> html(new Dish("Soup", 18, false)));', solution: J`
void main() {
    IO.println("<h1>Bean & Byte</h1>");
    IO.println(html(new Dish("Tea", 7, false)));
}

record Dish(String name, int price, boolean vegan) { }

String html(Dish d) {
    return "<li>" + d.name() + ": " + d.price() + " lei</li>";
}`, hint: 'Text, name, text, price, text: glue them with `+`.' },
    { title: 'The vegan label', task: 'A vegan dish gets a label before the end of the line:\n```\n<li>Soup: 18 lei <b>vegan</b></li>\n```', checks: 'Lab.check("vegan", "<li>Soup: 18 lei <b>vegan</b></li>", () -> html(new Dish("Soup", 18, true))); Lab.check("not vegan", "<li>Tea: 7 lei</li>", () -> html(new Dish("Tea", 7, false)));', solution: J`
void main() {
    IO.println("<h1>Bean & Byte</h1>");
    IO.println(html(new Dish("Tea", 7, false)));
    IO.println(html(new Dish("Soup", 18, true)));
}

record Dish(String name, int price, boolean vegan) { }

String html(Dish d) {
    String label = "";
    if (d.vegan()) {
        label = " <b>vegan</b>";
    }
    return "<li>" + d.name() + ": " + d.price() + " lei" + label + "</li>";
}`, hint: 'A variable `label` that is empty, or `" <b>vegan</b>"`.' },
    { title: 'A class for the menu', task: 'Write a class `Menu` with a private list.\n- `void add(Dish d)`\n- `String page(String title)`: returns `<h1>title</h1><ul>`, then all dishes, then `</ul>`, without line breaks', checks: 'Lab.check("two dishes", "<h1>Hi</h1><ul><li>Tea: 7 lei</li><li>Soup: 18 lei <b>vegan</b></li></ul>", () -> { Menu m = new Menu(); m.add(new Dish("Tea", 7, false)); m.add(new Dish("Soup", 18, true)); return m.page("Hi"); }); Lab.check("an empty menu", "<h1>Hi</h1><ul></ul>", () -> new Menu().page("Hi"));', solution: J`
void main() {
    Menu menu = new Menu();
    menu.add(new Dish("Tea", 7, false));
    menu.add(new Dish("Soup", 18, true));
    menu.add(new Dish("Cake", 14, false));
    IO.println(menu.page("Bean & Byte"));
}

record Dish(String name, int price, boolean vegan) { }

class Menu {
    private List<Dish> dishes = new ArrayList<>();

    void add(Dish d) {
        dishes.add(d);
    }

    String page(String title) {
        String text = "<h1>" + title + "</h1><ul>";
        for (Dish d : dishes) {
            text += html(d);
        }
        return text + "</ul>";
    }
}

String html(Dish d) {
    String label = "";
    if (d.vegan()) {
        label = " <b>vegan</b>";
    }
    return "<li>" + d.name() + ": " + d.price() + " lei" + label + "</li>";
}`, hint: 'Start with the title, add `html(d)` for each dish in a loop, and end with `</ul>`.' },
    { title: 'A safe page', task: 'Somebody names a dish `<b>Free</b>`, and the page breaks. Write `String safe(String text)`: it replaces `&` with `&amp;` and `<` with `&lt;`. Use it for every dish name.', checks: 'Lab.check("safe(\\"a < b & c\\")", "a &lt; b &amp; c", () -> safe("a < b & c")); Lab.check("normal text stays", "Tea", () -> safe("Tea")); Lab.check("inside a dish", "<li>&lt;b>Free: 1 lei</li>", () -> html(new Dish("<b>Free", 1, false)));', solution: J`
void main() {
    Menu menu = new Menu();
    menu.add(new Dish("Tea", 7, false));
    menu.add(new Dish("Soup", 18, true));
    menu.add(new Dish("<b>Free</b>", 1, false));
    IO.println(menu.page("Bean &amp; Byte"));
}

record Dish(String name, int price, boolean vegan) { }

class Menu {
    private List<Dish> dishes = new ArrayList<>();

    void add(Dish d) {
        dishes.add(d);
    }

    String page(String title) {
        String text = "<h1>" + title + "</h1><ul>";
        for (Dish d : dishes) {
            text += html(d);
        }
        return text + "</ul>";
    }
}

String html(Dish d) {
    String label = "";
    if (d.vegan()) {
        label = " <b>vegan</b>";
    }
    return "<li>" + safe(d.name()) + ": " + d.price() + " lei" + label + "</li>";
}

String safe(String text) {
    return text.replace("&", "&amp;").replace("<", "&lt;");
}`, hint: 'Replace `&` first. If you do it last, it destroys the `&lt;` you have just made.' },
  ],
  work: 'The last step was security. Putting text from strangers into a page without cleaning it is called XSS. The Hacking track of this course shows the other side.',
  more: ['Sort the dishes by price.', 'Add a method `vegan()` that returns a menu with vegan dishes only.', 'Print a `<style>` line and make the page pretty.'],
}),
];
