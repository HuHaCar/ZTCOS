package com.ztcos.auth;

import com.ztcos.auth.dto.LoginRequest;
import com.ztcos.auth.dto.TokenResponse;
import com.ztcos.auth.dto.UserDto;
import com.ztcos.common.ApiException;
import com.ztcos.token.RefreshToken;
import com.ztcos.token.RefreshTokenRepository;
import com.ztcos.user.AppUser;
import com.ztcos.user.AppUserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class AuthService {

    private final AppUserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final RsaKeyService rsaKeyService;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();
    private final long refreshTtlDays;

    public AuthService(
            AppUserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            RsaKeyService rsaKeyService,
            JwtService jwtService,
            PasswordEncoder passwordEncoder,
            @Value("${app.auth.refresh-token-ttl-days:2}") long refreshTtlDays) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.rsaKeyService = rsaKeyService;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.refreshTtlDays = refreshTtlDays;
    }

    @Transactional
    public TokenResponse login(LoginRequest request) {
        String password = rsaKeyService.decryptPassword(request.encryptedPassword());
        AppUser user = userRepository.findByUsername(request.username().trim())
                .orElseThrow(AuthService::invalidCredentials);
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw invalidCredentials();
        }
        if (!user.isEnabled()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "ACCOUNT_DISABLED", "账号已被禁用，请联系管理员");
        }
        return issueTokens(user);
    }

    /** Validates and rotates the refresh token: the used one is revoked and a new pair is issued. */
    @Transactional
    public TokenResponse refresh(String rawRefreshToken) {
        RefreshToken stored = refreshTokenRepository.findByTokenHash(sha256Hex(rawRefreshToken))
                .orElseThrow(AuthService::invalidRefreshToken);
        if (stored.isRevoked() || stored.getExpiresAt().isBefore(Instant.now())) {
            throw invalidRefreshToken();
        }
        AppUser user = userRepository.findById(stored.getUserId())
                .orElseThrow(AuthService::invalidRefreshToken);
        if (!user.isEnabled()) {
            stored.setRevoked(true);
            throw new ApiException(HttpStatus.FORBIDDEN, "ACCOUNT_DISABLED", "账号已被禁用，请联系管理员");
        }
        stored.setRevoked(true);
        return issueTokens(user);
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        refreshTokenRepository.findByTokenHash(sha256Hex(rawRefreshToken)).ifPresent(token -> {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
        });
    }

    public UserDto me(Long userId) {
        AppUser user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "账号不存在"));
        return UserDto.from(user);
    }

    private TokenResponse issueTokens(AppUser user) {
        String accessToken = jwtService.issue(user.getId(), user.getUsername(), user.getDisplayName());

        String rawRefreshToken = newOpaqueToken();
        Instant now = Instant.now();
        Instant refreshExpiresAt = now.plus(Duration.ofDays(refreshTtlDays));
        refreshTokenRepository.save(new RefreshToken(sha256Hex(rawRefreshToken), user.getId(), refreshExpiresAt));

        return new TokenResponse(
                "Bearer",
                accessToken,
                jwtService.getAccessTtlSeconds(),
                rawRefreshToken,
                Duration.between(now, refreshExpiresAt).toSeconds(),
                UserDto.from(user));
    }

    private String newOpaqueToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String sha256Hex(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }

    private static ApiException invalidCredentials() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "工号或密码错误");
    }

    private static ApiException invalidRefreshToken() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_REFRESH_TOKEN", "登录已过期，请重新登录");
    }
}
