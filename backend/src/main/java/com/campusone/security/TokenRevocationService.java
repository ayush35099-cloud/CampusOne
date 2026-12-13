package com.campusone.security;

import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TokenRevocationService {

    private final Map<String, Long> revokedTokens = new ConcurrentHashMap<>();

    public void revoke(String token, Date expiration) {
        if (token == null || token.isBlank() || expiration == null) return;
        revokedTokens.put(token, expiration.getTime());
        pruneExpired();
    }

    public boolean isRevoked(String token) {
        Long exp = revokedTokens.get(token);
        if (exp == null) return false;
        if (exp < System.currentTimeMillis()) {
            revokedTokens.remove(token);
            return false;
        }
        return true;
    }

    private void pruneExpired() {
        long now = System.currentTimeMillis();
        revokedTokens.entrySet().removeIf(e -> e.getValue() < now);
    }
}
