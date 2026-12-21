import { LEAFLET_CSS, LEAFLET_JS } from '../map/leafletSource';

/**
 * 生成内置离线 Leaflet 地图页面：
 * - 使用高德栅格瓦片（无需 Key），国内网络可显示中文地图
 * - 中心点、Marker 和 500m 电子围栏圆圈使用 expo-location 获取到的真实坐标
 * - 有意忽略地图点击事件，坐标只由定位结果决定
 */
export function buildMapHtml(latitude: number, longitude: number): string {
  const safeLat = Number.isFinite(latitude) ? latitude : 0;
  const safeLng = Number.isFinite(longitude) ? longitude : 0;
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<style>${LEAFLET_CSS}
html, body, #map { height: 100%; width: 100%; margin: 0; padding: 0; background: #edf1f7; }
.leaflet-control-attribution { font-size: 9px; }
</style>
<script>${LEAFLET_JS.replace(/<\/script/gi, '<\\/script')}</script>
</head>
<body>
<div id="map"></div>
<script>
  var CURRENT = [${safeLat}, ${safeLng}];
  var map = L.map('map', { zoomControl: false, attributionControl: true }).setView(CURRENT, 16);
  L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
    subdomains: ['1', '2', '3', '4'],
    maxZoom: 18,
    attribution: '&copy; 高德地图'
  }).addTo(map);
  L.circle(CURRENT, { radius: 500, color: '#2E7BF6', weight: 2, fillColor: '#2E7BF6', fillOpacity: 0.14 }).addTo(map);
  L.circleMarker(CURRENT, { radius: 10, color: '#FFFFFF', weight: 3, fillColor: '#F0483E', fillOpacity: 1 }).addTo(map);
  // 有意忽略地图点击：当前位置只来自系统定位，不调用逆地理编码接口。
  map.on('click', function () {});
</script>
</body>
</html>`;
}
