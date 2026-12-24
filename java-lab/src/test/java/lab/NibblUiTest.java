package lab;

import static org.junit.jupiter.api.Assertions.*;

import java.time.Duration;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.WebDriverWait;

/** Exercise 3: a UI test with Selenium. Needs Chrome and the server: npm run lab:server */
class NibblUiTest {
    private WebDriver driver;
    private WebDriverWait wait;

    @BeforeEach
    void open() {
        var options = new ChromeOptions();
        if (!Boolean.getBoolean("headed")) options.addArguments("--headless=new");
        driver = new ChromeDriver(options);
        wait = new WebDriverWait(driver, Duration.ofSeconds(5));
        driver.get(System.getProperty("baseUrl", "http://localhost:4300") + "/nibbl/index.html" + System.getProperty("bug", ""));
    }

    @AfterEach
    void close() {
        driver.quit();
    }

    @Test
    void anaLogsInAndSeesHerBalance() {
        driver.findElement(By.id("email")).sendKeys("ana@nibbl.test");
        fail("Fill in the PIN 1234 and log in. Wait until the balance is no longer '…'. Then check it");
    }

    @Test
    void aPaymentShowsAReceipt() {
        fail("Move the login into a page object. Then pay 30 lei at Taco Loco and check the receipt");
    }
}
