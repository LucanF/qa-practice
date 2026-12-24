package lab;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

/** Exercise 1: unit tests. Read Wallet.java, then replace each fail(...) with a real test. */
class WalletTest {
    private final Wallet wallet = new Wallet(new BigDecimal("240.00"));

    @Test
    void aPaymentLowersTheBalance() {
        assertTrue(wallet.pay("Taco Loco", new BigDecimal("40.00")));
        fail("Check the balance and the history");
    }

    @Test
    void exactlyTheLimitIsAllowed() {
        fail("Pay 200.00. Then make this a @ParameterizedTest: 199.99, 200.00, 200.01");
    }

    @Test
    void aRefusedPaymentChangesNothing() {
        fail("Pay more than allowed. Check the result, the balance and the history");
    }

    @Test
    void invalidAmountsAreRejected() {
        fail("Use assertThrows with 0, -1 and 1.001");
    }
}
