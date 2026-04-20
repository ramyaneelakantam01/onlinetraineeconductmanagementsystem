package com.otcomsbackend.util;

import jakarta.servlet.http.Cookie;

public final class CookieUtil {
    private CookieUtil() {
    }

    public static Cookie createHttpOnlyCookie(String name, String value, int maxAgeSeconds) {
        Cookie c = new Cookie(name, value);
        c.setHttpOnly(true);
        c.setPath("/");
        c.setMaxAge(maxAgeSeconds);
        // In production enable Secure + set SameSite via response header if needed
        // c.setSecure(true);
        return c;
    }

    public static Cookie clearCookie(String name) {
        Cookie c = new Cookie(name, null);
        c.setHttpOnly(true);
        c.setPath("/");
        c.setMaxAge(0);
        return c;
    }
}