import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { apiRequest, uploadImage } from '../api/client';
import { ClipboardIcon, MapPinSmall, ScanIcon } from '../components/CosIcons';
import { ScreenHeader, useToast } from '../components/CosUI';
import MapLeaflet from '../components/MapLeaflet';
import { useAppData } from '../data/AppData';
import { CustomerDetail, NearbyCustomer } from '../data/types';
import { useNav } from '../navigation/NavContext';
import { CurrentCoords, getCurrentCoords } from '../utils/location';

function nowText(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Web 预览端用 canvas 把水印绘制到图片上。 */
async function watermarkOnWeb(uri: string, lines: string[]): Promise<string> {
  const doc: any = (globalThis as any).document;
  if (!doc) {
    return uri;
  }
  const img = new (globalThis as any).Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('图片加载失败'));
    img.src = uri;
  });
  const canvas = doc.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const fontSize = Math.max(14, Math.round(canvas.width / 26));
  const barHeight = fontSize * (lines.length * 1.45 + 1.0);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.fillRect(0, canvas.height - barHeight, canvas.width, barHeight);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `600 ${fontSize}px sans-serif`;
  lines.forEach((line, idx) => {
    ctx.fillText(line, fontSize, canvas.height - barHeight + fontSize * (1.15 + idx * 1.45));
  });
  return canvas.toDataURL('image/jpeg', 0.88);
}

