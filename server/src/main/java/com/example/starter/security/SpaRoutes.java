package com.example.starter.security;

import java.util.stream.Stream;
import org.springframework.http.HttpMethod;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.AndRequestMatcher;
import org.springframework.security.web.util.matcher.NegatedRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;

/**
 * Splits the single public origin (ADR 0004): reserved prefixes belong to the server and stay denied unless
 * SecurityConfig opens them; every other path belongs to the browser router and may only read static files.
 * PathPattern matching decodes like Spring MVC does, so an encoded prefix cannot slip through as a browser route.
 */
final class SpaRoutes {
    static final RequestMatcher ACTUATOR = PathPatternRequestMatcher.pathPattern("/actuator/**");

    static final RequestMatcher ASSETS = PathPatternRequestMatcher.pathPattern("/assets/**");

    static final RequestMatcher RESERVED = new OrRequestMatcher(Stream.of(
                    "/api/**",
                    "/oauth2/**",
                    "/login/oauth2/**",
                    "/logout/**",
                    "/actuator/**",
                    "/error/**",
                    "/v3/**",
                    "/swagger-ui/**",
                    "/swagger-ui.html",
                    "/webjars/**")
            .<RequestMatcher>map(PathPatternRequestMatcher::pathPattern)
            .toList());

    static final RequestMatcher READS = new AndRequestMatcher(
            new OrRequestMatcher(
                    PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/**"),
                    PathPatternRequestMatcher.pathPattern(HttpMethod.HEAD, "/**")),
            new NegatedRequestMatcher(RESERVED));

    private SpaRoutes() {}
}
