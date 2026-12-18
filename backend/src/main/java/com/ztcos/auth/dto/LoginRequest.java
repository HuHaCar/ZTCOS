package com.ztcos.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank(message = "请输入工号或手机号")
        @Size(max = 64, message = "账号长度不能超过 64 位")
        String username,
        @NotBlank(message = "请输入密码")
        String encryptedPassword) {
}
