import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChipSelect, FormInput, PrimaryButton, ScreenHeader, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

const PURPOSES = ['开发新客户', '维护老客户'] as const;

export default function NewPlanScreen() {
  const { pop } = useNav();
  const { addPlan } = useAppData();
  const { show } = useToast();
  const [theme, setTheme] = useState('');
  const [company, setCompany] = useState('深圳市前海云途物流有限公司');
  const [date, setDate] = useState('2022/06/08');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [purpose, setPurpose] = useState<(typeof PURPOSES)[number]>('开发新客户');
  const [remark, setRemark] = useState('');

  const save = () => {
    if (!theme.trim()) {
      show('请输入拜访主题');
      return;
    }
    if (!company.trim()) {
      show('请输入拜访客户');
      return;
    }
    addPlan({
      theme: theme.trim(),
      companyName: company.trim(),
      date: date.trim(),
      startTime: startTime.trim(),
      endTime: endTime.trim(),
      purpose,
      remark: remark.trim(),
    });
    show('访客计划已创建');
    pop();
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="新增计划" onBack={pop} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <FormInput label="拜访主题" required placeholder="请输入拜访主题" value={theme} onChangeText={setTheme} />
            <FormInput label="拜访客户" required placeholder="请输入客户名称" value={company} onChangeText={setCompany} />
            <FormInput label="拜访日期" placeholder="如 2022/06/08" value={date} onChangeText={setDate} />
            <View style={styles.timeRow}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <FormInput label="开始时间" placeholder="09:00" value={startTime} onChangeText={setStartTime} />
              </View>
              <View style={{ flex: 1 }}>
                <FormInput label="结束时间" placeholder="10:00" value={endTime} onChangeText={setEndTime} />
              </View>
            </View>
            <ChipSelect label="拜访目的" options={PURPOSES} value={purpose} onChange={setPurpose} />
            <FormInput
              label="备注"
              placeholder="如：客户老板上午在办公室"
              multiline
              value={remark}
              onChangeText={setRemark}
            />
          </View>
          <PrimaryButton title="保存计划" onPress={save} style={{ marginTop: 8 }} />
          <Text style={styles.hint}>保存后可在首页日历和「访客计划」中查看</Text>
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
  timeRow: {
    flexDirection: 'row',
  },
  hint: {
    marginTop: 14,
    textAlign: 'center',
    fontSize: 12.5,
    color: '#9AA0A6',
  },
});
