import { Platform } from 'react-native';

// 后端地址；真机调试时通过 EXPO_PUBLIC_API_BASE_URL 指定电脑局域网 IP。
// 安卓模拟器通过 10.0.2.2 访问宿主机，而不是 localhost。
const fallback = Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || fallback;
