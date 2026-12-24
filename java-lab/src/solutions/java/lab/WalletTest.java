package lab;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class WalletTest {
    private final Wallet wallet = new Wallet(new BigDecimal("240.00"));

    @Test
    void aPaymentLowersTheBalance() {
        assertTrue(wallet.pay("Taco Loco", new BigDecimal("40.00")));
        assertEquals(new BigDecimal("200.00"), wallet.balance());
        assertEquals(List.of("Taco Loco: 40.00"), wallet.history());
    }

    @ParameterizedTest(name = "{0} lei allowed: {1}")
    @CsvSource({"199.99, true", "200.00, true", "200.01, false"})
    void theLimitIs200(BigDecimal amount, boolean allowed) {
        assertEquals(allowed, wallet.pay("Zama", amount));
    }

    @Test
    void aRefusedPaymentChangesNothing() {
        assertFalse(wallet.pay("Zama", new BigDecimal("200.01")));
        assertEquals(new BigDecimal("240.00"), wallet.balance());
        assertTrue(wallet.history().isEmpty());
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "-1", "1.001"})
    void invalidAmountsAreRejected(String amount) {
        var error = assertThrows(IllegalArgumentException.class, () -> wallet.pay("Zama", new BigDecimal(amount)));
        assertTrue(error.getMessage().contains(amount));
    }
}
