import React, { useMemo } from 'react';
import { WebView } from 'react-native-webview';
import { buildMapHtml } from './mapHtml';

// 安卓/iOS：在 WebView 中加载 Leaflet + 高德瓦片地图，坐标来自 expo-location。
export default function MapLeaflet({ latitude, longitude }: { latitude: number; longitude: number }) {
  const html = useMemo(() => buildMapHtml(latitude, longitude), [latitude, longitude]);
  return (
    <WebView
      source={{ html }}
      style={{ flex: 1 }}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      scrollEnabled={false}
    />
  );
}
