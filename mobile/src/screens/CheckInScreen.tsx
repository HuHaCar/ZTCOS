import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { ClipboardIcon, MapPinSmall } from '../components/CosIcons';
import { ScreenHeader, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

/** Lightweight stylised map used in the demo (no native map SDK needed). */
function MapIllustration() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice">
      <Rect x="0" y="0" width="360" height="300" fill="#F3EFE0" />
      {/* Green blocks */}
      <Rect x="0" y="0" width="120" height="96" fill="#DCE9CF" />
      <Rect x="230" y="0" width="130" height="70" fill="#DCE9CF" />
      <Rect x="0" y="210" width="90" height="90" fill="#DCE9CF" />
      <Rect x="250" y="210" width="110" height="90" fill="#E3EED8" />
      {/* River */}
      <Path d="M300 0c-12 60-46 90-58 150s-8 100-20 150h44c10-54 4-96 16-150s44-88 54-150h-36z" fill="#B9DDF5" />
      {/* Roads */}
      <Path d="M0 110L360 96" stroke="#FFFFFF" strokeWidth="14" />
      <Path d="M0 110L360 96" stroke="#D8D3C1" strokeWidth="1.5" />
      <Path d="M96 0L120 300" stroke="#FFFFFF" strokeWidth="12" />
      <Path d="M96 0L120 300" stroke="#D8D3C1" strokeWidth="1.5" />
      <Path d="M190 0L182 300" stroke="#FFFFFF" strokeWidth="10" />
      <Path d="M0 210L360 202" stroke="#FFFFFF" strokeWidth="16" />
      <Path d="M0 210L360 202" stroke="#D8D3C1" strokeWidth="1.5" />
      <Path d="M240 0L268 300" stroke="#F7E8B8" strokeWidth="8" />
      {/* Labels */}
      <SvgText x="18" y="26" fontSize="8" fill="#7B7F88">Yihaiyun Peak Co., Ltd</SvgText>
      <SvgText x="18" y="38" fontSize="8" fill="#7B7F88">意海云峰科技有限公司</SvgText>
      <SvgText x="8" y="62" fontSize="8" fill="#6D717A">Yuanchuang Information</SvgText>
      <SvgText x="8" y="74" fontSize="8" fill="#6D717A">远创信息神舟电脑大厦</SvgText>
      <SvgText x="128" y="78" fontSize="8.5" fill="#50545C">Hasee Computer Mansion</SvgText>
      <SvgText x="128" y="90" fontSize="8.5" fill="#50545C">神舟电脑大厦</SvgText>
      <SvgText x="145" y="170" fontSize="8" fill="#6A6E77">Shenzhen Lanfu Technology Co., Ltd.</SvgText>
      <SvgText x="140" y="182" fontSize="8" fill="#6A6E77">深圳揽富科技有限责任公司</SvgText>
      <SvgText x="196" y="244" fontSize="8.5" fill="#565A63">Guangshen Driving School</SvgText>
      <SvgText x="190" y="255" fontSize="8.5" fill="#565A63">广深驾校黄金山训练场</SvgText>
      <Line x1="302" y1="20" x2="322" y2="288" stroke="#FFFFFF" strokeWidth="2" />
      <SvgText x="296" y="190" fontSize="7.5" fill="#7A7E87" transform="rotate(-78 296 190)">Jintian Avenue</SvgText>
      <SvgText x="152" y="289" fontSize="8.5" fill="#555962">Bei'er Road</SvgText>
      <Line x1="0" y1="282" x2="360" y2="272" stroke="#FFFFFF" strokeWidth="8" />
      {/* Geofence circle (500m) */}
      <Circle cx="170" cy="150" r="92" fill="rgba(66,150,245,0.22)" stroke="#4A9AF5" strokeWidth="1.6" />
      {/* Location pin */}
      <Circle cx="170" cy="150" r="17" fill="rgba(255,255,255,0.85)" />
      <Path d="M170 128c-8.6 0-15.5 6.8-15.5 15.3 0 11.2 15.5 27 15.5 27s15.5-15.8 15.5-27c0-8.5-6.9-15.3-15.5-15.3z" fill="#F0483E" />
      <Circle cx="170" cy="143" r="5.5" fill="#FFFFFF" />
      {/* Parking icons */}
      <Circle cx="48" cy="44" r="7" fill="#4A87D8" />
      <SvgText x="48" y="47" fontSize="8" fontWeight="700" fill="#FFFFFF" textAnchor="middle">P</SvgText>
      <Circle cx="212" cy="140" r="7" fill="#4A87D8" />
      <SvgText x="212" y="143" fontSize="8" fontWeight="700" fill="#FFFFFF" textAnchor="middle">P</SvgText>
      {/* Watermark */}
      {[0, 1, 2, 3].map(i => (
        <SvgText
          key={i}
          x={10 + i * 90}
          y={120 + i * 20}
          fontSize="11"
          fill="rgba(120,120,120,0.16)"
          transform={`rotate(-28 ${10 + i * 90} ${120 + i * 20})`}>
          陶渊明 7056
        </SvgText>
      ))}
      <Ellipse cx="170" cy="170" rx="150" ry="130" fill="none" />
    </Svg>
  );
}

export default function CheckInScreen() {
  const { pop } = useNav();
  const { nearby, checkedIn, checkIn } = useAppData();
  const { show } = useToast();

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader
        title="签到"
        onBack={pop}
        right={
          <TouchableOpacity hitSlop={10} onPress={() => show('签到记录：今日已签到 ' + Object.keys(checkedIn).length + ' 家（演示）')}>
            <ClipboardIcon size={22} color="#7F8490" />
          </TouchableOpacity>
        }
      />
      <View style={styles.mapWrap}>
        <MapIllustration />
      </View>
      <View style={styles.sheet}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>仅展示范围500m内的客户</Text>
          <TouchableOpacity hitSlop={8} onPress={() => show('已重新定位到当前位置（演示）')}>
            <Text style={styles.relocate}>重新定位</Text>
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
          {nearby.map((item, index) => {
            const signedTime = checkedIn[item.id];
            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.cardInfo}>
                  <Text style={styles.name}>{item.name}</Text>
                  <View style={styles.addrRow}>
                    <MapPinSmall size={15} color="#9AA0A6" />
                    <Text style={styles.address} numberOfLines={1}>
                      {item.address}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  activeOpacity={0.8}
                  disabled={!!signedTime}
                  style={[styles.signBtn, signedTime && styles.signBtnDone]}
                  onPress={() => {
                    checkIn(item.id);
                    show(`签到成功：${item.name}`);
                  }}>
                  <Text style={[styles.signText, signedTime && styles.signTextDone]}>
                    {signedTime ? `${signedTime} 已签` : '签到'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  mapWrap: {
    height: 340,
    backgroundColor: '#F3EFE0',
  },
  sheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#3A3E48',
  },
  relocate: {
    fontSize: 14.5,
    color: '#2E7BF6',
    fontWeight: '500',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 10,
    shadowColor: '#23306B',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#EEF0F4',
  },
  cardInfo: { flex: 1, marginRight: 10 },
  name: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#1F232E',
  },
  addrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  address: {
    marginLeft: 4,
    fontSize: 13,
    color: '#7C818D',
    flex: 1,
  },
  signBtn: {
    minWidth: 66,
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
    backgroundColor: '#2E7BF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signBtnDone: {
    backgroundColor: '#E8F7EF',
  },
  signText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  signTextDone: {
    color: '#24A96B',
    fontSize: 12.5,
  },
});
