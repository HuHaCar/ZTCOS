package com.ztcos.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ztcos.auth.dto.PublicKeyResponse;
import com.ztcos.common.ApiException;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.OAEPParameterSpec;
import javax.crypto.spec.PSource;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.MGF1ParameterSpec;
import java.util.Base64;
import java.util.UUID;

/**
 * Holds the login RSA key pair. The client encrypts {password, ts} with RSA-OAEP-SHA256,
 * which limits password exposure even if a proxy/log layer sees the request body.
 * Note: TLS is still required; this is an extra application-layer safeguard.
 */
@Service
public class RsaKeyService {

    private static final String ALGORITHM = "RSA-OAEP-256";

    private final ObjectMapper objectMapper;
    private final long toleranceSeconds;

    private KeyPair keyPair;
    private String keyId;
    private String publicKeyPem;

    public RsaKeyService(
            ObjectMapper objectMapper,
            @Value("${app.auth.encrypted-payload-tolerance-seconds:300}") long toleranceSeconds) {
        this.objectMapper = objectMapper;
        this.toleranceSeconds = toleranceSeconds;
    }

    @PostConstruct
    void init() throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        this.keyPair = generator.generateKeyPair();
        this.keyId = UUID.randomUUID().toString();
        this.publicKeyPem = toPem((RSAPublicKey) keyPair.getPublic());
    }

    public PublicKeyResponse publicKey() {
        return new PublicKeyResponse(keyId, ALGORITHM, publicKeyPem);
    }

    /** Decrypts and validates the login payload; returns the plaintext password. */
    public String decryptPassword(String encryptedPasswordBase64) {
        try {
            byte[] cipherBytes = Base64.getDecoder().decode(encryptedPasswordBase64);
            Cipher cipher = Cipher.getInstance("RSA/ECB/OAEPPadding");
            // Explicit SHA-256 for both OAEP digest and MGF1 to match node-forge on the client.
            OAEPParameterSpec spec = new OAEPParameterSpec(
                    "SHA-256", "MGF1", MGF1ParameterSpec.SHA256, PSource.PSpecified.DEFAULT);
            cipher.init(Cipher.DECRYPT_MODE, keyPair.getPrivate(), spec);
            String json = new String(cipher.doFinal(cipherBytes), StandardCharsets.UTF_8);

            JsonNode node = objectMapper.readTree(json);
            String password = node.path("password").asText(null);
            long ts = node.path("ts").asLong(0);
            long skew = Math.abs(System.currentTimeMillis() - ts);
            if (password == null || skew > toleranceSeconds * 1000L) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_LOGIN_PAYLOAD", "登录信息无效或已过期，请重试");
            }
            return password;
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_LOGIN_PAYLOAD", "登录信息无效或已过期，请重试");
        }
    }

    private static String toPem(RSAPublicKey publicKey) {
        String base64 = Base64.getMimeEncoder(64, "\n".getBytes(StandardCharsets.US_ASCII))
                .encodeToString(publicKey.getEncoded());
        return "-----BEGIN PUBLIC KEY-----\n" + base64 + "\n-----END PUBLIC KEY-----";
    }
}
