package lab;

import java.time.Duration;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

class CardPage {
    private static final By BALANCE = By.cssSelector("[data-testid=balance]");
    private final WebDriver driver;
    private final WebDriverWait wait;

    CardPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(5));
    }

    String balance() {
        wait.until(ExpectedConditions.textToBePresentInElementLocated(BALANCE, "lei"));
        return driver.findElement(BALANCE).getText();
    }

    String pay(String place, int amount) {
        wait.until(ExpectedConditions.elementToBeClickable(By.linkText("Pay"))).click();
        new Select(wait.until(ExpectedConditions.elementToBeClickable(By.id("place")))).selectByVisibleText(place);
        driver.findElement(By.id("amount")).sendKeys(String.valueOf(amount));
        driver.findElement(By.id("food")).click();
        wait.until(ExpectedConditions.elementToBeClickable(By.cssSelector("form button"))).click();
        By receipt = By.cssSelector("[role=status]");
        wait.until(ExpectedConditions.textToBePresentInElementLocated(receipt, "Paid"));
        return driver.findElement(receipt).getText();
    }
}
