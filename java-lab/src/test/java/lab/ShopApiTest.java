package lab;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.fail;

import io.restassured.RestAssured;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/** Exercise 2: API tests against ShopLite. Start the server first: npm run lab:server */
class ShopApiTest {
    @BeforeAll
    static void setUp() {
        RestAssured.baseURI = System.getProperty("baseUrl", "http://localhost:4300") + "/api/v1";
        RestAssured.enableLoggingOfRequestAndResponseIfValidationFails();
    }

    @Test
    void theServerIsHealthy() { // done for you
        given().when().get("/health").then().statusCode(200).body("status", equalTo("ok"));
    }

    @Test
    void aliceCanLogIn() {
        fail("POST /auth/login with alice@example.com and Passw0rd! Check the token and the role 'customer'");
    }

    @Test
    void anOrderHasTheRightTotal() {
        fail("As Alice (Bearer tok_alice): POST /orders with productId 2 and quantity 3. Expect 201 and the total 28.5");
    }

    @Test
    void aliceCannotReadBobsOrder() {
        fail("Order 5001 belongs to Bob. Which status should Alice get?");
    }

    @Test
    void aNegativePriceIsRejected() {
        fail("As admin (tok_admin): POST /products with price -1. Expect 422 and the field 'price' in details");
    }
}
