import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FormInput, PrimaryButton, ScreenHeader, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';
import { parseLocalDateTime, scheduleLocalReminder } from '../utils/notify';

function defaultRemindAt(): string {
  const d = new Date(Date.now() + 24 * 3600 * 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function NewReminderScreen() {
  const { pop } = useNav();
  const { customers, createReminder } = useAppData();
  const { show } = useToast();
  const [customerId, setCustomerId] = useState<number | string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [remindAt, setRemindAt] = useState(defaultRemindAt());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (customerId == null && customers.length > 0) {
      setCustomerId(customers[0].id);
    }
  }, [customers, customerId]);

  const save = async () => {
    if (saving) {
      return;
    }
    const selected = customers.find(c => c.id === customerId);
    if (!selected) {
      show('请选择客户');
      return;
    }
    if (!title.trim()) {
      show('请输入提醒内容');
      return;
    }
    const date = parseLocalDateTime(remindAt);
    if (!date) {
      show('提醒时间格式应为 yyyy-MM-dd HH:mm');
      return;
    }
    setSaving(true);
    try {
      await createReminder({ customerId: selected.id, title: title.trim(), remindAt: remindAt.trim() });
      await scheduleLocalReminder('跟进提醒', `${title.trim()}（${selected.name}）`, date);
      show('提醒已创建');
      pop();
    } catch (err) {
      show(err instanceof Error ? err.message : '创建失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="新增提醒" onBack={pop} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.label}>
              客户<Text style={{ color: '#E5484D' }}> *</Text>
            </Text>
            {customers.length === 0 ? (
              <Text style={styles.hint}>暂无客户，请先到「客户管理」新增线索</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {customers.map(c => {
                  const active = c.id === customerId;
                  return (
                    <TouchableOpacity
                      key={c.id}
                      activeOpacity={0.8}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setCustomerId(c.id)}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]} numberOfLines={1}>
                        {c.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
            <FormInput
              label="提醒内容"
              required
              placeholder="如：发送新版报价单"
              value={title}
              onChangeText={setTitle}
            />
            <FormInput
              label="提醒时间"
              required
              placeholder="如 2026-12-25 10:00"
              value={remindAt}
              onChangeText={setRemindAt}
            />
          </View>
          <PrimaryButton title={saving ? '保存中…' : '保存提醒'} onPress={save} disabled={saving} style={{ marginTop: 8 }} />
          <Text style={styles.tip}>保存后会出现在「跟进提醒」并生成站内消息，App 端还会注册本地通知。</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F5F9' },
  content: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 30 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16 },
  label: { fontSize: 14, color: '#4B505C', fontWeight: '500', marginBottom: 8 },
  hint: { fontSize: 13.5, color: '#9AA0A6', marginBottom: 18 },
  chips: { paddingBottom: 18, gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    borderWidth: 1,
    borderColor: '#F3F4F8',
    maxWidth: 230,
  },
  chipActive: { backgroundColor: '#EAF2FF', borderColor: '#8FB6FF' },
  chipText: { fontSize: 13.5, color: '#5C626E' },
  chipTextActive: { color: '#1677FF', fontWeight: '600' },
  tip: { marginTop: 14, textAlign: 'center', fontSize: 12.5, color: '#9AA0A6' },
});
