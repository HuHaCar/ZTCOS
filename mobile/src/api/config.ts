import { Platform } from 'react-native';

// 后端地址：
// - 开发环境（debug）：安卓模拟器通过 10.0.2.2 访问宿主机，Web 用 localhost；
// - 生产/Release 包：默认访问已部署的服务器 IP，可用 EXPO_PUBLIC_API_BASE_URL 覆盖。
const devFallback = Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';
const prodFallback = 'http://106.53.67.252:801';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || (__DEV__ ? devFallback : prodFallback);
