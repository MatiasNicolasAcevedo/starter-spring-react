package com.example.starter.security;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.starter.TestcontainersConfiguration;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Real servlet container: its error dispatch crosses the security chain and must keep the original status. */
@ActiveProfiles("test")
@Import({TestcontainersConfiguration.class, ErrorDispatchIT.Failing.class})
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ErrorDispatchIT {
    @LocalServerPort
    private int port;

    @Test
    void anUnhandledFailureIsA500WithoutInternalDetails() throws Exception {
        var response = get("/failing");
        assertThat(response.statusCode()).isEqualTo(500);
        assertThat(response.body()).doesNotContain("detalle interno", "IllegalStateException", "trace");
    }

    @Test
    void aUrlRejectedByTheFirewallIsA400() throws Exception {
        assertThat(get("/api//v1/auth/me").statusCode()).isEqualTo(400);
    }

    @Test
    void theErrorPathStaysClosedToDirectRequests() throws Exception {
        assertThat(get("/error").statusCode()).isNotIn(200, 500);
    }

    private HttpResponse<String> get(String path) throws Exception {
        return HttpClient.newHttpClient()
                .send(
                        HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                                .build(),
                        HttpResponse.BodyHandlers.ofString());
    }

    @TestConfiguration(proxyBeanMethods = false)
    @RestController
    static class Failing {
        @GetMapping("/failing")
        String fail() {
            throw new IllegalStateException("detalle interno");
        }
    }
}
