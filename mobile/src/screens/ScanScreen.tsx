import { CameraView, useCameraPermissions } from 'expo-camera';
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton, ScreenHeader, useToast } from '../components/CosUI';
import { useNav } from '../navigation/NavContext';

export default function ScanScreen({ mode }: { mode: 'customer' | 'checkin' }) {
  const { pop, replace } = useNav();
  const { show } = useToast();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [manual, setManual] = useState('');

  const handleScanned = useCallback(
    (data: string) => {
      const text = data.trim();
      if (!text) {
        return;
      }
      setScanned(true);
      // ztcos://checkin?customerId=12 -> 进入该客户的签到页（仍需手动点签到）。
      const checkinMatch = text.match(/customerId=(\d+)/i);
      if (/checkin/i.test(text) && checkinMatch) {
        replace({ name: 'checkin', customerId: checkinMatch[1] });
        return;
      }
      // ztcos://customer/12 -> 直接打开该客户详情页。
      const customerMatch = text.match(/customer\/(\d+)/i);
      if (customerMatch) {
        replace({ name: 'customerDetail', customerId: customerMatch[1] });
        return;
      }
      if (text.startsWith('ztcos://') && mode === 'checkin') {
        show('无法识别的签到二维码');
        setTimeout(() => setScanned(false), 800);
        return;
      }
      if (mode === 'customer') {
        // 普通文本二维码作为关键词进入客户搜索。
        replace({ name: 'search', initialQuery: text });
      } else {
        show('请扫描正确的签到二维码');
        setTimeout(() => setScanned(false), 800);
      }
    },
    [mode, replace, show],
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={mode === 'checkin' ? '扫码签到' : '扫码定位客户'} onBack={pop} />
      <View style={styles.cameraWrap}>
        {permission?.granted ? (
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={scanned ? undefined : e => handleScanned(e.data)}
          />
        ) : (
          <View style={styles.permissionBox}>
            <Text style={styles.permissionText}>需要相机权限来扫描二维码</Text>
            <PrimaryButton
              title="授权相机"
              onPress={async () => {
                const res = await requestPermission();
                if (!res.granted) {
                  show('未获得相机权限，可在下方手动输入二维码内容测试');
                }
              }}
              style={{ marginTop: 14, alignSelf: 'stretch' }}
            />
          </View>
        )}
        <View pointerEvents="none" style={styles.scanFrame} />
      </View>
      <View style={styles.tipBox}>
        <Text style={styles.tip}>
          {mode === 'checkin'
            ? '扫描客户签到二维码（ztcos://checkin?customerId=12）'
            : '扫描客户二维码（ztcos://customer/12）直接定位客户；普通文本将作为关键词搜索'}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="模拟扫码：粘贴二维码内容"
          placeholderTextColor="#A8ACB7"
          value={manual}
          onChangeText={setManual}
        />
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.manualBtn}
          onPress={() => handleScanned(manual)}>
          <Text style={styles.manualBtnText}>确认</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#10131C' },
  cameraWrap: {
    flex: 1,
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  camera: { flex: 1 },
  permissionBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  permissionText: { color: '#FFFFFF', fontSize: 15 },
  scanFrame: {
    position: 'absolute',
    alignSelf: 'center',
    top: '26%',
    width: 220,
    height: 220,
    borderWidth: 2,
    borderColor: '#4DA3FF',
    borderRadius: 16,
  },
  tipBox: {
    padding: 16,
    backgroundColor: '#10131C',
  },
  tip: { color: '#B9BFCC', fontSize: 12.5, lineHeight: 18, marginBottom: 10 },
  input: {
    height: 42,
    borderRadius: 10,
    backgroundColor: '#1C2130',
    paddingHorizontal: 12,
    color: '#FFFFFF',
    fontSize: 14,
  },
  manualBtn: {
    marginTop: 10,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2E7BF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  manualBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
});
