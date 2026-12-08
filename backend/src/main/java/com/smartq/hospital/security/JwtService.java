package com.smartq.hospital.security;

import com.smartq.hospital.model.entity.UserEntity;
import com.smartq.hospital.model.enums.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(
        @Value("${app.jwt.secret}") String secret,
        @Value("${app.jwt.expiration-ms:86400000}") long expirationMs
    ) {
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
    }

    public String generateToken(UserEntity user) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);
        String profileId = user.getLinkedProfileId() != null ? user.getLinkedProfileId() : user.getId();

        return Jwts.builder()
            .subject(user.getEmail())
            .claim("userId", user.getId())
            .claim("profileId", profileId)
            .claim("role", user.getRole().name())
            .issuedAt(now)
            .expiration(expiry)
            .signWith(signingKey)
            .compact();
    }

    public AuthenticatedUserPrincipal parseToken(String token) {
        Claims claims = Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();

        String email = claims.getSubject();
        String userId = claims.get("userId", String.class);
        String profileId = claims.get("profileId", String.class);
        Role role = Role.valueOf(claims.get("role", String.class));

        return new AuthenticatedUserPrincipal(userId, profileId, email, role);
    }
}
