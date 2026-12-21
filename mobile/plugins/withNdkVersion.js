// 本地 config plugin，集中处理 Android 构建相关配置：
// 1. 固定使用本机 F:\Android\Sdk\ndk 下已安装的 NDK，避免 Gradle 再下载约 1GB 的 NDK；
// 2. 让 CMake 使用默认的短路径（哈希目录），防止 Windows 下过长的 node_modules 路径触发 MAX_PATH 限制；
// 3. 允许 Release 包使用 HTTP 明文访问 IP 部署的后端（因此只适合内网/自用测试，正式上线建议 HTTPS）。
const { withProjectBuildGradle, withGradleProperties, withAndroidManifest } = require('expo/config-plugins');

const CMAKE_OBJECT_PATH_MAX_KEY = 'expo.android.cmakeObjectPathMax';

module.exports = function withNdkVersion(config) {
  config = withProjectBuildGradle(config, cfg => {
    if (cfg.modResults.language === 'groovy' && !cfg.modResults.contents.includes('ZTCOS_NDK_VERSION')) {
      cfg.modResults.contents = cfg.modResults.contents.replace(
        'allprojects {',
        '// ZTCOS_NDK_VERSION：使用本机已安装的 NDK 版本\next.ndkVersion = "28.2.13676358"\n\nallprojects {'
      );
    }
    return cfg;
  });

  config = withGradleProperties(config, cfg => {
    cfg.modResults = cfg.modResults.filter(
      p => !(p.type === 'property' && p.key === CMAKE_OBJECT_PATH_MAX_KEY)
    );
    cfg.modResults.push({ type: 'property', key: CMAKE_OBJECT_PATH_MAX_KEY, value: '0' });
    return cfg;
  });

  // 在主 Manifest 的 application 上开启明文 HTTP，Release 包访问 http://服务器IP 接口时需要。
  config = withAndroidManifest(config, cfg => {
    const application = cfg.modResults.manifest.application && cfg.modResults.manifest.application[0];
    if (application) {
      application.$ = application.$ || {};
      application.$['android:usesCleartextTraffic'] = 'true';
    }
    return cfg;
  });

  return config;
};
