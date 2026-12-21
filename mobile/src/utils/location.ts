import * as Location from 'expo-location';

export type CurrentCoords = {
  latitude: number;
  longitude: number;
};

/**
 * 申请前台定位权限并调用系统定位获取当前经纬度。
 * 安卓使用系统/高德融合定位，Web 预览使用浏览器 geolocation（需要 localhost 或 HTTPS）。
 */
export async function getCurrentCoords(): Promise<CurrentCoords> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== 'granted') {
    throw new Error('未获得定位权限，请在系统设置中允许定位后重试');
  }
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}
