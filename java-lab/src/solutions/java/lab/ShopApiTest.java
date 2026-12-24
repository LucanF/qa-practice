package lab;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import io.restassured.specification.RequestSpecification;
import java.util.Map;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class ShopApiTest {
    @BeforeAll
    static void setUp() {
        RestAssured.baseURI = System.getProperty("baseUrl", "http://localhost:4300") + "/api/v1";
        RestAssured.enableLoggingOfRequestAndResponseIfValidationFails();
    }

    private static RequestSpecification as(String token) {
        return given().header("Authorization", "Bearer " + token).contentType(ContentType.JSON);
    }

    @Test
    void theServerIsHealthy() {
        given().when().get("/health").then().statusCode(200).body("status", equalTo("ok"));
    }

    @Test
    void aliceCanLogIn() {
        given().contentType(ContentType.JSON).body(Map.of("email", "alice@example.com", "password", "Passw0rd!"))
            .when().post("/auth/login")
            .then().statusCode(200).body("token", not(emptyString())).body("user.role", equalTo("customer"));
    }

    @Test
    void anOrderHasTheRightTotal() {
        as("tok_alice").body(Map.of("productId", 2, "quantity", 3))
            .when().post("/orders")
            .then().statusCode(201).body("total", equalTo(28.5f));
    }

    @Test
    void aliceCannotReadBobsOrder() {
        as("tok_alice").when().get("/orders/5001").then().statusCode(403);
    }

    @Test
    void aNegativePriceIsRejected() {
        as("tok_admin").body(Map.of("name", "Free lunch", "price", -1, "category", "home", "stock", 1))
            .when().post("/products")
            .then().statusCode(422).body("details.field", hasItem("price"));
    }
}
