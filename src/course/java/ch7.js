const J = String.raw;
export default [
{ id: 'junit-first', title: 'Your first JUnit test', min: 6, kind: 'tests',
  idea: J`Now you switch sides: **you write the tests**. JUnit is the standard test framework for Java.

${'```'}
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CalculatorTest {
    @Test
    void addsTwoNumbers() {
        assertEquals(5, Calculator.add(2, 3)); // expected first!
    }
}
${'```'}
Your tests run against the correct code, where they must be green. Then they run against versions with a **planted bug**, where at least one must turn red. This is called mutation testing.`,
  task: J`The code under test: ${'`static int Cashback.of(int amount)`'} returns 5% of the amount, and 0 for amounts **below 100**.

Write tests that catch both planted bugs.`,
  starter: J`import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CashbackTest {
    @Test
    void givesFivePercent() {
        assertEquals(10, Cashback.of(200));
    }

    // add a test for amounts below 100
}`,
  solution: J`import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CashbackTest {
    @Test
    void givesFivePercent() {
        assertEquals(10, Cashback.of(200));
    }

    @Test
    void nothingBelowOneHundred() {
        assertEquals(0, Cashback.of(80));
    }
}`,
  sut: J`class Cashback { static int of(int amount) {
  if (amount < 100 && Lab.bug != 1) return 0;
  return amount * (Lab.bug == 2 ? 10 : 5) / 100; } }`,
  mutants: ['Small amounts also get cashback', 'Pays 10% instead of 5%'],
  hints: ['Pick an amount below 100 where 5% would not be 0, for example 80.', 'assertEquals(0, Cashback.of(80));'],
  why: 'A test that never fails is decoration. Ask of every test: "Which bug would this catch?"' },

{ id: 'junit-boundaries', title: 'Kill the boundary bugs', min: 7, kind: 'tests',
  idea: J`A clear test has three parts, **Arrange, Act, Assert**:

${'```'}
@Test
void refusesPaymentOverTheLimit() {
    Limit limit = new Limit(40);          // Arrange
    boolean allowed = limit.allows(41);   // Act
    assertFalse(allowed);                 // Assert
}
${'```'}
The name says what should happen. When it fails in CI at night, the name is the first thing people read.`,
  task: J`Meal cards have a daily limit. ${'`new DailyLimit(40)`'} has ${'`boolean allows(int amount)`'}: true for amounts from **1 to 40**, both included.

Four bugs hide on the edges. Catch them all.`,
  starter: J`import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class DailyLimitTest {
    @Test
    void allowsANormalLunch() {
        DailyLimit limit = new DailyLimit(40);
        assertTrue(limit.allows(25));
    }
}`,
  solution: J`import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class DailyLimitTest {
    private final DailyLimit limit = new DailyLimit(40);

    @Test
    void allowsTheSmallestAmount() { assertTrue(limit.allows(1)); }

    @Test
    void refusesZero() { assertFalse(limit.allows(0)); }

    @Test
    void allowsExactlyTheLimit() { assertTrue(limit.allows(40)); }

    @Test
    void refusesOneOverTheLimit() { assertFalse(limit.allows(41)); }
}`,
  sut: J`class DailyLimit { private final int max; DailyLimit(int max) { this.max = max; }
  boolean allows(int a) { return switch (Lab.bug) {
    case 1 -> a >= 1 && a < max; case 2 -> a >= 0 && a <= max; case 3 -> a >= 1 && a <= max + 1; case 4 -> a > 1 && a <= max; default -> a >= 1 && a <= max; }; } }`,
  mutants: ['Refuses exactly the limit', 'Allows zero', 'Allows one leu over the limit', 'Refuses the smallest amount'],
  hints: ['Boundary values: just outside, on the edge, on both sides. That is 0, 1, 40, 41.', 'Four small tests are better than one big one: each failure has its own name.'],
  why: 'Four values, four bugs. The happy path test with 25 caught none of them.' },

{ id: 'junit-throws', title: 'Test that it fails correctly', min: 5, kind: 'tests',
  idea: J`Errors are behaviour too. ${'`assertThrows`'} runs a lambda, checks the exception type and returns the exception, so you can check the message:

${'```'}
var e = assertThrows(IllegalArgumentException.class,
                     () -> Pin.check("12"));
assertEquals("PIN must have 4 digits", e.getMessage());
${'```'}`,
  task: J`${'`Pin.check(String pin)`'} returns nothing for a good PIN. For anything that is not exactly 4 **digits** it throws ${'`IllegalArgumentException`'} with the message ${'`"PIN must have 4 digits"`'}. Catch the four bugs.`,
  starter: J`import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PinTest {
    @Test
    void acceptsFourDigits() {
        assertDoesNotThrow(() -> Pin.check("0420"));
    }

    // too short, too long, letters, and the message
}`,
  solution: J`import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PinTest {
    @Test
    void acceptsFourDigits() {
        assertDoesNotThrow(() -> Pin.check("0420"));
    }

    @Test
    void refusesThreeDigitsWithAClearMessage() {
        var e = assertThrows(IllegalArgumentException.class, () -> Pin.check("123"));
        assertEquals("PIN must have 4 digits", e.getMessage());
    }

    @Test
    void refusesFiveDigits() {
        assertThrows(IllegalArgumentException.class, () -> Pin.check("12345"));
    }

    @Test
    void refusesLetters() {
        assertThrows(IllegalArgumentException.class, () -> Pin.check("12a4"));
    }
}`,
  sut: J`class Pin { static void check(String p) {
  boolean len = switch (Lab.bug) { case 1 -> p.length() >= 4; case 2 -> p.length() <= 4; default -> p.length() == 4; };
  boolean digits = Lab.bug == 3 || p.chars().allMatch(c -> c >= '0' && c <= '9');
  if (!len || !digits) throw new IllegalArgumentException(Lab.bug == 4 ? "error" : "PIN must have 4 digits"); } }`,
  mutants: ['Accepts PINs that are too long', 'Accepts PINs that are too short', 'Accepts letters', 'Useless error message'],
  hints: ['One test per reason to refuse.', 'Change only one thing: "12a4" has the right length, so only the letter can be the reason.'],
  why: 'Changing one thing at a time matters. If you test with "abc", you do not know whether the length or the letters caused the refusal.' },

{ id: 'junit-setup', title: '@BeforeEach: a fresh start', min: 6, kind: 'tests',
  idea: J`Each test must work alone, in any order. JUnit creates a **new object of your test class for every test**, and runs ${'`@BeforeEach`'} before each one:

${'```'}
class WalletTest {
    private Wallet wallet;

    @BeforeEach
    void setUp() {
        wallet = new Wallet(100);
    }
}
${'```'}`,
  task: J`Test ${'`Wallet`'}: ${'`new Wallet(int balance)`'}, ${'`getBalance()`'}, ${'`boolean pay(int)`'}, ${'`void refund(int)`'}. A refused payment returns false and leaves the balance alone. Create the wallet in ${'`@BeforeEach`'}.`,
  starter: J`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class WalletTest {
    private Wallet wallet;

    @BeforeEach
    void setUp() {

    }

    @Test
    void payingLowersTheBalance() {

    }
}`,
  solution: J`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class WalletTest {
    private Wallet wallet;

    @BeforeEach
    void setUp() {
        wallet = new Wallet(100);
    }

    @Test
    void payingLowersTheBalance() {
        assertTrue(wallet.pay(30));
        assertEquals(70, wallet.getBalance());
    }

    @Test
    void refusedPaymentChangesNothing() {
        assertFalse(wallet.pay(101));
        assertEquals(100, wallet.getBalance());
    }

    @Test
    void refundRaisesTheBalance() {
        wallet.refund(20);
        assertEquals(120, wallet.getBalance());
    }
}`,
  must: [{ re: /@BeforeEach/, msg: 'Use @BeforeEach to create the wallet.' }],
  sut: J`class Wallet { private int b; Wallet(int b) { this.b = b; } int getBalance() { return b; }
  boolean pay(int a) { if (a > b) { if (Lab.bug == 1) b -= a; return Lab.bug == 2; } if (Lab.bug != 3) b -= a; return true; }
  void refund(int a) { b += Lab.bug == 4 ? -a : a; } }`,
  mutants: ['A refused payment still takes the money', 'A refused payment says it was accepted', 'An accepted payment does not lower the balance', 'A refund takes money'],
  hints: ['After a refused payment check two things: the answer (false) and the balance (still 100).', 'You need three tests: pay, refused pay, refund.'],
  why: 'Bug 1 is the nasty one: the answer looks right, but the money is gone. Always check the state after an operation, not only the answer.' },

{ id: 'junit-params', title: 'Many cases, one test', min: 7, kind: 'tests',
  idea: J`When only the data changes, use a parameterized test. Every row runs as its own test:

${'```'}
@ParameterizedTest
@CsvSource({
    "100, 5",
    "200, 10"
})
void cashback(int amount, int expected) {
    assertEquals(expected, Cashback.of(amount));
}

@ParameterizedTest
@ValueSource(strings = {"", "abc"})
void refuses(String input) { ... }
${'```'}
JUnit converts each column to the type of the parameter.`,
  task: J`${'`String DeliveryFee.zone(int km)`'}: 0 to 3 → ${'`"FREE"`'}, 4 to 10 → ${'`"NEAR"`'}, 11 to 30 → ${'`"FAR"`'}, more than 30 → ${'`"NO_DELIVERY"`'}.

Cover all the borders with **one** ${'`@ParameterizedTest`'}.`,
  starter: J`import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.*;

class DeliveryFeeTest {
    @ParameterizedTest
    @CsvSource({
        "0, FREE",
        "7, NEAR"
    })
    void zone(int km, String expected) {
        assertEquals(expected, DeliveryFee.zone(km));
    }
}`,
  solution: J`import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.*;

class DeliveryFeeTest {
    @ParameterizedTest
    @CsvSource({
        "0, FREE",
        "3, FREE",
        "4, NEAR",
        "10, NEAR",
        "11, FAR",
        "30, FAR",
        "31, NO_DELIVERY"
    })
    void zone(int km, String expected) {
        assertEquals(expected, DeliveryFee.zone(km));
    }
}`,
  must: [{ re: /@ParameterizedTest/, msg: 'Use @ParameterizedTest.' }],
  sut: J`class DeliveryFee { static String zone(int km) { int b = Lab.bug;
  if (b == 1 ? km < 3 : b == 2 ? km <= 4 : km <= 3) return "FREE";
  if (b == 3 ? km < 10 : b == 4 ? km <= 11 : km <= 10) return "NEAR";
  if (b == 5 ? km < 30 : b == 6 ? km <= 31 : km <= 30) return "FAR"; return "NO_DELIVERY"; } }`,
  mutants: ['3 km is not free', '4 km is free', '10 km is already far', '11 km is still near', '30 km is not delivered', '31 km is delivered'],
  hints: ['Each border needs two rows: the last value of one zone and the first value of the next.', 'Rows: 3, 4, 10, 11, 30, 31.'],
  why: 'The table in the test looks like the table in the specification. A Product Owner can read it and say "no, 3 km should cost money".' },

{ id: 'junit-fake', title: 'Replace the real service', min: 8, kind: 'tests',
  idea: J`${'`Shop`'} calls a payment service. In a unit test you do not want a real one: it is slow, costs money and cannot fail on demand. Because the service is an **interface**, you write a fake:

${'```'}
class FakePayments implements Payments {
    boolean answer = true;
    int calls = 0;
    public boolean charge(int amount) {
        calls++;
        return answer;
    }
}
${'```'}
A stub gives prepared answers. A mock also checks how it was called. The library **Mockito** makes both for you: ${'`when(p.charge(50)).thenReturn(true)`'}.`,
  task: J`${'```'}
interface Payments { boolean charge(int amount); }
class Shop {
    Shop(Payments payments)
    String buy(int amount) // "PAID", "DECLINED" or "INVALID"
}
${'```'}
For an amount of 0 or less, ${'`buy`'} returns ${'`"INVALID"`'} and must **not** call the payment service. Every purchase is charged exactly once, with the right amount.`,
  starter: J`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class FakePayments implements Payments {
    boolean answer = true;
    int calls = 0;
    int lastAmount = 0;

    public boolean charge(int amount) {
        calls++;
        lastAmount = amount;
        return answer;
    }
}

class ShopTest {
    private final FakePayments payments = new FakePayments();
    private final Shop shop = new Shop(payments);

    @Test
    void acceptedPayment() {
        assertEquals("PAID", shop.buy(50));
    }
}`,
  solution: J`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class FakePayments implements Payments {
    boolean answer = true;
    int calls = 0;
    int lastAmount = 0;

    public boolean charge(int amount) {
        calls++;
        lastAmount = amount;
        return answer;
    }
}

class ShopTest {
    private final FakePayments payments = new FakePayments();
    private final Shop shop = new Shop(payments);

    @Test
    void chargesOnceWithTheRightAmount() {
        assertEquals("PAID", shop.buy(50));
        assertEquals(1, payments.calls);
        assertEquals(50, payments.lastAmount);
    }

    @Test
    void declinedPayment() {
        payments.answer = false;
        assertEquals("DECLINED", shop.buy(50));
    }

    @Test
    void invalidAmountNeverReachesTheService() {
        assertEquals("INVALID", shop.buy(0));
        assertEquals(0, payments.calls);
    }
}`,
  sut: J`interface Payments { boolean charge(int amount); }
class Shop { private final Payments p; Shop(Payments p) { this.p = p; }
  String buy(int a) { if (a <= 0) { if (Lab.bug == 1) p.charge(a); return "INVALID"; }
    if (Lab.bug == 2) p.charge(a); boolean ok = p.charge(Lab.bug == 3 ? a * 100 : a); return ok || Lab.bug == 4 ? "PAID" : "DECLINED"; } }`,
  mutants: ['Charges the card for an invalid amount', 'Charges the customer twice', 'Charges 100 times too much', 'Says PAID when the payment was declined'],
  hints: ['After buy(50), check payments.calls and payments.lastAmount.', 'Set payments.answer = false to play a declined card.'],
  why: 'The double charge bug is invisible on the screen: it says PAID, everything is green. Only a check on the number of calls finds it.' },

{ id: 'junit-scenario', title: 'Mini project: test a card', min: 10, kind: 'tests',
  idea: J`Time to combine everything. Before you write code, spend one minute on a list:

1. **States** and the moves between them, including forbidden ones
2. **Boundaries** of every number
3. **What must not change** when something is refused

That list is your test design. The code is just typing.`,
  task: J`${'```'}
class MealCard {
    MealCard(int balance)            // starts ACTIVE
    String getStatus()               // "ACTIVE" or "BLOCKED"
    int getBalance()
    boolean pay(int amount, String pin)
    void unblock()
}
${'```'}
The PIN is ${'`"1234"`'}. Three wrong PINs **in a row** block the card. A correct PIN resets the counter. A blocked card refuses every payment. ${'`unblock()`'} makes it active again and resets the counter. Payments over 200 are refused (200 is fine).

Six bugs. Good luck.`,
  starter: J`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class MealCardTest {
    private MealCard card;

    @BeforeEach
    void setUp() {
        card = new MealCard(500);
    }

    private void wrongPin(int times) {
        for (int i = 0; i < times; i++) card.pay(10, "0000");
    }

    @Test
    void threeWrongPinsBlockTheCard() {
        wrongPin(3);
        assertEquals("BLOCKED", card.getStatus());
    }
}`,
  solution: J`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class MealCardTest {
    private MealCard card;

    @BeforeEach
    void setUp() {
        card = new MealCard(500);
    }

    private void wrongPin(int times) {
        for (int i = 0; i < times; i++) card.pay(10, "0000");
    }

    @Test
    void threeWrongPinsBlockTheCard() {
        wrongPin(3);
        assertEquals("BLOCKED", card.getStatus());
    }

    @Test
    void twoWrongPinsDoNotBlock() {
        wrongPin(2);
        assertEquals("ACTIVE", card.getStatus());
    }

    @Test
    void correctPinResetsTheCounter() {
        wrongPin(2);
        assertTrue(card.pay(10, "1234"));
        wrongPin(2);
        assertEquals("ACTIVE", card.getStatus());
    }

    @Test
    void blockedCardRefusesTheCorrectPin() {
        wrongPin(3);
        assertFalse(card.pay(10, "1234"));
        assertEquals(500, card.getBalance());
    }

    @Test
    void unblockResetsTheCounter() {
        wrongPin(3);
        card.unblock();
        wrongPin(1);
        assertEquals("ACTIVE", card.getStatus());
    }

    @Test
    void limitIsTwoHundred() {
        assertTrue(card.pay(200, "1234"));
        assertFalse(card.pay(201, "1234"));
        assertEquals(300, card.getBalance());
    }
}`,
  sut: J`class MealCard { private int b, wrong; private String s = "ACTIVE"; MealCard(int b) { this.b = b; }
  String getStatus() { return s; } int getBalance() { return b; }
  boolean pay(int a, String pin) {
    if (s.equals("BLOCKED") && Lab.bug != 1) return false;
    if (!pin.equals("1234")) { if (++wrong >= (Lab.bug == 2 ? 2 : 3)) s = "BLOCKED"; return false; }
    if (Lab.bug != 3) wrong = 0;
    if (a <= 0 || a > b || (Lab.bug == 4 ? a >= 200 : Lab.bug == 5 ? a > 250 : a > 200)) return false;
    b -= a; return true; }
  void unblock() { s = "ACTIVE"; if (Lab.bug != 6) wrong = 0; } }`,
  mutants: ['A blocked card can still pay', 'Two wrong PINs already block the card', 'A correct PIN does not reset the counter', '200 is refused', '201 is accepted', 'Unblock keeps the old counter'],
  hints: ['"In a row" is the key phrase: wrong, wrong, right, wrong, wrong must stay ACTIVE.', 'After unblock(), one single wrong PIN must not block the card again.', 'Check both 200 and 201.'],
  why: 'You just did state transition testing, boundary analysis and automation at once. This is a very common take-home task in interviews.' },
];
