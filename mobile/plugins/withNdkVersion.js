// Local config plugin with two Windows-friendly Android build tweaks:
// 1. Pin NDK to the version already installed in F:\Android\Sdk\ndk (avoids a 1GB download).
// 2. Let CMake use its default object-path shortening (hashed dirs) so long node_modules
//    paths on Windows do not exceed MAX_PATH inside Ninja builds.
const { withProjectBuildGradle, withGradleProperties } = require('expo/config-plugins');

const CMAKE_OBJECT_PATH_MAX_KEY = 'expo.android.cmakeObjectPathMax';

module.exports = function withNdkVersion(config) {
  config = withProjectBuildGradle(config, cfg => {
    if (cfg.modResults.language === 'groovy' && !cfg.modResults.contents.includes('ZTCOS_NDK_VERSION')) {
      cfg.modResults.contents = cfg.modResults.contents.replace(
        'allprojects {',
        '// ZTCOS_NDK_VERSION: use the NDK already present in F:\\Android\\Sdk\\ndk\next.ndkVersion = "28.2.13676358"\n\nallprojects {'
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

  return config;
};
