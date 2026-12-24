const J = String.raw;
export default [
{ id: 'java-class', title: 'Classes and objects', min: 6, kind: 'code',
  idea: J`A class is a blueprint. An object is one thing built from it with ${'`new`'}.

${'```'}
class Tester {
    private String name;          // field: data of each object

    Tester(String name) {         // constructor: runs on "new"
        this.name = name;         // this.name = the field
    }

    String greet() {              // method: what it can do
        return "Hi, I am " + name;
    }
}
Tester t = new Tester("Ana");
t.greet();
${'```'}`,
  task: J`Write a class ${'`Card`'} with a constructor ${'`Card(String owner, int balance)`'}, the methods ${'`getOwner()`'} and ${'`getBalance()`'}, and ${'`topUp(int amount)`'} which adds to the balance. Make the fields ${'`private`'}.`,
  starter: J`class Card {
    // 1. two private fields
    // 2. the constructor
    // 3. getOwner, getBalance, topUp
}`,
  solution: J`class Card {
    private String owner;
    private int balance;

    Card(String owner, int balance) {
        this.owner = owner;
        this.balance = balance;
    }

    String getOwner() { return owner; }
    int getBalance() { return balance; }

    void topUp(int amount) {
        balance += amount;
    }
}`,
  must: [{ re: /private\s+(final\s+)?(String|int)/, msg: 'Make the fields private.' }],
  mustNot: [{ re: /static\s+(int|String)\s+\w+\s*[;=]/, msg: 'A static field is shared by all cards. Each card needs its own.' }],
  checks: J`Lab.check("owner", "Ana", () -> new Card("Ana", 100).getOwner());
Lab.check("balance after top up", 150, () -> { Card c = new Card("Ana", 100); c.topUp(50); return c.getBalance(); });
Lab.check("two cards do not share a balance", 10, () -> { Card a = new Card("Ana", 10); Card b = new Card("Bob", 20); b.topUp(5); return a.getBalance(); });`,
  hints: ['A field looks like: private String owner;', 'In the constructor: this.owner = owner;', 'topUp returns nothing, so its return type is void.'],
  why: 'Page Objects, API clients and test data builders are all plain classes. If you can write this one, you can write those.' },

{ id: 'java-encapsulation', title: 'Protect the balance', min: 5, kind: 'code',
  idea: J`Fields are ${'`private`'} so that nobody can set a broken value from outside. Every change goes through a method, and the method checks the rules. This is **encapsulation**.

A method can refuse in two ways: return ${'`false`'}, or throw an exception. Here we return a boolean.`,
  task: J`Finish ${'`Wallet.pay(int amount)`'}. It returns ${'`true`'} and lowers the balance when the amount is above 0 and there is enough money. Otherwise it returns ${'`false`'} and changes **nothing**.`,
  starter: J`class Wallet {
    private int balance;

    Wallet(int balance) { this.balance = balance; }

    int getBalance() { return balance; }

    boolean pay(int amount) {
        balance -= amount;
        return true;
    }
}`,
  solution: J`class Wallet {
    private int balance;

    Wallet(int balance) { this.balance = balance; }

    int getBalance() { return balance; }

    boolean pay(int amount) {
        if (amount <= 0 || amount > balance) return false;
        balance -= amount;
        return true;
    }
}`,
  checks: J`Lab.check("pay 30 of 100", true, () -> new Wallet(100).pay(30));
Lab.check("balance after paying 30", 70, () -> { Wallet w = new Wallet(100); w.pay(30); return w.getBalance(); });
Lab.check("pay everything", 0, () -> { Wallet w = new Wallet(100); w.pay(100); return w.getBalance(); });
Lab.check("too much is refused", false, () -> new Wallet(100).pay(101));
Lab.check("refused payment does not touch the balance", 100, () -> { Wallet w = new Wallet(100); w.pay(500); return w.getBalance(); });
Lab.check("a negative payment must not add money", 100, () -> { Wallet w = new Wallet(100); w.pay(-50); return w.getBalance(); });`,
  hints: ['Check first, change second.', 'if (amount <= 0 || amount > balance) return false;'],
  why: 'A negative amount that adds money is a real type of payment bug. You will exploit exactly this one in the CTF.' },

{ id: 'java-static', title: 'Bug hunt: the shared field', min: 4, kind: 'code', bug: true,
  idea: J`${'`static`'} means: belongs to the class, one copy for everyone. Without it, each object has its own copy.

Good for static: constants (${'`static final int MAX = 5;`'}) and small helper methods. Bad for static: anything that changes per object, or per test.`,
  task: J`**Bug report NIB-275:** "After Bob enters a wrong PIN, Ana's card is blocked too." A card is blocked after 3 wrong PINs. Fix the class.`,
  starter: J`class PinGuard {
    static final int MAX_ATTEMPTS = 3;
    static int wrong = 0;

    void wrongPin() { wrong++; }

    boolean isBlocked() { return wrong >= MAX_ATTEMPTS; }
}`,
  solution: J`class PinGuard {
    static final int MAX_ATTEMPTS = 3;
    private int wrong = 0;

    void wrongPin() { wrong++; }

    boolean isBlocked() { return wrong >= MAX_ATTEMPTS; }
}`,
  checks: J`Lab.check("Bob's mistakes do not block Ana", false, () -> { PinGuard bob = new PinGuard(), ana = new PinGuard(); bob.wrongPin(); bob.wrongPin(); bob.wrongPin(); return ana.isBlocked(); });
Lab.check("three mistakes block the card", true, () -> { PinGuard p = new PinGuard(); p.wrongPin(); p.wrongPin(); p.wrongPin(); return p.isBlocked(); });
Lab.check("two mistakes do not", false, () -> { PinGuard p = new PinGuard(); p.wrongPin(); p.wrongPin(); return p.isBlocked(); });`,
  hints: ['One word is too much on one line.', 'MAX_ATTEMPTS can stay static, it never changes.'],
  why: 'Static state is also the number one reason why tests pass alone and fail together. One test leaves data behind for the next.' },

{ id: 'java-interface', title: 'Interfaces: a promise', min: 6, kind: 'code',
  idea: J`An interface lists **what** something can do, not how. Any class that ${'`implements`'} it must provide those methods.

${'```'}
interface Notifier {
    void send(String text);
}
class SmsNotifier implements Notifier {
    @Override
    public void send(String text) { ... }
}
Notifier n = new SmsNotifier(); // any Notifier fits here
${'```'}
${'`@Override`'} asks the compiler to check that you really match a method of the interface.`,
  task: J`Write two classes that implement ${'`Discount`'}:
- ${'`NoDiscount`'}: returns the price unchanged
- ${'`PercentOff`'}: constructor takes an int percent. ${'`new PercentOff(10).apply(200)`'} is 180

Then finish ${'`Checkout.total`'}: apply the discount to the **sum** of the prices.`,
  starter: J`import java.util.*;

interface Discount {
    int apply(int price);
}

// class NoDiscount ...
// class PercentOff ...

class Checkout {
    static int total(List<Integer> prices, Discount discount) {
        return 0;
    }
}`,
  solution: J`import java.util.*;

interface Discount {
    int apply(int price);
}

class NoDiscount implements Discount {
    @Override
    public int apply(int price) { return price; }
}

class PercentOff implements Discount {
    private final int percent;
    PercentOff(int percent) { this.percent = percent; }

    @Override
    public int apply(int price) { return price - price * percent / 100; }
}

class Checkout {
    static int total(List<Integer> prices, Discount discount) {
        int sum = 0;
        for (int p : prices) sum += p;
        return discount.apply(sum);
    }
}`,
  checks: J`Lab.check("no discount", 200, () -> new NoDiscount().apply(200));
Lab.check("10% off 200", 180, () -> new PercentOff(10).apply(200));
Lab.check("total without discount", 60, () -> Checkout.total(List.of(10, 20, 30), new NoDiscount()));
Lab.check("total with 50% off", 30, () -> Checkout.total(List.of(10, 20, 30), new PercentOff(50)));
Lab.check("a discount you have never seen", 1, () -> Checkout.total(List.of(10), p -> 1));`,
  hints: ['Methods that come from an interface must be public.', 'price - price * percent / 100', 'Checkout does not care which discount it gets. It only calls apply.'],
  why: 'This is what makes code testable: in a test you pass a fake payment service instead of the real one. You will do that in the JUnit chapter.' },

{ id: 'java-inheritance', title: 'Inheritance and abstract', min: 6, kind: 'code',
  idea: J`${'`extends`'} takes over fields and methods from a parent class. ${'`super(...)`'} calls the parent constructor.

An ${'`abstract`'} class cannot be created directly. It holds shared code and leaves gaps (abstract methods) for the children.

${'```'}
abstract class Page {
    protected final String url;
    Page(String url) { this.url = url; }
    abstract String title();
    String describe() { return title() + " at " + url; }
}
class LoginPage extends Page {
    LoginPage() { super("/login"); }
    @Override String title() { return "Log in"; }
}
${'```'}`,
  task: J`All products have a name and describe themselves as ${'`"name: rule"`'}. Finish the abstract class ${'`Product`'}, then write ${'`MealCard`'} (rule ${'`"food only"`'}) and ${'`GiftCard`'} (rule ${'`"any shop"`'}). Each child takes its name in the constructor.`,
  starter: J`abstract class Product {
    // a protected final name + constructor

    abstract String rule();

    String describe() {
        return "";
    }
}

// class MealCard extends Product ...
// class GiftCard extends Product ...`,
  solution: J`abstract class Product {
    protected final String name;

    Product(String name) { this.name = name; }

    abstract String rule();

    String describe() {
        return name + ": " + rule();
    }
}

class MealCard extends Product {
    MealCard(String name) { super(name); }
    @Override String rule() { return "food only"; }
}

class GiftCard extends Product {
    GiftCard(String name) { super(name); }
    @Override String rule() { return "any shop"; }
}`,
  checks: J`Lab.check("meal card", "Lunch+: food only", () -> new MealCard("Lunch+").describe());
Lab.check("gift card", "Holiday: any shop", () -> new GiftCard("Holiday").describe());
Lab.check("both are Products (polymorphism)", "A: food only|B: any shop", () -> { Product[] ps = { new MealCard("A"), new GiftCard("B") }; return ps[0].describe() + "|" + ps[1].describe(); });`,
  hints: ['The constructor of a child starts with super(name);', 'describe() is written once, in Product. It calls rule(), and each child answers in its own way.'],
  why: 'Interview answer to keep: an interface is a promise, an abstract class is a half-finished implementation. In test code prefer small classes over deep inheritance trees.' },

{ id: 'java-enum', title: 'Enums: a closed list', min: 5, kind: 'code',
  idea: J`A status stored as a String allows typos. An ${'`enum`'} allows only the values you list, and it can have methods.

${'```'}
enum Severity {
    CRITICAL, MAJOR, MINOR;

    boolean blocksRelease() { return this == CRITICAL; }
}
Severity s = Severity.valueOf("MINOR");
Severity.values(); // all of them
${'```'}
For enums ${'`==`'} is correct: each value exists exactly once.`,
  task: J`Create the enum ${'`CardStatus`'} with ${'`NEW, ACTIVE, BLOCKED, CLOSED`'} and the method ${'`boolean canMoveTo(CardStatus next)`'}:
- NEW → ACTIVE
- ACTIVE → BLOCKED or CLOSED
- BLOCKED → ACTIVE or CLOSED
- CLOSED → nothing`,
  starter: J`enum CardStatus {
    NEW, ACTIVE, BLOCKED, CLOSED;

    boolean canMoveTo(CardStatus next) {
        return false;
    }
}`,
  solution: J`enum CardStatus {
    NEW, ACTIVE, BLOCKED, CLOSED;

    boolean canMoveTo(CardStatus next) {
        return switch (this) {
            case NEW -> next == ACTIVE;
            case ACTIVE -> next == BLOCKED || next == CLOSED;
            case BLOCKED -> next == ACTIVE || next == CLOSED;
            case CLOSED -> false;
        };
    }
}`,
  checks: J`String ok = "NEW>ACTIVE ACTIVE>BLOCKED ACTIVE>CLOSED BLOCKED>ACTIVE BLOCKED>CLOSED ";
for (CardStatus from : CardStatus.values()) for (CardStatus to : CardStatus.values()) {
  String k = from + ">" + to; boolean e = ok.contains(k + " ");
  Lab.check(k, e, () -> from.canMoveTo(to));
}`,
  hints: ['Use switch (this) with one case for each status.', 'case ACTIVE -> next == BLOCKED || next == CLOSED;'],
  why: 'You just coded a state transition table. The checks try all 16 combinations, including the forbidden ones, and forbidden moves are where the bugs live.' },

{ id: 'java-record', title: 'Records: data in one line', min: 4, kind: 'code',
  idea: J`Classes that only carry data need a lot of typing. A ${'`record`'} writes the constructor, the getters, ${'`equals`'}, ${'`hashCode`'} and ${'`toString`'} for you:

${'```'}
record User(String name, int age) {
    boolean isAdult() { return age >= 18; }
}
User u = new User("Ana", 30);
u.name();                          // no "get"
u.equals(new User("Ana", 30));     // true
${'```'}
A record cannot be changed after it is created. You can check values in the short constructor: ${'`User { if (age < 0) throw ...; }`'}`,
  task: J`Create a record ${'`Payment(String id, int amount, String currency)`'} with a method ${'`label()`'} that returns for example ${'`"p-1: 2500 RON"`'}.`,
  starter: J`// record Payment...`,
  solution: J`record Payment(String id, int amount, String currency) {
    String label() {
        return id + ": " + amount + " " + currency;
    }
}`,
  must: [{ re: /\brecord\s+Payment/, msg: 'Create it as a record.' }],
  checks: J`Lab.check("label", "p-1: 2500 RON", () -> new Payment("p-1", 2500, "RON").label());
Lab.check("equal by content", true, () -> new Payment("p-1", 1, "RON").equals(new Payment("p-1", 1, "RON")));
Lab.check("readable toString for free", "Payment[id=p-2, amount=5, currency=EUR]", () -> new Payment("p-2", 5, "EUR").toString());`,
  hints: ['record Payment(String id, int amount, String currency) { ... }', 'Inside the record you can use id, amount and currency directly.'],
  why: 'Records are great for test data and API responses. When an assertion fails, the message shows all the values because toString is already there.' },

{ id: 'java-equals-hash', title: 'Bug hunt: equals without hashCode', min: 6, kind: 'code', bug: true,
  idea: J`By default two objects are equal only when they are the same object. To compare by content you override ${'`equals`'}.

The rule: **if you override equals, override hashCode too.** A ${'`HashSet`'} and a ${'`HashMap`'} look at the hash code first to find the right drawer. Different hash codes: they never even call equals.

${'```'}
@Override public int hashCode() { return Objects.hash(id); }
${'```'}`,
  task: J`**Bug report NIB-290:** "The same merchant shows up twice in the list, although we use a Set." Two merchants are the same when their ${'`id`'} is the same. Fix the class. Keep it a class, not a record.`,
  starter: J`import java.util.*;

class Merchant {
    private final String id;
    private final String name;

    Merchant(String id, String name) {
        this.id = id;
        this.name = name;
    }

    @Override
    public boolean equals(Object o) {
        if (!(o instanceof Merchant other)) return false;
        return id.equals(other.id);
    }
}`,
  solution: J`import java.util.*;

class Merchant {
    private final String id;
    private final String name;

    Merchant(String id, String name) {
        this.id = id;
        this.name = name;
    }

    @Override
    public boolean equals(Object o) {
        if (!(o instanceof Merchant other)) return false;
        return id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}`,
  checks: J`Lab.check("same id, one entry in a set", 1, () -> { Set<Merchant> s = new HashSet<>(); s.add(new Merchant("m1", "Bistro")); s.add(new Merchant("m1", "Bistro Central")); return s.size(); });
Lab.check("equal objects have equal hash codes", true, () -> new Merchant("m1", "A").hashCode() == new Merchant("m1", "B").hashCode());
Lab.check("different ids stay different", 2, () -> { Set<Merchant> s = new HashSet<>(); s.add(new Merchant("m1", "A")); s.add(new Merchant("m2", "A")); return s.size(); });`,
  hints: ['Read the rule again. Which method is missing?', 'Use the same field in both methods: the id.'],
  why: '"What is the contract between equals and hashCode?" is probably the most asked Java interview question. Now you have seen the bug it prevents.' },
];
