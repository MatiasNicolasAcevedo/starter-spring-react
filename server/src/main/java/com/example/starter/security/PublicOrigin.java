package com.example.starter.security;

import java.net.URI;
import java.util.Locale;
import java.util.Set;

/** Validated public origin. Never reconstructed from an untrusted request header. */
public record PublicOrigin(URI uri) {
    private static final Set<String> LOOPBACK = Set.of("localhost", "127.0.0.1", "[::1]");

    public PublicOrigin {
        if (uri == null
                || !uri.isAbsolute()
                || uri.getHost() == null
                || uri.getRawAuthority().endsWith(":")
                || uri.getRawUserInfo() != null
                || uri.getRawQuery() != null
                || uri.getRawFragment() != null
                || (uri.getRawPath() != null && !uri.getRawPath().isEmpty())
                || uri.getPort() < -1
                || uri.getPort() == 0
                || uri.getPort() > 65535) {
            throw invalid();
        }
        String scheme = uri.getScheme().toLowerCase(Locale.ROOT);
        if (!scheme.equals("https") && !(scheme.equals("http") && isLoopback(uri))) {
            throw invalid();
        }
    }

    public static PublicOrigin parse(String value) {
        try {
            return new PublicOrigin(URI.create(value));
        } catch (RuntimeException failure) {
            // Do not include supplied configuration in startup errors.
            throw invalid();
        }
    }

    public boolean secure() {
        return "https".equalsIgnoreCase(uri.getScheme());
    }

    public boolean loopback() {
        return isLoopback(uri);
    }

    public String callback() {
        return uri.toASCIIString() + "/login/oauth2/code/google";
    }

    public boolean matches(String scheme, String host, int port) {
        int publicPort = uri.getPort() == -1 ? (secure() ? 443 : 80) : uri.getPort();
        return uri.getScheme().equalsIgnoreCase(scheme) && uri.getHost().equalsIgnoreCase(host) && publicPort == port;
    }

    private static boolean isLoopback(URI uri) {
        return LOOPBACK.contains(uri.getHost().toLowerCase(Locale.ROOT));
    }

    private static IllegalArgumentException invalid() {
        return new IllegalArgumentException(
                "APP_PUBLIC_URL must be an HTTPS origin or an HTTP loopback origin without a path");
    }
}
