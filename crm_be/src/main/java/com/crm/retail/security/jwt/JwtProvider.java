package com.crm.retail.security.jwt;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import java.util.UUID;
import java.util.function.Function;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class JwtProvider {

    private static final byte[] DEV_FALLBACK_SECRET = "crm-retail-dev-jwt-secret-key-32b".getBytes(StandardCharsets.UTF_8);

    private final JwtProperties jwtProperties;

    /**
     * Generate access token (JWT, HS256).
     * Claims: sub=username, userId, tokenType, jti, version=tokenVersion
     */
    public String generateAccessToken(String username, String id, Integer tokenVersion, String tokenFamily) {
        return Jwts.builder()
                .subject(username)
                .claim("userId", id)
                .claim("tokenType", "ACCESS")
                .id(UUID.randomUUID().toString())
                .claim("version", tokenVersion)
                .claim("tokenFamily", tokenFamily)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtProperties.getAccessExpiration()))
                .signWith(getSignInKey())
                .compact();
    }

    public String generateSetupToken(String username, String id, Integer tokenVersion) {
        return Jwts.builder()
                .subject(username)
                .claim("userId", id)
                .claim("tokenType", "SETUP")
                .id(UUID.randomUUID().toString())
                .claim("version", tokenVersion)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtProperties.getSetupExpiration()))
                .signWith(getSignInKey())
                .compact();
    }

    /**
     * Generate refresh token as UUID string (not JWT).
     * Used as refresh_jti in auth_sessions table.
     */
    
    public String generateRefreshToken() {
        return UUID.randomUUID().toString();
    }

    public boolean validateToken(String token) {
        try {
            return !extractExpiration(token).before(new Date());
        } catch (Exception e) {
            return false;
        }
    }

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public String extractUserId(String token) {
        return extractClaim(token, claims -> claims.get("userId", String.class));
    }

    public String extractTokenType(String token) {
        return extractClaim(token, claims -> claims.get("tokenType", String.class));
    }

    public Integer extractVersion(String token) {
        return extractClaim(token, claims -> claims.get("version", Integer.class));
    }

    @SuppressWarnings("unchecked")
    public List<String> extractRoles(String token) {
        return extractClaim(token, claims -> claims.get("roles", List.class));
    }

    public String extractTokenFamily(String token) {
        return extractClaim(token, claims -> claims.get("tokenFamily", String.class));
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = getAllClaims(token);
        return claimsResolver.apply(claims);
    }

    public long getAccessExpirationMs() {
        return jwtProperties.getAccessExpiration();
    }

    public long getRefreshExpirationMs() {
        return jwtProperties.getRefreshExpiration();
    }

    private Claims getAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSignInKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String extractJti(String token) {
        return extractClaim(token, Claims::getId);
    }

    public Date extractExpirationDate(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    private SecretKey getSignInKey() {
        String configuredSecret = jwtProperties.getSecret();
        byte[] keyBytes = StringUtils.hasText(configuredSecret)
                ? Decoders.BASE64.decode(configuredSecret)
                : DEV_FALLBACK_SECRET;
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
