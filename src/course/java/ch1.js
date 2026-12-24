const J = String.raw;
export default [
{ id: 'java-hello', title: 'Your first program', min: 3, kind: 'output',
  idea: J`Every Java program starts in a method called ${'`main`'}. The computer runs the lines inside it from top to bottom.

${'`System.out.println(...)`'} prints one line. Text goes between double quotes. Every statement ends with a semicolon.`,
  task: J`Nibbl is a meal card company. You just joined as a tester. Print these two lines, exactly:
${'```'}
Build 412 is ready for testing
Tester on duty: Silk
${'```'}`,
  starter: J`public class Main {
    public static void main(String[] args) {
        System.out.println("Build 412 is ready for testing");
        // print the second line here
    }
}`,
  solution: J`public class Main {
    public static void main(String[] args) {
        System.out.println("Build 412 is ready for testing");
        System.out.println("Tester on duty: Silk");
    }
}`,
  expected: 'Build 412 is ready for testing\nTester on duty: Silk',
  hints: ['Copy the first println line and change the text between the quotes.', 'Check the capital letters and the colon. The output must match exactly.'],
  why: 'Printing is the first debugging tool you will use in a failing test. Later you will swap it for a logger, but the idea is the same.' },

{ id: 'java-variables', title: 'Variables have a type', min: 4, kind: 'output',
  idea: J`In TypeScript the type is optional at run time. In Java every variable has a type, and the compiler refuses a wrong one.

- ${'`int`'} whole number, ${'`double`'} decimal number
- ${'`boolean`'} true or false
- ${'`String`'} text (capital S: it is a class)

${'```'}
int failed = 3;
String build = "412";
System.out.println("Build " + build + ": " + failed + " failed");
${'```'}`,
  task: J`A test run had 48 tests and 45 passed. Create the variables ${'`total`'} and ${'`passed`'}, **calculate** ${'`failed`'}, and print:
${'```'}
Failed: 3 of 48
Release blocked: true
${'```'}
The release is blocked when ${'`failed`'} is greater than 0.`,
  starter: J`public class Main {
    public static void main(String[] args) {
        int total = 48;
        // int passed = ...
        // int failed = ...
        // boolean blocked = ...

    }
}`,
  solution: J`public class Main {
    public static void main(String[] args) {
        int total = 48;
        int passed = 45;
        int failed = total - passed;
        boolean blocked = failed > 0;
        System.out.println("Failed: " + failed + " of " + total);
        System.out.println("Release blocked: " + blocked);
    }
}`,
  expected: 'Failed: 3 of 48\nRelease blocked: true',
  must: [{ re: /\bpassed\b/, msg: 'Create a variable called passed.' }, { re: /boolean\s+\w+\s*=/, msg: 'Store the answer in a boolean variable.' }],
  hints: ['failed is total - passed.', 'A comparison is already a boolean: boolean blocked = failed > 0;', 'Join text and values with +.'],
  why: 'A typed language catches a whole family of bugs before the test even starts. When the IDE shows red, read the message: it names the type it wanted.' },

{ id: 'java-strings', title: 'Cleaning up text', min: 5, kind: 'code',
  idea: J`A ${'`String`'} never changes. Each method gives you a **new** String, so keep the result.

${'```'}
String s = "  Ana Pop ";
s.trim();             // the result is lost!
s = s.trim();         // now s is "Ana Pop"
s.toUpperCase();      // "ANA POP"
s.replace(" ", "-");  // "Ana-Pop"
s.length();           // 7
${'```'}
A **method** takes parameters and returns a value. ${'`static String clean(String raw)`'} takes a String and returns a String.`,
  task: J`People paste ticket numbers in every shape. Finish ${'`Tickets.clean`'} so that ${'`"  nib 1042 "`'} becomes ${'`"NIB-1042"`'}: no spaces around it, upper case, and a dash instead of the space in the middle.`,
  starter: J`class Tickets {
    static String clean(String raw) {
        return raw;
    }
}`,
  solution: J`class Tickets {
    static String clean(String raw) {
        return raw.trim().toUpperCase().replace(" ", "-");
    }
}`,
  checks: J`Lab.check("clean(\"  nib 1042 \")", "NIB-1042", () -> Tickets.clean("  nib 1042 "));
Lab.check("clean(\"Nib 7\")", "NIB-7", () -> Tickets.clean("Nib 7"));
Lab.check("clean(\"NIB-88\") stays the same", "NIB-88", () -> Tickets.clean("NIB-88"));`,
  hints: ['You can chain methods: raw.trim().toUpperCase()', 'Trim first. If you replace first, the outer spaces become dashes.', 'return raw.trim().toUpperCase().replace(" ", "-");'],
  why: 'Test data from spreadsheets is full of stray spaces and mixed case. Cleaning it in one place saves you from false failures.' },

{ id: 'java-equals', title: 'The == trap', min: 4, kind: 'code', bug: true,
  idea: J`This is the most famous Java trap, and interviewers love it.

- ${'`==`'} on objects asks: is this **the same object** in memory?
- ${'`.equals()`'} asks: do they have **the same content**?

Strings are objects, so always compare them with ${'`equals`'}. Put the constant first: ${'`"ACTIVE".equals(status)`'} is safe even when status is ${'`null`'}.`,
  task: J`**Bug report NIB-203:** "Active cards are refused at the till." The method below is the cause. Fix it. It must also return ${'`false`'} for ${'`null`'}, not crash.`,
  starter: J`class CardRules {
    static boolean canPay(String status) {
        return status == "ACTIVE";
    }
}`,
  solution: J`class CardRules {
    static boolean canPay(String status) {
        return "ACTIVE".equals(status);
    }
}`,
  checks: J`Lab.check("status that came from the database", true, () -> CardRules.canPay(new String("ACTIVE")));
Lab.check("a blocked card", false, () -> CardRules.canPay(new String("BLOCKED")));
Lab.check("no status at all (null)", false, () -> CardRules.canPay(null));`,
  hints: ['Which comparison looks at content?', 'status.equals("ACTIVE") crashes when status is null. Turn it around.'],
  why: 'It "works on my machine" with a literal in a unit test and fails with a value read from a database or an API. That is why this bug reaches production.' },

{ id: 'java-if', title: 'Decisions with if', min: 5, kind: 'code',
  idea: J`${'```'}
if (amount <= 0) {
    return "invalid";
} else if (amount > limit) {
    return "over limit";
}
return "ok";
${'```'}
Java checks the conditions from top to bottom and takes the **first** one that is true. Combine conditions with ${'`&&`'} (and), ${'`||`'} (or), ${'`!`'} (not).

${'`return`'} leaves the method at once, so you often do not need ${'`else`'}.`,
  task: J`Finish ${'`Till.answer(int amount, int balance, boolean blocked)`'}. The rules, in this order:
1. blocked card: ${'`"CARD_BLOCKED"`'}
2. amount is 0 or less: ${'`"INVALID_AMOUNT"`'}
3. amount is more than the balance: ${'`"NO_FUNDS"`'}
4. otherwise: ${'`"APPROVED"`'}`,
  starter: J`class Till {
    static String answer(int amount, int balance, boolean blocked) {
        return "APPROVED";
    }
}`,
  solution: J`class Till {
    static String answer(int amount, int balance, boolean blocked) {
        if (blocked) return "CARD_BLOCKED";
        if (amount <= 0) return "INVALID_AMOUNT";
        if (amount > balance) return "NO_FUNDS";
        return "APPROVED";
    }
}`,
  checks: J`Lab.check("30 from 100", "APPROVED", () -> Till.answer(30, 100, false));
Lab.check("exactly the whole balance (boundary)", "APPROVED", () -> Till.answer(100, 100, false));
Lab.check("one more than the balance (boundary)", "NO_FUNDS", () -> Till.answer(101, 100, false));
Lab.check("zero", "INVALID_AMOUNT", () -> Till.answer(0, 100, false));
Lab.check("negative", "INVALID_AMOUNT", () -> Till.answer(-5, 100, false));
Lab.check("blocked wins over everything", "CARD_BLOCKED", () -> Till.answer(-5, 100, true));`,
  hints: ['One if per rule, in the given order.', 'Is 100 from a balance of 100 allowed? Rule 3 says "more than".'],
  why: 'The checks on the boundary (100 and 101) are the ones that find real bugs. Developers often mix up > and >=.' },

{ id: 'java-switch', title: 'switch: pick one of many', min: 4, kind: 'code',
  idea: J`When you compare one value with many options, ${'`switch`'} reads better than a ladder of ifs. The modern form returns a value and needs no ${'`break`'}:

${'```'}
String colour = switch (priority) {
    case "P1", "P2" -> "red";
    case "P3" -> "yellow";
    default -> "grey";
};
${'```'}`,
  task: J`Finish ${'`Http.family(int code)`'}. Dividing two ints drops the decimals, so ${'`404 / 100`'} is ${'`4`'}. Use that in a switch:

2 → ${'`"success"`'}, 3 → ${'`"redirect"`'}, 4 → ${'`"client error"`'}, 5 → ${'`"server error"`'}, anything else → ${'`"unknown"`'}`,
  starter: J`class Http {
    static String family(int code) {
        return switch (code / 100) {
            case 2 -> "success";
            default -> "unknown";
        };
    }
}`,
  solution: J`class Http {
    static String family(int code) {
        return switch (code / 100) {
            case 2 -> "success";
            case 3 -> "redirect";
            case 4 -> "client error";
            case 5 -> "server error";
            default -> "unknown";
        };
    }
}`,
  must: [{ re: /\bswitch\b/, msg: 'Use a switch in this mission.' }],
  checks: J`Lab.check("201", "success", () -> Http.family(201));
Lab.check("302", "redirect", () -> Http.family(302));
Lab.check("404", "client error", () -> Http.family(404));
Lab.check("503", "server error", () -> Http.family(503));
Lab.check("42", "unknown", () -> Http.family(42));`,
  hints: ['Add one case line for each number.'],
  why: '4xx means "the client sent something wrong", 5xx means "the server broke". That difference often decides who gets the bug report.' },

{ id: 'java-loops', title: 'Loops', min: 5, kind: 'code',
  idea: J`Two loops cover almost everything:

${'```'}
for (int i = 0; i < 3; i++) {   // i is 0, 1, 2
    System.out.println(i);
}

int[] times = {120, 95, 310};
for (int t : times) {           // "for each t in times"
    System.out.println(t);
}
${'```'}
To calculate a total, create the variable **before** the loop and update it **inside**.`,
  task: J`You have the response times of an API, in milliseconds. Finish both methods:
- ${'`slow(times, limit)`'} counts how many times are **over** the limit
- ${'`max(times)`'} returns the largest time (0 for an empty array)`,
  starter: J`class Timing {
    static int slow(int[] times, int limit) {
        int count = 0;
        // loop here
        return count;
    }

    static int max(int[] times) {
        return 0;
    }
}`,
  solution: J`class Timing {
    static int slow(int[] times, int limit) {
        int count = 0;
        for (int t : times) {
            if (t > limit) count++;
        }
        return count;
    }

    static int max(int[] times) {
        int max = 0;
        for (int t : times) {
            if (t > max) max = t;
        }
        return max;
    }
}`,
  checks: J`Lab.check("slow over 200", 2, () -> Timing.slow(new int[]{120, 310, 95, 201}, 200));
Lab.check("exactly 200 is not slow", 0, () -> Timing.slow(new int[]{200}, 200));
Lab.check("max", 310, () -> Timing.max(new int[]{120, 310, 95}));
Lab.check("max when the largest is last", 400, () -> Timing.max(new int[]{1, 2, 400}));
Lab.check("max of an empty array", 0, () -> Timing.max(new int[]{}));`,
  hints: ['count++ adds one.', 'For max: remember the best value so far and replace it when you see a larger one.'],
  why: 'An empty list is the test case people forget. Many production crashes are "it worked until a customer had zero orders".' },

{ id: 'java-offbyone', title: 'Bug hunt: off by one', min: 4, kind: 'code', bug: true,
  idea: J`Array positions start at **0**. An array with 5 items has the positions 0 to 4. Position 5 does not exist, and Java stops with an ${'`ArrayIndexOutOfBoundsException`'}.

${'`while`'} repeats as long as its condition is true. It is useful when you do not know the number of rounds.`,
  task: J`**Bug report NIB-219:** "The monthly report crashes, and it always misses the first day." There are **two** bugs in the loop. Find both.`,
  starter: J`class Report {
    static int total(int[] days) {
        int sum = 0;
        for (int i = 1; i <= days.length; i++) {
            sum += days[i];
        }
        return sum;
    }
}`,
  solution: J`class Report {
    static int total(int[] days) {
        int sum = 0;
        for (int i = 0; i < days.length; i++) {
            sum += days[i];
        }
        return sum;
    }
}`,
  checks: J`Lab.check("total of 10, 20, 30", 60, () -> Report.total(new int[]{10, 20, 30}));
Lab.check("one day", 7, () -> Report.total(new int[]{7}));
Lab.check("no days", 0, () -> Report.total(new int[]{}));`,
  hints: ['What is the first position in an array?', 'With 3 items, the last valid position is 2. What does <= allow?'],
  why: 'Boundary value analysis exists because of this bug. Test with 0, 1 and many items.' },
];
