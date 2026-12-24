package com.example.starter.web;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.head;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.starter.identity.IdentityService;
import com.example.starter.reference.application.ReferenceItemService;
import com.example.starter.security.SecurityConfig;
import java.net.URI;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

/** Static delivery of the SPA against src/test/resources/static, a stand-in for the Vite build. */
@ActiveProfiles("test")
@WebMvcTest
@Import(SecurityConfig.class)
class SpaConfigurationTest {
    @MockitoBean
    private ReferenceItemService referenceItems;

    @MockitoBean
    private IdentityService identityService;

    @Autowired
    private MockMvc mockMvc;

    @Test
    void rootForwardsToIndex() throws Exception {
        mockMvc.perform(get("/")).andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"/index.html", "/login", "/reference", "/una/ruta/desconocida"})
    void browserRoutesReceiveIndexWithoutLongCache(String path) throws Exception {
        mockMvc.perform(get(path))
                .andExpect(status().isOk())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("spa-de-prueba")))
                .andExpect(header().string("Cache-Control", "no-cache"));
    }

    /** Every jar carries the same file dates, so a date check would keep the previous release's page in the browser. */
    @Test
    void indexIsNeverRevalidatedByDate() throws Exception {
        mockMvc.perform(get("/reference").header("If-Modified-Since", "Fri, 01 Jan 2100 00:00:00 GMT"))
                .andExpect(status().isOk())
                .andExpect(header().doesNotExist("Last-Modified"))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("spa-de-prueba")));
    }

    @Test
    void hashedAssetsAreImmutableAndMissingFilesAreNotIndex() throws Exception {
        mockMvc.perform(get("/assets/app-abc123.js"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "max-age=31536000, public, immutable"))
                .andExpect(header().doesNotExist("Set-Cookie"));
        mockMvc.perform(get("/assets/missing.js")).andExpect(status().isNotFound());
        mockMvc.perform(get("/missing.png")).andExpect(status().isNotFound());
    }

    @ParameterizedTest
    @ValueSource(
            strings = {
                "/api",
                "/api/v1/unknown",
                "/%61pi/v1/reference-items",
                "/ap%69/v1/auth/me",
                "/v3/api-docs",
                "/v3/api-docs.yaml",
                "/swagger-ui.html",
                "/swagger-ui/index.html",
                "/webjars/x.js",
                "/actuator/env"
            })
    void reservedPrefixesNeverFallBackToTheSpa(String path) throws Exception {
        mockMvc.perform(get(URI.create(path)).with(publicOrigin())).andExpect(status().isUnauthorized());
    }

    private static RequestPostProcessor publicOrigin() {
        return request -> {
            request.setServerName("127.0.0.1");
            request.setServerPort(5173);
            return request;
        };
    }

    @Test
    void uptimeMonitorsCanProbeWithHead() throws Exception {
        mockMvc.perform(head("/")).andExpect(status().isOk());
        mockMvc.perform(head("/api/v1/auth/me").with(publicOrigin())).andExpect(status().isUnauthorized());
    }

    @Test
    void theSpaOnlyAcceptsReads() throws Exception {
        mockMvc.perform(post("/reference")).andExpect(status().isForbidden());
    }
}
