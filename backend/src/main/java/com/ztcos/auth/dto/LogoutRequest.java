package com.ztcos.auth.dto;

import jakarta.validation.constraints.NotBlank;

public record LogoutRequest(
        @NotBlank(message = "缺少刷新令牌")
        String refreshToken) {
}
