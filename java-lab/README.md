# java-lab

The same skills as in the course, this time as a real project: Maven, an IDE, real JUnit 5, REST Assured and Selenium.

**You need:** JDK 21, Maven, Chrome. An IDE such as IntelliJ IDEA Community makes it easier.

1. In the main folder, start the practice server and leave it running: `npm run lab:server`
2. Open `java-lab` in the IDE, or run `mvn test` in this folder.
3. Everything with `fail(...)` is your job. Go in this order: `WalletTest`, `ShopApiTest`, `NibblUiTest`.

| Command (in `java-lab`) | What it does |
| --- | --- |
| `mvn test -Dtest=WalletTest` | one class |
| `mvn test -Dtest=NibblUiTest -Dheaded=true` | watch the browser |
| `mvn test -Dtest=NibblUiTest "-Dbug=?bug=wrong-receipt"` | switch on a planted bug: does your test catch it? |
| `mvn test -Psolutions` | run the sample answers in `src/solutions` |

Finished? Break `Wallet.java` on purpose (`>` to `>=`) and see which test turns red.
