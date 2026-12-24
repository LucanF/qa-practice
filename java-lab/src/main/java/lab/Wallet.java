package lab;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/** A meal card. Rules: amounts are above 0 with at most two decimals, and one payment is at most 200.00 lei. */
public class Wallet {
    public static final BigDecimal LIMIT = new BigDecimal("200.00");

    private BigDecimal balance;
    private final List<String> history = new ArrayList<>();

    public Wallet(BigDecimal balance) {
        this.balance = check(balance);
    }

    /** Returns false, and changes nothing, when the limit or the balance is too low. */
    public boolean pay(String place, BigDecimal amount) {
        check(amount);
        if (amount.compareTo(LIMIT) > 0 || amount.compareTo(balance) > 0) return false;
        balance = balance.subtract(amount);
        history.add(place + ": " + amount);
        return true;
    }

    public BigDecimal balance() {
        return balance;
    }

    public List<String> history() {
        return List.copyOf(history);
    }

    private static BigDecimal check(BigDecimal amount) {
        if (amount == null || amount.signum() <= 0 || amount.scale() > 2) throw new IllegalArgumentException("Invalid amount: " + amount);
        return amount;
    }
}
