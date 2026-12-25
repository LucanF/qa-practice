// The levels of "Bug Defense": every @Test is a gate on the road to production.
// sut: the program under test. Lab.bug === 0 is the good release, 1 and up are the broken ones, in the order of `bugs`.
// bugs: { name, hurts }: what is wrong, and what a customer says when it gets through.
// good: the lane of the good release. par: with how many test runs it can be done.
const J = String.raw;
const test = (name, body) => `    @Test
    void ${name}() {
${body.split('\n').map((l) => `        ${l}`).join('\n')}
    }`;
const file = (...parts) => `class ShopTest {\n${parts.join('\n\n')}\n}`;

export const LEVELS = [
  {
    id: 'defense-1', title: 'The first gate', idea: 'what a test is', learn: '#/java/junit-first', par: 2, good: 1,
    brief: 'Three releases want to go live. They look the same, but two of them are broken. Your tests are the gates. **Stop the broken ones, and let the good one through.**',
    rule: 'One coffee costs 8 lei.', api: ['Shop.price(int cups)'],
    sut: J`class Shop { static int price(int cups) { return Lab.bug == 1 ? 8 : Lab.bug == 2 ? cups * 8 + 1 : cups * 8; } }`,
    bugs: [{ name: 'Every order costs 8 lei', hurts: 'Ten coffees for 8 lei! Thank you!' }, { name: 'One leu too much', hurts: 'Why do I pay 9 lei?' }],
    starter: file(test('oneCup', 'assertEquals(8, Shop.price(1));')),
    solution: file(test('oneCup', 'assertEquals(8, Shop.price(1));'), test('threeCups', 'assertEquals(24, Shop.price(3));')),
    hints: ['Press Run first. One broken release gets through. For one cup, its answer is right!', 'Write a second test, with another number of cups. Copy the first one, and change the name, the cups and the price.'],
  },
  {
    id: 'defense-2', title: 'On the line', idea: 'boundary values', learn: '#/java/junit-boundaries', par: 2, good: 3,
    brief: 'Most bugs live **exactly on the line**. Test the last value on one side and the first value on the other side.',
    rule: 'Delivery costs 10 lei. From 50 lei on, it is free.', api: ['Shop.delivery(int total)'],
    sut: J`class Shop { static int delivery(int total) { return switch (Lab.bug) { case 1 -> total > 50 ? 0 : 10; case 2 -> total >= 49 ? 0 : 10; case 3 -> 10; case 4 -> 0; default -> total >= 50 ? 0 : 10; }; } }`,
    bugs: [{ name: 'Exactly 50 is not free', hurts: 'I bought for 50 lei. Where is my free delivery?' }, { name: '49 is already free', hurts: 'The boss: why do we lose money?' }, { name: 'Never free', hurts: 'I bought for 200 lei!' }, { name: 'Always free', hurts: 'The boss: who pays the driver?' }],
    starter: file(test('smallOrder', 'assertEquals(10, Shop.delivery(20));'), test('largeOrder', 'assertEquals(0, Shop.delivery(90));')),
    solution: file(test('justBelow', 'assertEquals(10, Shop.delivery(49));'), test('exactlyOnTheLine', 'assertEquals(0, Shop.delivery(50));')),
    hints: ['20 and 90 are far away from the line. Which two numbers stand next to it?', 'Change 20 to 49, and 90 to 50. Two tests are enough for four bugs.'],
  },
  {
    id: 'defense-3', title: 'The false alarm', idea: 'reading the rule', learn: '#/code/code-errors', par: 3, good: 0,
    brief: 'One of these tests is **wrong**: it stops the good release. That is a false alarm, and it costs a day of work. Read the rule, and repair the test.',
    rule: 'Friends share a bill. Each one pays the same, in whole lei, rounded up, so that there is always enough money.', api: ['Shop.share(int bill, int friends)'],
    sut: J`class Shop { static int share(int bill, int friends) { return switch (Lab.bug) { case 1 -> bill / friends; case 2 -> bill / friends + 1; case 3 -> bill; default -> (bill + friends - 1) / friends; }; } }`,
    bugs: [{ name: 'Rounds down', hurts: 'The waiter: one leu is missing.' }, { name: 'Always one leu more', hurts: '30 lei for 3 people is 11 each?' }, { name: 'Everybody pays everything', hurts: 'We paid the bill three times!' }],
    starter: file(test('nothingLeftOver', 'assertEquals(10, Shop.share(30, 3));'), test('oneLeuLeftOver', 'assertEquals(10, Shop.share(31, 3));')),
    solution: file(test('nothingLeftOver', 'assertEquals(10, Shop.share(30, 3));'), test('oneLeuLeftOver', 'assertEquals(11, Shop.share(31, 3));')),
    hints: ['31 lei, 3 friends. If each one pays 10, how much is on the table?', 'It is only 30, so one leu is missing. Rounded up, each one pays 11.'],
  },
  {
    id: 'defense-4', title: 'Two lines', idea: 'both ends of a range', learn: '#/code/code-logic', par: 4, good: 2,
    brief: 'A range has **two** lines, so there are four numbers to test. `assertTrue` wants a yes, `assertFalse` wants a no.',
    rule: 'The scooter is for people from 16 to 70 years, both included.', api: ['Shop.mayRide(int age)'],
    sut: J`class Shop { static boolean mayRide(int age) { return switch (Lab.bug) { case 1 -> age > 16 && age <= 70; case 2 -> age >= 15 && age <= 70; case 3 -> age >= 16 && age < 70; case 4 -> age >= 16 && age <= 71; case 5 -> age >= 16; default -> age >= 16 && age <= 70; }; } }`,
    bugs: [{ name: '16 is refused', hurts: 'It is my birthday, and it says no!' }, { name: '15 may ride', hurts: 'A mother calls. She is not happy.' }, { name: '70 is refused', hurts: 'I am 70, and I can ride!' }, { name: '71 may ride', hurts: 'The insurance does not pay.' }, { name: 'No upper line at all', hurts: 'Somebody is 200 years old in our app.' }],
    starter: file(test('adult', 'assertTrue(Shop.mayRide(30));'), test('child', 'assertFalse(Shop.mayRide(8));')),
    solution: file(test('firstYear', 'assertTrue(Shop.mayRide(16));'), test('tooYoung', 'assertFalse(Shop.mayRide(15));'), test('lastYear', 'assertTrue(Shop.mayRide(70));'), test('tooOld', 'assertFalse(Shop.mayRide(71));')),
    hints: ['At the lower line stand 15 and 16. Who may ride, and who may not?', 'At the upper line stand 70 and 71. That makes four tests, and no more.'],
  },
  {
    id: 'defense-5', title: 'One gate, many keys', idea: '@ParameterizedTest', learn: '#/java/junit-params', par: 6, good: 4,
    brief: 'The same test with other numbers? Write it **once**, and give it a list. Every line in `@CsvSource` becomes its own gate.',
    rule: 'A parcel up to 2 kg costs 10 lei, up to 5 kg 15 lei, up to 20 kg 30 lei. Heavier ones are not accepted: the price is -1.', api: ['Shop.parcel(int kg)'],
    sut: J`class Shop { static int parcel(int kg) { int b = Lab.bug; if (b == 1 ? kg < 2 : kg <= 2) return 10; if (b == 2 ? kg < 5 : b == 3 ? kg <= 6 : kg <= 5) return b == 6 ? 16 : 15; if (b == 4 ? kg < 20 : b == 5 ? true : kg <= 20) return 30; return -1; } }`,
    bugs: [{ name: '2 kg costs 15 lei', hurts: 'It is 2 kg, not more!' }, { name: '5 kg costs 30 lei', hurts: 'My parcel costs twice as much.' }, { name: '6 kg costs 15 lei', hurts: 'The boss: we lose 15 lei each time.' }, { name: '20 kg is refused', hurts: 'The page says up to 20!' }, { name: 'Everything is accepted', hurts: 'Somebody sends a piano for 30 lei.' }, { name: '16 lei instead of 15', hurts: 'One leu too much. Again.' }],
    starter: J`class ShopTest {
    @ParameterizedTest
    @CsvSource({
        "1, 10",
        "4, 15",
        "10, 30"
    })
    void price(int kg, int lei) {
        assertEquals(lei, Shop.parcel(kg));
    }
}`,
    solution: J`class ShopTest {
    @ParameterizedTest
    @CsvSource({
        "2, 10",
        "5, 15",
        "6, 30",
        "20, 30",
        "21, -1"
    })
    void price(int kg, int lei) {
        assertEquals(lei, Shop.parcel(kg));
    }
}`,
    hints: ['Look for the lines in the rule: 2, 5 and 20.', 'Take the number on the line, and the next one: 2, 3, 5, 6, 20, 21. The price for 21 is -1.'],
  },
  {
    id: 'defense-6', title: 'It must say no', idea: 'assertThrows', learn: '#/java/junit-throws', par: 5, good: 2,
    brief: 'Good programs refuse nonsense **loudly**. `assertThrows` is happy only if the program throws that error.',
    rule: 'withdraw gives back the new balance. An amount of 0 or less, or more than the balance, throws an IllegalArgumentException. You may take everything.', api: ['Shop.withdraw(int balance, int amount)'],
    sut: J`class Shop { static int withdraw(int balance, int amount) { int b = Lab.bug;
  if (b == 1 ? amount < 0 : b == 2 ? amount == 0 : amount <= 0) throw new IllegalArgumentException("amount");
  if (b == 3 ? false : b == 4 ? amount >= balance : amount > balance) throw new IllegalArgumentException("balance");
  return b == 5 ? balance : balance - amount; } }`,
    bugs: [{ name: '0 lei is accepted', hurts: 'A receipt for 0 lei. Very useful.' }, { name: 'A negative amount is accepted', hurts: 'I took out -500 and now I am rich!' }, { name: 'More than the balance is accepted', hurts: 'The bank is missing a million.' }, { name: 'You cannot take everything', hurts: 'It is my money! All of it!' }, { name: 'The balance does not change', hurts: 'Free money machine in Cluj!' }],
    starter: file(test('takesMoney', 'assertEquals(70, Shop.withdraw(100, 30));'), test('refusesTooMuch', 'assertThrows(IllegalArgumentException.class,\n    () -> Shop.withdraw(100, 500));')),
    solution: file(test('takesEverything', 'assertEquals(0, Shop.withdraw(100, 100));'), test('refusesTooMuch', 'assertThrows(IllegalArgumentException.class,\n    () -> Shop.withdraw(100, 101));'), test('refusesZero', 'assertThrows(IllegalArgumentException.class,\n    () -> Shop.withdraw(100, 0));'), test('refusesNegative', 'assertThrows(IllegalArgumentException.class,\n    () -> Shop.withdraw(100, -1));')),
    hints: ['Copy `refusesTooMuch` for the amount 0, and once more for -1.', 'One bug refuses the whole balance. Take 100 out of 100, and 0 must be left.'],
  },
  {
    id: 'defense-7', title: 'A fresh start', idea: '@BeforeEach', learn: '#/java/junit-setup', par: 3, good: 5,
    brief: 'This one has a **memory**. `@BeforeEach` runs before every test, so each test starts with a new, empty basket.',
    rule: 'add puts something in, total adds up all prices, count says how many things there are, clear makes the basket empty.', api: ['basket.add(String name, int price)', 'basket.total()', 'basket.count()', 'basket.clear()'],
    sut: J`class Basket { private int sum = 0, n = 0;
  void add(String name, int price) { sum = Lab.bug == 1 ? price : sum + price; n = Lab.bug == 2 ? 1 : n + 1; }
  int total() { return Lab.bug == 5 && n > 1 ? sum - 1 : sum; } int count() { return n; }
  void clear() { if (Lab.bug != 3) sum = 0; if (Lab.bug != 4) n = 0; } }`,
    bugs: [{ name: 'Only the last price counts', hurts: 'A TV and a pen for 3 lei!' }, { name: 'The count stays at 1', hurts: 'Where are my other things?' }, { name: 'clear keeps the total', hurts: 'My basket is empty, and I pay 40 lei.' }, { name: 'clear keeps the count', hurts: 'It says 2 things. I see nothing.' }, { name: 'A secret discount for two things', hurts: 'The boss: who gave them one leu?' }],
    starter: J`class BasketTest {
    Basket basket;

    @BeforeEach
    void setUp() {
        basket = new Basket();
    }

    @Test
    void addsOneThing() {
        basket.add("Tea", 7);
        assertEquals(7, basket.total());
        assertEquals(1, basket.count());
    }
}`,
    solution: J`class BasketTest {
    Basket basket;

    @BeforeEach
    void setUp() {
        basket = new Basket();
    }

    @Test
    void addsTwoThings() {
        basket.add("Tea", 7);
        basket.add("Cake", 14);
        assertEquals(21, basket.total());
        assertEquals(2, basket.count());
    }

    @Test
    void clearsEverything() {
        basket.add("Tea", 7);
        basket.clear();
        assertEquals(0, basket.total());
        assertEquals(0, basket.count());
    }
}`,
    hints: ['One thing in the basket hides a lot. Add two things, and look at `total()` and `count()`.', 'Now a second test: add something, `clear()`, and both numbers must be 0.'],
  },
  {
    id: 'defense-8', title: 'The last release', idea: 'everything together', learn: '#/java/junit-scenario', par: 5, good: 3,
    brief: 'It is Friday, 17:00, and eight releases want to go live. Only one is good. Find a test for every sentence of the rule.',
    rule: 'login says true for the right PIN, 1234. After 3 wrong PINs in a row the card is locked, and then even the right PIN says false. A right PIN sets the counter back to 0. unlock opens the card again, with a counter of 0.', api: ['card.login(String pin)', 'card.isLocked()', 'card.unlock()'],
    sut: J`class Card { private int wrong = 0; private boolean locked = false;
  boolean login(String pin) { int b = Lab.bug;
    if (locked && b != 1) return false;
    if (pin.equals("1234")) { if (b != 2) wrong = 0; return true; }
    wrong++; if (wrong >= (b == 3 ? 2 : b == 4 ? 4 : 3) && b != 5) locked = true;
    return b == 6; }
  boolean isLocked() { return locked; }
  void unlock() { locked = false; if (Lab.bug != 7) wrong = 0; } }`,
    bugs: [{ name: 'A locked card still accepts the PIN', hurts: 'A thief guessed it. On try 9,000.' }, { name: 'A right PIN does not reset the counter', hurts: 'My card is locked every week!' }, { name: 'Locked after 2 wrong PINs', hurts: 'I made two typing mistakes!' }, { name: 'Locked after 4 wrong PINs', hurts: 'The auditor writes a long letter.' }, { name: 'Never locked', hurts: 'A robot tries all 10,000 PINs.' }, { name: 'A wrong PIN says true', hurts: 'My brother opened my account.' }, { name: 'unlock keeps the old counter', hurts: 'I unlocked it, and it locked again.' }],
    starter: J`class CardTest {
    Card card;

    @BeforeEach
    void setUp() {
        card = new Card();
    }

    // Types a wrong PIN as often as you want.
    void wrongPin(int times) {
        for (int i = 0; i < times; i++) {
            card.login("0000");
        }
    }

    @Test
    void rightPin() {
        assertTrue(card.login("1234"));
    }

    @Test
    void lockedAfterThree() {
        wrongPin(3);
        assertTrue(card.isLocked());
    }
}`,
    solution: J`class CardTest {
    Card card;

    @BeforeEach
    void setUp() {
        card = new Card();
    }

    // Types a wrong PIN as often as you want.
    void wrongPin(int times) {
        for (int i = 0; i < times; i++) {
            card.login("0000");
        }
    }

    @Test
    void wrongPinSaysNo() {
        assertFalse(card.login("0000"));
    }

    @Test
    void lockedAfterThree() {
        wrongPin(3);
        assertTrue(card.isLocked());
        assertFalse(card.login("1234"));
    }

    @Test
    void rightPinResetsTheCounter() {
        wrongPin(2);
        assertTrue(card.login("1234"));
        wrongPin(2);
        assertFalse(card.isLocked());
    }

    @Test
    void unlockStartsAgain() {
        wrongPin(3);
        card.unlock();
        wrongPin(2);
        assertFalse(card.isLocked());
    }
}`,
    hints: ['After three wrong PINs, try the right one. What must the card say?', 'Two wrong, one right, two wrong: is the card locked? It must not be.', 'The same idea for `unlock()`: three wrong, unlock, two wrong. And one test for a single wrong PIN.'],
  },
];

export const GAME = { id: 'defense', name: 'Bug Defense', icon: '🚧', href: '#/defense', say: 'JUnit. Your tests are the gates, and the bugs are coming.' };
