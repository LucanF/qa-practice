const J = String.raw;
export default [
{ id: 'java-throw', title: 'Say no with an exception', min: 5, kind: 'code',
  idea: J`When a method cannot do its job, it throws an exception. The normal flow stops, and the caller must deal with it.

${'```'}
if (age < 0) {
    throw new IllegalArgumentException("age must be 0 or more, was " + age);
}
${'```'}
Two you will use a lot: ${'`IllegalArgumentException`'} (bad input) and ${'`IllegalStateException`'} (right input, wrong moment). Put the bad value in the message: the person who reads the log will thank you.`,
  task: J`Finish ${'`TopUp.check(int amount)`'}. Allowed: 10 to 500, both included. Otherwise throw an ${'`IllegalArgumentException`'} with the message ${'`"amount must be 10-500, was X"`'} (X is the value). If the amount is fine, return it.`,
  starter: J`class TopUp {
    static int check(int amount) {
        return amount;
    }
}`,
  solution: J`class TopUp {
    static int check(int amount) {
        if (amount < 10 || amount > 500) {
            throw new IllegalArgumentException("amount must be 10-500, was " + amount);
        }
        return amount;
    }
}`,
  checks: J`Lab.check("10 is allowed", 10, () -> TopUp.check(10));
Lab.check("500 is allowed", 500, () -> TopUp.check(500));
Lab.checkThrows("9 is refused", IllegalArgumentException.class, "was 9", () -> TopUp.check(9));
Lab.checkThrows("501 is refused", IllegalArgumentException.class, "was 501", () -> TopUp.check(501));
Lab.checkThrows("-1 is refused", IllegalArgumentException.class, "amount must be 10-500, was -1", () -> TopUp.check(-1));`,
  hints: ['"Below 10 or above 500": use ||.', 'throw new IllegalArgumentException("..." + amount);'],
  why: '9, 10, 500, 501. These four values are boundary value analysis. You will see them in every payments specification.' },

{ id: 'java-try', title: 'try, catch, finally', min: 5, kind: 'code',
  idea: J`${'```'}
try {
    int n = Integer.parseInt(text);
} catch (NumberFormatException e) {
    System.out.println("Not a number: " + e.getMessage());
} finally {
    // runs always, with or without an error
}
${'```'}
Catch the **specific** exception you expect. An empty ${'`catch (Exception e) {}`'} hides real problems, and a test that hides problems is worse than no test.`,
  task: J`Finish ${'`Amounts.sum(List<String> values)`'}: add up the numbers and **ignore** the values that are not numbers. Finish ${'`Amounts.invalid(values)`'}: return the ones that are not numbers.`,
  starter: J`import java.util.*;

class Amounts {
    static int sum(List<String> values) {
        int total = 0;
        for (String v : values) {
            total += Integer.parseInt(v);
        }
        return total;
    }

    static List<String> invalid(List<String> values) {
        return new ArrayList<>();
    }
}`,
  solution: J`import java.util.*;

class Amounts {
    static int sum(List<String> values) {
        int total = 0;
        for (String v : values) {
            try {
                total += Integer.parseInt(v);
            } catch (NumberFormatException e) {
                // not a number: reported by invalid()
            }
        }
        return total;
    }

    static List<String> invalid(List<String> values) {
        List<String> bad = new ArrayList<>();
        for (String v : values) {
            try {
                Integer.parseInt(v);
            } catch (NumberFormatException e) {
                bad.add(v);
            }
        }
        return bad;
    }
}`,
  checks: J`Lab.check("sum skips text", 30, () -> Amounts.sum(List.of("10", "abc", "20")));
Lab.check("sum skips an empty value", 5, () -> Amounts.sum(List.of("", "5")));
Lab.check("invalid lists the bad ones", List.of("abc", "1.5"), () -> Amounts.invalid(List.of("10", "abc", "1.5")));
Lab.check("nothing invalid", List.of(), () -> Amounts.invalid(List.of("1", "2")));`,
  mustNot: [{ re: /catch\s*\(\s*(Exception|Throwable)\b/, msg: 'Catch NumberFormatException, not every exception.' }],
  hints: ['The try goes inside the loop, so one bad value does not stop the rest.', 'In invalid(), the interesting work happens in the catch block.'],
  why: 'When you review test code, look for empty catch blocks first. That is where failures go to hide.' },

{ id: 'java-custom-exception', title: 'Your own exception', min: 5, kind: 'code',
  idea: J`A custom exception gives a problem a name, and it can carry data.

${'```'}
class CardBlockedException extends RuntimeException {
    CardBlockedException(String cardId) {
        super("Card " + cardId + " is blocked");
    }
}
${'```'}
- ${'`extends RuntimeException`'}: **unchecked**, callers may ignore it
- ${'`extends Exception`'}: **checked**, the compiler forces callers to catch it or declare ${'`throws`'}`,
  task: J`Create ${'`NoFundsException`'} (unchecked) with a constructor ${'`(int missing)`'}, the message ${'`"Missing 25 lei"`'} and a method ${'`getMissing()`'}. Then make ${'`Account.pay`'} throw it when there is not enough money.`,
  starter: J`// class NoFundsException ...

class Account {
    private int balance;
    Account(int balance) { this.balance = balance; }
    int getBalance() { return balance; }

    void pay(int amount) {
        balance -= amount;
    }
}`,
  solution: J`class NoFundsException extends RuntimeException {
    private final int missing;

    NoFundsException(int missing) {
        super("Missing " + missing + " lei");
        this.missing = missing;
    }

    int getMissing() { return missing; }
}

class Account {
    private int balance;
    Account(int balance) { this.balance = balance; }
    int getBalance() { return balance; }

    void pay(int amount) {
        if (amount > balance) throw new NoFundsException(amount - balance);
        balance -= amount;
    }
}`,
  checks: J`Lab.checkThrows("pay 125 with a balance of 100", NoFundsException.class, "Missing 25 lei", () -> { new Account(100).pay(125); return null; });
Lab.check("getMissing()", 25, () -> { try { new Account(100).pay(125); return -1; } catch (NoFundsException e) { return e.getMissing(); } });
Lab.check("it is unchecked", true, () -> (Object) new NoFundsException(1) instanceof RuntimeException);
Lab.check("a normal payment works", 40, () -> { Account a = new Account(100); a.pay(60); return a.getBalance(); });`,
  hints: ['super(...) sets the message.', 'Save missing in a field so getMissing() can return it.', 'missing = amount - balance'],
  why: 'Checked or unchecked is a favourite interview question. Short answer: checked exceptions are part of the method signature, unchecked ones usually mean a bug or bad input.' },

{ id: 'java-resources', title: 'Always close what you open', min: 5, kind: 'output',
  idea: J`Files, database connections and browsers must be closed, even when something fails. ${'`try`'} with brackets does it for you:

${'```'}
try (Connection c = open()) {
    c.query();
}   // c.close() runs here, always
${'```'}
It works with everything that implements ${'`AutoCloseable`'}, and it closes **before** the catch block runs.`,
  task: J`Change ${'`main`'} to use try-with-resources and catch the ${'`IllegalStateException`'}, so the output is:
${'```'}
open browser
click pay
close browser
Test failed: button not found
${'```'}`,
  starter: J`class Browser implements AutoCloseable {
    Browser() { System.out.println("open browser"); }

    void click(String what) {
        System.out.println("click " + what);
        throw new IllegalStateException("button not found");
    }

    @Override
    public void close() { System.out.println("close browser"); }
}

public class Main {
    public static void main(String[] args) {
        Browser b = new Browser();
        b.click("pay");
        b.close();
    }
}`,
  solution: J`class Browser implements AutoCloseable {
    Browser() { System.out.println("open browser"); }

    void click(String what) {
        System.out.println("click " + what);
        throw new IllegalStateException("button not found");
    }

    @Override
    public void close() { System.out.println("close browser"); }
}

public class Main {
    public static void main(String[] args) {
        try (Browser b = new Browser()) {
            b.click("pay");
        } catch (IllegalStateException e) {
            System.out.println("Test failed: " + e.getMessage());
        }
    }
}`,
  expected: 'open browser\nclick pay\nclose browser\nTest failed: button not found',
  must: [{ re: /try\s*\(/, msg: 'Use try ( ... ) with the browser in the brackets.' }],
  hints: ['try (Browser b = new Browser()) { ... }', 'e.getMessage() gives you "button not found".'],
  why: 'Forgotten browsers fill the memory of a CI machine until every build is slow. Closing in the right place fixes "CI is slow on Fridays".' },

{ id: 'java-null', title: 'null and Optional', min: 6, kind: 'code',
  idea: J`${'`null`'} means "there is nothing here". Calling a method on it throws a ${'`NullPointerException`'}, the most common Java crash.

${'`Optional`'} says honestly that a result may be missing:

${'```'}
Optional<String> name = find(7);
name.isPresent();
name.orElse("unknown");
name.map(String::toUpperCase).orElse("-");
Optional.of("x"); Optional.empty(); Optional.ofNullable(maybeNull);
${'```'}
(In this browser engine a NullPointerException stops the program at once and cannot be caught. In normal Java it can.)`,
  task: J`${'`Directory.find`'} returns null for unknown ids. Change it to return an ${'`Optional<String>`'}. Then write ${'`Directory.greeting(id)`'}: ${'`"Hello, Ana"`'}, or ${'`"Hello, guest"`'} when there is nobody.`,
  starter: J`import java.util.*;

class Directory {
    private static final Map<Integer, String> USERS = Map.of(1, "Ana", 2, "Bob");

    static String find(int id) {
        return USERS.get(id);
    }

    static String greeting(int id) {
        return "Hello, " + find(id).trim();
    }
}`,
  solution: J`import java.util.*;

class Directory {
    private static final Map<Integer, String> USERS = Map.of(1, "Ana", 2, "Bob");

    static Optional<String> find(int id) {
        return Optional.ofNullable(USERS.get(id));
    }

    static String greeting(int id) {
        return "Hello, " + find(id).orElse("guest");
    }
}`,
  checks: J`Lab.check("find(1)", java.util.Optional.of("Ana"), () -> Directory.find(1));
Lab.check("find(99) is empty", java.util.Optional.empty(), () -> Directory.find(99));
Lab.check("greeting for Ana", "Hello, Ana", () -> Directory.greeting(1));
Lab.check("greeting for nobody", "Hello, guest", () -> Directory.greeting(99));`,
  hints: ['Change the return type to Optional<String>.', 'Optional.ofNullable(value) gives an empty Optional when value is null.', 'find(id).orElse("guest")'],
  why: 'When you test an API, always ask what happens for an id that does not exist. The answer should be a 404, not a 500 caused by a NullPointerException.' },

{ id: 'java-stacktrace', title: 'Read a stack trace', min: 5, kind: 'code', bug: true,
  idea: J`A stack trace looks scary but it answers three questions:

${'```'}
java.lang.IllegalStateException: no price for item 'soup'   <- WHAT
    at Menu.priceOf(Menu.java:14)                           <- WHERE it broke
    at Order.total(Order.java:9)                            <- who called it
    at OrderTest.addsTwoItems(OrderTest.java:22)            <- where it began
${'```'}
Read the first line, then go down to the first line that is **your** code. If you see ${'`Caused by:`'}, the last one is usually the real reason.`,
  task: J`The checks fail with the trace above, for an order with ${'`"Soup"`'} and ${'`"soup "`'}. The menu itself is right. Fix ${'`Menu.priceOf`'} so upper case and extra spaces do not matter. Unknown items must **still** throw.`,
  starter: J`import java.util.*;

class Menu {
    private static final Map<String, Integer> PRICES = Map.of("soup", 18, "salad", 24);

    static int priceOf(String item) {
        Integer price = PRICES.get(item);
        if (price == null) throw new IllegalStateException("no price for item '" + item + "'");
        return price;
    }
}

class Order {
    static int total(List<String> items) {
        int sum = 0;
        for (String i : items) sum += Menu.priceOf(i);
        return sum;
    }
}`,
  solution: J`import java.util.*;

class Menu {
    private static final Map<String, Integer> PRICES = Map.of("soup", 18, "salad", 24);

    static int priceOf(String item) {
        Integer price = PRICES.get(item.trim().toLowerCase());
        if (price == null) throw new IllegalStateException("no price for item '" + item + "'");
        return price;
    }
}

class Order {
    static int total(List<String> items) {
        int sum = 0;
        for (String i : items) sum += Menu.priceOf(i);
        return sum;
    }
}`,
  checks: J`Lab.check("Soup and 'soup '", 36, () -> Order.total(java.util.List.of("Soup", "soup ")));
Lab.check("SALAD", 24, () -> Order.total(java.util.List.of("SALAD")));
Lab.checkThrows("unknown item still throws", IllegalStateException.class, "no price for item 'pizza'", () -> Order.total(java.util.List.of("pizza")));`,
  hints: ['The trace points at Menu.priceOf. What exactly is looked up in the map?', 'Clean the text before the lookup: trim().toLowerCase()'],
  why: 'Paste the first line and the first line of your own code into the bug report, and attach the full trace. That saves the developer ten minutes.' },
];
