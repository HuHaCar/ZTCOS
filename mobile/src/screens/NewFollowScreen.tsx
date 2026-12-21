import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { uploadImage } from '../api/client';
import { ChipSelect, FormInput, PrimaryButton, ScreenHeader, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';
import { parseLocalDateTime, scheduleLocalReminder } from '../utils/notify';

const METHODS = ['电话', '微信', '上门', '其他'] as const;

export default function NewFollowScreen({ customerId }: { customerId?: number | string }) {
  const { pop } = useNav();
  const { customers, addFollow } = useAppData();
  const { show } = useToast();
  const [selectedId, setSelectedId] = useState<number | string | undefined>(customerId ?? undefined);
  const [method, setMethod] = useState<(typeof METHODS)[number]>('电话');
  const [content, setContent] = useState('');
  const [next, setNext] = useState('');
  const [remindAt, setRemindAt] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const pickImages = async () => {
    if (images.length >= 3) {
      show('最多上传 3 张图片');
      return;
    }
    try {
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          show('需要相册权限才能选择图片');
          return;
        }
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: 3 - images.length,
        quality: 0.8,
      });
      if (res.canceled) {
        return;
      }
      const picked = res.assets
        .map(a => a.uri)
        .filter(Boolean)
        .slice(0, 3 - images.length);
      if (res.assets.some(a => (a.fileSize ?? 0) > 5 * 1024 * 1024)) {
        show('单张图片不能超过 5MB');
        return;
      }
      setImages(prev => [...prev, ...picked].slice(0, 3));
    } catch (err) {
      show(err instanceof Error ? err.message : '选择图片失败');
    }
  };

  const save = async () => {
    if (saving) {
      return;
    }
    const effectiveId = selectedId ?? customers[0]?.id;
    if (effectiveId == null) {
      show('请选择客户（如无客户请先新增线索）');
      return;
    }
    if (!content.trim()) {
      show('请输入跟进内容');
      return;
    }
    const remindDate = remindAt.trim() ? parseLocalDateTime(remindAt) : null;
    if (remindAt.trim() && !remindDate) {
      show('提醒时间格式应为 yyyy-MM-dd HH:mm');
      return;
    }
    setSaving(true);
    try {
      const urls: string[] = [];
      for (let i = 0; i < images.length; i++) {
        urls.push(await uploadImage(images[i], `follow-${Date.now()}-${i}.jpg`));
      }
      await addFollow({
        customerId: effectiveId,
        method,
        content: content.trim(),
        next: next.trim(),
        remindAt: remindAt.trim() || undefined,
        attachments: urls,
      });
      if (remindDate) {
        const customer = customers.find(c => c.id === effectiveId);
        const title = next.trim() || `跟进提醒：${customer?.name ?? ''}`;
        await scheduleLocalReminder('跟进提醒', `${title}（${customer?.name ?? ''}）`, remindDate);
      }
      show('跟进记录已保存');
      pop();
    } catch (err) {
      show(err instanceof Error ? err.message : '保存失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="新增跟进" onBack={pop} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.label}>选择客户</Text>
            {customers.length === 0 ? (
              <Text style={styles.noCustomer}>暂无客户，请先到「客户管理」新增线索</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.customerChips}>
                {customers.map(c => {
                  const active = c.id === selectedId || (selectedId === undefined && customers[0]?.id === c.id);
                  return (
                    <TouchableOpacity
                      key={c.id}
                      activeOpacity={0.8}
                      style={[styles.customerChip, active && styles.customerChipActive]}
                      onPress={() => setSelectedId(c.id)}>
                      <Text
                        style={[styles.customerChipText, active && styles.customerChipTextActive]}
                        numberOfLines={1}>
                        {c.name.replace(/（.*）/, '')}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
            <ChipSelect label="跟进方式" options={METHODS} value={method} onChange={setMethod} />
            <FormInput
              label="跟进内容"
              required
              placeholder="请填写本次沟通内容、客户反馈等"
              multiline
              value={content}
              onChangeText={setContent}
            />
            <FormInput
              label="下一步计划"
              placeholder="如：下周三前发送报价单"
              value={next}
              onChangeText={setNext}
            />
            <FormInput
              label="下次跟进提醒时间（可选，自动生成提醒）"
              placeholder="如 2026-12-25 10:00"
              value={remindAt}
              onChangeText={setRemindAt}
            />

            <Text style={styles.label}>跟进图片（最多 3 张，单张 ≤5MB，jpg/png）</Text>
            <View style={styles.imageRow}>
              {images.map((uri, idx) => (
                <View key={uri + idx} style={styles.imageWrap}>
                  <Image source={{ uri }} style={styles.image} />
                  <TouchableOpacity
                    style={styles.removeImage}
                    onPress={() => setImages(prev => prev.filter((_, i) => i !== idx))}>
                    <Text style={styles.removeImageText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
              {images.length < 3 ? (
                <TouchableOpacity style={styles.addImageBtn} activeOpacity={0.8} onPress={pickImages}>
                  <Text style={styles.addImagePlus}>＋</Text>
                  <Text style={styles.addImageText}>添加图片</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
          <PrimaryButton
            title={saving ? '上传并保存中…' : '保存跟进'}
            onPress={save}
            disabled={saving}
            style={{ marginTop: 8 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F5F9' },
  content: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 30 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
  },
  label: {
    fontSize: 14,
    color: '#4B505C',
    fontWeight: '500',
    marginBottom: 8,
  },
  noCustomer: {
    fontSize: 13.5,
    color: '#9AA0A6',
    marginBottom: 16,
  },
  customerChips: {
    paddingBottom: 16,
    gap: 8,
  },
  customerChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    borderWidth: 1,
    borderColor: '#F3F4F8',
    maxWidth: 190,
  },
  customerChipActive: {
    backgroundColor: '#EAF2FF',
    borderColor: '#8FB6FF',
  },
  customerChipText: {
    fontSize: 13.5,
    color: '#5C626E',
  },
  customerChipTextActive: {
    color: '#1677FF',
    fontWeight: '600',
  },
  imageRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  imageWrap: {
    width: 78,
    height: 78,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#EEF0F4',
  },
  image: { width: '100%', height: '100%' },
  removeImage: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  addImageBtn: {
    width: 78,
    height: 78,
    borderRadius: 10,
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderColor: '#BFC6D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addImagePlus: { fontSize: 22, color: '#8C93A2', lineHeight: 24 },
  addImageText: { fontSize: 11, color: '#8C93A2', marginTop: 2 },
});
