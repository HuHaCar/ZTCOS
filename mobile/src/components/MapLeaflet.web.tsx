import React, { useMemo } from 'react';
import { View } from 'react-native';
import { buildMapHtml } from './mapHtml';

// Web 预览：用 iframe srcDoc 渲染同一份 Leaflet 页面，坐标来自浏览器定位。
export default function MapLeaflet({ latitude, longitude }: { latitude: number; longitude: number }) {
  const html = useMemo(() => buildMapHtml(latitude, longitude), [latitude, longitude]);
  return (
    <View style={{ flex: 1 }}>
      {React.createElement('iframe' as any, {
        srcDoc: html,
        title: 'map',
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
}
