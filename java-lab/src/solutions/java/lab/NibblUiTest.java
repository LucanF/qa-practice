package lab;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

class NibblUiTest {
    private WebDriver driver;

    @BeforeEach
    void open() {
        var options = new ChromeOptions();
        if (!Boolean.getBoolean("headed")) options.addArguments("--headless=new");
        driver = new ChromeDriver(options);
        driver.get(System.getProperty("baseUrl", "http://localhost:4300") + "/nibbl/index.html" + System.getProperty("bug", ""));
    }

    @AfterEach
    void close() {
        driver.quit();
    }

    @Test
    void anaLogsInAndSeesHerBalance() {
        assertEquals("240 lei", new LoginPage(driver).logIn("ana@nibbl.test", "1234").balance());
    }

    @Test
    void aPaymentShowsAReceipt() {
        var card = new LoginPage(driver).logIn("ana@nibbl.test", "1234");
        assertEquals("Paid 30 lei at Taco Loco", card.pay("Taco Loco", 30));
    }
}
