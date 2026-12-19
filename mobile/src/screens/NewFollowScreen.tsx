import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChipSelect, FormInput, PrimaryButton, ScreenHeader, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

const METHODS = ['电话', '微信', '上门', '其他'] as const;

export default function NewFollowScreen({ customerId }: { customerId?: string }) {
  const { pop } = useNav();
  const { customers, addFollow } = useAppData();
  const { show } = useToast();
  const [selectedId, setSelectedId] = useState(customerId ?? customers[0]?.id ?? '');
  const [method, setMethod] = useState<(typeof METHODS)[number]>('电话');
  const [content, setContent] = useState('');
  const [next, setNext] = useState('');

  const save = () => {
    if (!selectedId) {
      show('请选择客户');
      return;
    }
    if (!content.trim()) {
      show('请输入跟进内容');
      return;
    }
    addFollow({ customerId: selectedId, method, content: content.trim(), next: next.trim() });
    show('跟进记录已保存');
    pop();
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="新增跟进" onBack={pop} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.label}>选择客户</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.customerChips}>
              {customers.slice(0, 6).map(c => {
                const active = c.id === selectedId;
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
          </View>
          <PrimaryButton title="保存跟进" onPress={save} style={{ marginTop: 8 }} />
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
});
