package com.swastikinfotech.auth.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private final SecretKey key;
    private final long expirationMs;
    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-ms:86400000}") long expirationMs) {
        if(secret==null || secret.getBytes(StandardCharsets.UTF_8).length<32)
            throw new IllegalArgumentException("JWT_SECRET must contain at least 32 bytes");
        this.key=Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs=expirationMs;
    }
    public String generate(String email,String role) {
        Date now=new Date();
        return Jwts.builder().subject(email).claim("role",role).issuedAt(now)
            .expiration(new Date(now.getTime()+expirationMs)).signWith(key).compact();
    }
}
