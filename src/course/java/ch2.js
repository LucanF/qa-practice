const J = String.raw;
export default [
{ id: 'java-int-division', title: 'The missing percent', min: 4, kind: 'code', bug: true,
  idea: J`Dividing two ${'`int`'} values gives an ${'`int`'}. The decimals are **cut**, not rounded: ${'`45 / 48`'} is ${'`0`'}.

If one side is a ${'`double`'}, the result is a double: ${'`45 * 100.0 / 48`'} is ${'`93.75`'}. You can also convert (cast) a value: ${'`(double) passed / total`'}.`,
  task: J`**Bug report NIB-230:** "The dashboard shows a pass rate of 0% although most tests passed." Fix ${'`rate`'} so 45 of 48 gives ${'`93.75`'}. When ${'`total`'} is 0, return ${'`0.0`'}.`,
  starter: J`class PassRate {
    static double rate(int passed, int total) {
        return passed / total * 100;
    }
}`,
  solution: J`class PassRate {
    static double rate(int passed, int total) {
        if (total == 0) return 0.0;
        return passed * 100.0 / total;
    }
}`,
  checks: J`Lab.check("45 of 48", 93.75, () -> PassRate.rate(45, 48));
Lab.check("all passed", 100.0, () -> PassRate.rate(10, 10));
Lab.check("none passed", 0.0, () -> PassRate.rate(0, 5));
Lab.check("no tests at all", 0.0, () -> PassRate.rate(0, 0));`,
  hints: ['Make one of the numbers a double before you divide.', 'passed * 100.0 / total'],
  why: 'The suspicious thing about this bug: 10 of 10 gives 100%, so a lazy test passes. Always pick test data that needs decimals.' },

{ id: 'java-overflow', title: 'When int is too small', min: 4, kind: 'code', bug: true,
  idea: J`An ${'`int`'} holds at most **2,147,483,647**. One more and it silently jumps to a negative number. There is no error.

${'`long`'} holds values up to about 9 quintillion. Write long numbers with an L: ${'`5_000_000_000L`'}. The underscores only help you read.

Watch out: ${'`int * int`'} is calculated as an int **first**, even if you store it in a long.`,
  task: J`**Bug report NIB-241:** "The yearly total for our largest client is negative." Amounts are in bani (1 leu = 100 bani). Fix the method.`,
  starter: J`class Yearly {
    static long total(int employees, int baniPerDay, int days) {
        return employees * baniPerDay * days;
    }
}`,
  solution: J`class Yearly {
    static long total(int employees, int baniPerDay, int days) {
        return (long) employees * baniPerDay * days;
    }
}`,
  checks: J`Lab.check("small client", 88000L, () -> Yearly.total(1, 4000, 22));
Lab.check("large client", 5000000000L, () -> Yearly.total(5000, 4000, 250));`,
  hints: ['The return type is already long. The problem is in the calculation.', 'Convert the first number: (long) employees * ...'],
  why: 'Test with the largest real customer, not only with "Test User 1". Overflow only shows up with volume.' },

{ id: 'java-bigdecimal', title: 'Money needs BigDecimal', min: 6, kind: 'code',
  idea: J`${'`0.1 + 0.2`'} is ${'`0.30000000000000004`'} with ${'`double`'}. That is not acceptable for money. Java has ${'`BigDecimal`'}:

${'```'}
import java.math.BigDecimal;

BigDecimal price = new BigDecimal("19.99"); // a String!
BigDecimal two = price.multiply(new BigDecimal("2"));
price.add(two);        // +
price.subtract(two);   // -
price.compareTo(two);  // negative, 0 or positive
${'```'}
Like String, it never changes. Use the returned value. Compare with ${'`compareTo`'}, because ${'`equals`'} says that 1.0 and 1.00 are different.`,
  task: J`Finish ${'`Basket.total(BigDecimal price, int quantity, BigDecimal discount)`'}: price × quantity − discount. The total can never go below zero; return ${'`BigDecimal.ZERO`'} in that case.`,
  starter: J`import java.math.BigDecimal;

class Basket {
    static BigDecimal total(BigDecimal price, int quantity, BigDecimal discount) {
        return price;
    }
}`,
  solution: J`import java.math.BigDecimal;

class Basket {
    static BigDecimal total(BigDecimal price, int quantity, BigDecimal discount) {
        BigDecimal result = price.multiply(new BigDecimal(quantity)).subtract(discount);
        if (result.compareTo(BigDecimal.ZERO) < 0) return BigDecimal.ZERO;
        return result;
    }
}`,
  mustNot: [{ re: /\bdouble\b|doubleValue/, msg: 'No double here. Keep everything in BigDecimal.' }],
  checks: J`Lab.check("3 x 19.99 - 5.00", new BigDecimal("54.97"), () -> Basket.total(new BigDecimal("19.99"), 3, new BigDecimal("5.00")));
Lab.check("0.10 x 3 is exactly 0.30", new BigDecimal("0.30"), () -> Basket.total(new BigDecimal("0.10"), 3, BigDecimal.ZERO));
Lab.check("discount larger than the total", BigDecimal.ZERO, () -> Basket.total(new BigDecimal("10.00"), 1, new BigDecimal("25.00")));`,
  hints: ['new BigDecimal(quantity) turns the int into a BigDecimal.', 'result.compareTo(BigDecimal.ZERO) < 0 means "result is below zero".'],
  why: 'In a payments company this is daily life. In code review, a double that holds money is a finding on its own.' },

{ id: 'java-rounding', title: 'Rounding is a requirement', min: 5, kind: 'code',
  idea: J`Dividing a BigDecimal can give endless decimals, so you must say how to round:

${'```'}
BigDecimal part = total.divide(new BigDecimal("3"), 2, RoundingMode.HALF_UP);
BigDecimal two  = value.setScale(2, RoundingMode.HALF_UP);
${'```'}
The 2 is the number of decimals. ${'`HALF_UP`'} is what you learned at school: 2.345 → 2.35. ${'`HALF_EVEN`'} (banker's rounding) gives 2.34. Both are "correct", so the specification has to choose.`,
  task: J`A merchant pays a fee of a given percent. Finish ${'`Fee.of(amount, percent)`'}: amount × percent / 100, with 2 decimals, HALF_UP.`,
  starter: J`import java.math.BigDecimal;
import java.math.RoundingMode;

class Fee {
    static BigDecimal of(BigDecimal amount, BigDecimal percent) {
        return BigDecimal.ZERO;
    }
}`,
  solution: J`import java.math.BigDecimal;
import java.math.RoundingMode;

class Fee {
    static BigDecimal of(BigDecimal amount, BigDecimal percent) {
        return amount.multiply(percent).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
    }
}`,
  checks: J`Lab.check("1.5% of 200.00", "3.00", () -> Fee.of(new BigDecimal("200.00"), new BigDecimal("1.5")).toString());
Lab.check("1.5% of 33.00 = 0.495, rounds up", "0.50", () -> Fee.of(new BigDecimal("33.00"), new BigDecimal("1.5")).toString());
Lab.check("exactly half: 0.125 rounds up", "0.13", () -> Fee.of(new BigDecimal("12.50"), new BigDecimal("1")).toString());
Lab.check("just under half", "0.12", () -> Fee.of(new BigDecimal("12.40"), new BigDecimal("1")).toString());`,
  hints: ['Multiply first, divide last.', 'divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP)'],
  why: 'A good question in refinement: "How do we round, and at which step?" Rounding every line and rounding the total give different sums.' },
];
