package com.ztcos.auth.dto;

public record PublicKeyResponse(String keyId, String algorithm, String publicKey) {
}
