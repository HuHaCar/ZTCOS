package com.ztcos.auth;

import com.ztcos.auth.dto.LoginRequest;
import com.ztcos.auth.dto.LogoutRequest;
import com.ztcos.auth.dto.PublicKeyResponse;
import com.ztcos.auth.dto.RefreshRequest;
import com.ztcos.auth.dto.TokenResponse;
import com.ztcos.auth.dto.UserDto;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final RsaKeyService rsaKeyService;

    public AuthController(AuthService authService, RsaKeyService rsaKeyService) {
        this.authService = authService;
        this.rsaKeyService = rsaKeyService;
    }

    /** Public key used by the app to encrypt the password before sending it. */
    @GetMapping("/public-key")
    public PublicKeyResponse publicKey() {
        return rsaKeyService.publicKey();
    }

    @PostMapping("/login")
    public TokenResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/refresh")
    public TokenResponse refresh(@Valid @RequestBody RefreshRequest request) {
        return authService.refresh(request.refreshToken());
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(@Valid @RequestBody LogoutRequest request) {
        authService.logout(request.refreshToken());
        return Map.of("success", true);
    }

    /** Requires a valid Bearer access token (enforced by SecurityConfig). */
    @GetMapping("/me")
    public UserDto me(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        return authService.me(userId);
    }
}
