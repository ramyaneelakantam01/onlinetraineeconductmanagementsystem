package com.otcomsbackend.security;

import com.otcomsbackend.util.CookieUtil;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@RequiredArgsConstructor
@Slf4j
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserDetailsServiceImpl userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest req,
            HttpServletResponse res,
            FilterChain chain)
            throws ServletException, IOException {

        try {
            String token = resolveTokenFromCookie(req);

            if (StringUtils.hasText(token) && jwtUtil.isTokenValid(token)) {

                // -------- Extract userId --------
                Claims claims = jwtUtil.getAllClaims(token);
                Long userId = claims.get("userId", Long.class);
                req.setAttribute("authenticatedUserId", userId);

                // -------- Attach Spring Security user --------
                String email = jwtUtil.getEmailFromToken(token);
                UserDetails userDetails = userDetailsService.loadUserByUsername(email);

                UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities());

                SecurityContextHolder.getContext().setAuthentication(auth);
            }

        } catch (Exception ex) {
            log.debug("JWT processing failed: {}", ex.getMessage());
            res.addCookie(CookieUtil.clearCookie("OTC_JWT"));
        }

        chain.doFilter(req, res);
    }

    private String resolveTokenFromCookie(HttpServletRequest req) {
        if (req.getCookies() == null)
            return null;

        for (Cookie c : req.getCookies()) {
            if ("OTC_JWT".equals(c.getName())) {
                return c.getValue();
            }
        }
        return null;
    }
}