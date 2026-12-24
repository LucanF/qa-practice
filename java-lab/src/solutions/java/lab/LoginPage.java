package lab;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

class LoginPage {
    private final WebDriver driver;

    LoginPage(WebDriver driver) {
        this.driver = driver;
    }

    CardPage logIn(String email, String pin) {
        driver.findElement(By.id("email")).sendKeys(email);
        driver.findElement(By.id("pin")).sendKeys(pin);
        driver.findElement(By.cssSelector("form button")).click();
        return new CardPage(driver);
    }
}