export default function CheckInScreen({ customerId }: { customerId?: number | string }) {
  const { pop, push } = useNav();
  const { nearby, checkedIn, checkIn, loadNearby } = useAppData();
  const { show } = useToast();
  const [directCustomer, setDirectCustomer] = useState<NearbyCustomer | null>(null);
  const [loadingDirect, setLoadingDirect] = useState(false);
  const [coords, setCoords] = useState<CurrentCoords | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [pendingCustomer, setPendingCustomer] = useState<NearbyCustomer | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const previewRef = useRef<any>(null);

  // 调用 expo-location 获取真实当前位置，再按该坐标查询 500m 内客户。
  const locate = useCallback(async () => {
    setLocating(true);
    setLocationError(null);
    try {
      const current = await getCurrentCoords();
      setCoords(current);
      if (customerId == null) {
        await loadNearby(current.latitude, current.longitude);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '获取当前位置失败，请稍后重试';
      setLocationError(message);
      show(message);
    } finally {
      setLocating(false);
    }
  }, [customerId, loadNearby, show]);

  useEffect(() => {
    locate();
  }, [locate]);

  // 通过签到二维码进入时，页面只展示该客户。
  useEffect(() => {
    if (customerId == null) {
      setDirectCustomer(null);
      return;
    }
    let active = true;
    setLoadingDirect(true);
    apiRequest<CustomerDetail>(`/api/customers/${customerId}`)
      .then(detail => {
        if (!active) {
          return;
        }
        setDirectCustomer({
          id: detail.id,
          name: detail.name,
          address: detail.address ?? '',
          distance: 0,
          latitude: detail.latitude != null ? Number(detail.latitude) : null,
          longitude: detail.longitude != null ? Number(detail.longitude) : null,
        });
      })
      .catch(err => {
        if (active) {
          show(err instanceof Error ? err.message : '加载客户信息失败');
        }
      })
      .finally(() => {
        if (active) {
          setLoadingDirect(false);
        }
      });
    return () => {
      active = false;
    };
  }, [customerId, show]);

  const list = useMemo(() => {
    if (customerId != null) {
      return directCustomer ? [directCustomer] : [];
    }
    return nearby;
  }, [customerId, directCustomer, nearby]);

  const pickImage = async (fromCamera: boolean) => {
    try {
      if (fromCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          show('需要相机权限才能拍照');
          return;
        }
        const res = await ImagePicker.launchCameraAsync({ quality: 0.8 });
        if (!res.canceled && res.assets[0]?.uri) {
          setPhotoUri(res.assets[0].uri);
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted && Platform.OS !== 'web') {
          show('需要相册权限才能选择图片');
          return;
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
        if (!res.canceled && res.assets[0]?.uri) {
          setPhotoUri(res.assets[0].uri);
        }
      }
    } catch (err) {
      show(err instanceof Error ? err.message : '选择图片失败');
    }
  };

  const watermarkLines = (name: string) => [
    `时间：${nowText()}`,
    `客户：${name}`,
    `位置：${coords ? `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}` : '定位中'}`,
  ];

  const confirmCheckIn = async () => {
    if (!pendingCustomer || submitting) {
      return;
    }
    if (!coords) {
      show('尚未获取到当前位置，请先点击“重新定位”');
      return;
    }
    if (!photoUri) {
      show('请先拍摄或选择一张签到照片');
      return;
    }
    setSubmitting(true);
    try {
      const lines = watermarkLines(pendingCustomer.name);
      let finalUri = photoUri;
      if (Platform.OS === 'web') {
        finalUri = await watermarkOnWeb(photoUri, lines);
      } else if (previewRef.current) {
        finalUri = await captureRef(previewRef as any, { format: 'jpg', quality: 0.88 });
      }
      const url = await uploadImage(finalUri, `checkin-${pendingCustomer.id}.jpg`);
      await checkIn(pendingCustomer.id, coords.latitude, coords.longitude, url);
      show(`签到成功：${pendingCustomer.name}`);
      setPendingCustomer(null);
      setPhotoUri(null);
    } catch (err) {
      show(err instanceof Error ? err.message : '签到失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader
        title="签到"
        onBack={pop}
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <TouchableOpacity hitSlop={8} onPress={() => push({ name: 'scan', mode: 'checkin' })}>
              <ScanIcon size={21} color="#7F8490" />
            </TouchableOpacity>
            <TouchableOpacity
              hitSlop={8}
              onPress={() => show('今日已签到 ' + Object.keys(checkedIn).length + ' 家（演示）')}>
              <ClipboardIcon size={22} color="#7F8490" />
            </TouchableOpacity>
          </View>
        }
      />
      <View style={styles.mapWrap}>
        {coords ? (
          <MapLeaflet latitude={coords.latitude} longitude={coords.longitude} />
        ) : (
          <View style={styles.mapLoading}>
            {locating ? (
              <>
                <ActivityIndicator color="#2E7BF6" />
                <Text style={styles.mapLoadingText}>正在获取当前位置…</Text>
              </>
            ) : (
              <>
                <Text style={styles.mapLoadingText}>{locationError ?? '尚未获取当前位置'}</Text>
                <TouchableOpacity style={styles.retryBtn} activeOpacity={0.8} onPress={locate}>
                  <Text style={styles.retryBtnText}>重新定位</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
      </View>
      <View style={styles.sheet}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>
            {customerId != null ? '扫码签到客户' : '仅展示范围500m内的客户'}
          </Text>
          <TouchableOpacity hitSlop={8} onPress={locate} disabled={locating}>
            <Text style={styles.relocate}>{locating ? '定位中…' : '重新定位'}</Text>
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
          {loadingDirect || locating ? <ActivityIndicator style={{ marginTop: 30 }} color="#2E7BF6" /> : null}
          {!loadingDirect && !locating && list.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                {locationError ? '定位失败，请检查定位权限后重新定位' : '附近 500m 内暂无可签到的客户'}
              </Text>
            </View>
          ) : null}
          {list.map(item => {
            const signedTime = checkedIn[String(item.id)];
            return (
              <View key={String(item.id)} style={styles.card}>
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
                    setPhotoUri(null);
                    setPendingCustomer(item);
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

      {/* Check-in photo + watermark preview modal */}
      <Modal
        visible={!!pendingCustomer}
        transparent
        animationType="fade"
        onRequestClose={() => { if (!submitting) { setPendingCustomer(null); } }}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>签到照片</Text>
            <Text style={styles.modalSubtitle}>
              {pendingCustomer?.name} · 上传前会自动添加时间、客户和位置水印
            </Text>
            <View style={styles.photoBox} ref={previewRef} collapsable={false}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.photoPlaceholderText}>请拍摄或选择 1 张签到照片（≤5MB，jpg/png）</Text>
                </View>
              )}
              {photoUri && pendingCustomer ? (
                <View style={styles.watermark}>
                  {watermarkLines(pendingCustomer.name).map(line => (
                    <Text key={line} style={styles.watermarkText}>
                      {line}
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
            <View style={styles.photoActions}>
              <TouchableOpacity
                style={styles.photoBtn}
                disabled={submitting}
                onPress={() => pickImage(true)}>
                <Text style={styles.photoBtnText}>拍照</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.photoBtn}
                disabled={submitting}
                onPress={() => pickImage(false)}>
                <Text style={styles.photoBtnText}>从相册选择</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancel]}
                disabled={submitting}
                onPress={() => {
                  setPendingCustomer(null);
                  setPhotoUri(null);
                }}>
                <Text style={styles.modalCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalConfirm, (!photoUri || submitting) && { opacity: 0.6 }]}
                disabled={!photoUri || submitting}
                onPress={confirmCheckIn}>
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalConfirmText}>确认签到</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  mapWrap: {
    height: 310,
    backgroundColor: '#E8EEF5',
    overflow: 'hidden',
  },
  mapLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  mapLoadingText: {
    marginTop: 10,
    fontSize: 13.5,
    color: '#6B707C',
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 12,
    paddingHorizontal: 18,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2E7BF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  geofence: {
    position: 'absolute',
    alignSelf: 'center',
    top: 35,
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 2,
    borderColor: 'rgba(46,123,246,0.7)',
    backgroundColor: 'rgba(46,123,246,0.14)',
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
  emptyBox: {
    paddingVertical: 50,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9AA0A6',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10,14,28,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E222C',
  },
  modalSubtitle: {
    marginTop: 4,
    fontSize: 12.5,
    color: '#7C818D',
  },
  photoBox: {
    marginTop: 12,
    height: 210,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F2F4F8',
  },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  photoPlaceholderText: {
    fontSize: 13.5,
    color: '#9AA0A6',
    textAlign: 'center',
    lineHeight: 20,
  },
  watermark: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  watermarkText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    lineHeight: 17,
    fontWeight: '600',
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  photoBtn: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EDF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoBtnText: {
    color: '#2E7BF6',
    fontSize: 14,
    fontWeight: '600',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  modalBtn: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancel: {
    backgroundColor: '#F2F3F6',
  },
  modalCancelText: {
    color: '#5C626E',
    fontSize: 15,
    fontWeight: '600',
  },
  modalConfirm: {
    backgroundColor: '#2E7BF6',
  },
  modalConfirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
