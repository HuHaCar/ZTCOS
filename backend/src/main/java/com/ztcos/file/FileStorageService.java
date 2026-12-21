package com.ztcos.file;

import com.ztcos.common.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** 将上传图片保存到本地磁盘（目录组织方式与 OrderCenter 的 uploads 一致）。 */
@Service
public class FileStorageService {

    private static final long MAX_SIZE = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_EXT = Set.of("jpg", "jpeg", "png");

    private final Path root;

    public FileStorageService(@Value("${app.upload-dir:../uploads}") String uploadDir) {
        this.root = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
        } catch (IOException ex) {
            throw new IllegalStateException("Cannot create upload directory: " + root, ex);
        }
    }

    public Path getRoot() {
        return root;
    }

    public Map<String, Object> store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "请选择要上传的文件");
        }
        if (file.getSize() > MAX_SIZE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "单张图片不能超过 5MB");
        }
        String original = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        String ext = "";
        int dot = original.lastIndexOf('.');
        if (dot >= 0) {
            ext = original.substring(dot + 1).toLowerCase();
        }
        if (!ALLOWED_EXT.contains(ext)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "仅支持 jpg/png 图片");
        }
        String contentType = file.getContentType();
        if (contentType != null && !contentType.startsWith("image/") && !"application/octet-stream".equals(contentType)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "仅支持 jpg/png 图片");
        }
        // 按 uploads/yyyy/MM/<uuid>.<ext> 保存，避免重名并便于按月份维护。
        String datePath = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy/MM"));
        String storedName = UUID.randomUUID().toString().replace("-", "") + "." + ext;
        Path dir = root.resolve(datePath);
        try {
            Files.createDirectories(dir);
            Path target = dir.resolve(storedName).normalize();
            // 防御性校验：确保写入路径始终位于配置的上传根目录内。
            if (!target.startsWith(root)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "非法路径");
            }
            file.transferTo(target.toFile());
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "UPLOAD_FAILED", "文件保存失败，请稍后重试");
        }
        String url = "/uploads/" + datePath + "/" + storedName;
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("url", url);
        result.put("fileName", original);
        result.put("size", file.getSize());
        return result;
    }
}
