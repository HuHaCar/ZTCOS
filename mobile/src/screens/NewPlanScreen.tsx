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
import { apiRequest } from '../api/client';
import { ChipSelect, FormInput, PrimaryButton, ScreenHeader, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

const PURPOSES = ['开发新客户', '维护老客户'] as const;

function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export default function NewPlanScreen({ planId }: { planId?: number | string }) {
  const { pop } = useNav();
  const { addPlan, customers, plans, refreshPlans } = useAppData();
  const { show } = useToast();
  const [theme, setTheme] = useState('');
  const [customerId, setCustomerId] = useState<number | string | undefined>(undefined);
  const [date, setDate] = useState(todayIso());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [purpose, setPurpose] = useState<(typeof PURPOSES)[number]>('开发新客户');
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  // 编辑已有计划：拿到计划数据后回填表单。
  useEffect(() => {
    if (planId == null || prefilled) {
      return;
    }
    const existing = plans.find(p => String(p.id) === String(planId));
    if (!existing) {
      return;
    }
    setTheme(existing.theme);
    setCustomerId(existing.customerId);
    setDate(existing.date.replace(/\//g, '-'));
    setStartTime(existing.startTime);
    setEndTime(existing.endTime);
    setPurpose(existing.purpose === '维护老客户' ? '维护老客户' : '开发新客户');
    setRemark(existing.remark ?? '');
    setPrefilled(true);
  }, [planId, plans, prefilled]);

  useEffect(() => {
    if (customerId == null && customers.length > 0) {
      setCustomerId(customers[0].id);
    }
  }, [customers, customerId]);

  const save = async () => {
    if (saving) {
      return;
    }
    if (!theme.trim()) {
      show('请输入拜访主题');
      return;
    }
    const selected = customers.find(c => String(c.id) === String(customerId));
    if (!selected) {
      show('请选择拜访客户（如无客户请先新增线索）');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        theme: theme.trim(),
        customerId: selected.id,
        companyName: selected.name,
        date: date.trim(),
        startTime: startTime.trim(),
        endTime: endTime.trim(),
        purpose,
        remark: remark.trim(),
      };
      if (planId != null) {
        await apiRequest(`/api/visit-plans/${planId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        await refreshPlans();
        show('计划已更新');
      } else {
        await addPlan(payload);
        show('访客计划已创建');
      }
      pop();
    } catch (err) {
      show(err instanceof Error ? err.message : '保存失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  const cancelPlan = async () => {
    if (planId == null) {
      return;
    }
    try {
      await apiRequest(`/api/visit-plans/${planId}/cancel`, { method: 'PATCH' });
      await refreshPlans();
      show('计划已取消');
      pop();
    } catch (err) {
      show(err instanceof Error ? err.message : '取消失败，请稍后重试');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={planId != null ? '编辑计划' : '新增计划'} onBack={pop} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <FormInput label="拜访主题" required placeholder="请输入拜访主题" value={theme} onChangeText={setTheme} />

            <Text style={styles.label}>
              拜访客户<Text style={{ color: '#E5484D' }}> *</Text>
            </Text>
            {customers.length === 0 ? (
              <Text style={styles.noCustomer}>暂无客户，请先到「客户管理」新增线索</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.customerChips}>
                {customers.map(c => {
                  const active = String(c.id) === String(customerId);
                  return (
                    <TouchableOpacity
                      key={c.id}
                      activeOpacity={0.8}
                      style={[styles.customerChip, active && styles.customerChipActive]}
                      onPress={() => setCustomerId(c.id)}>
                      <Text
                        style={[styles.customerChipText, active && styles.customerChipTextActive]}
                        numberOfLines={1}>
                        {c.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <FormInput label="拜访日期" placeholder="如 2026-12-20" value={date} onChangeText={setDate} />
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
          <PrimaryButton
            title={saving ? '保存中…' : planId != null ? '保存修改' : '保存计划'}
            onPress={save}
            disabled={saving}
            style={{ marginTop: 8 }}
          />
          {planId != null ? (
            <TouchableOpacity style={styles.cancelBtn} activeOpacity={0.8} onPress={cancelPlan}>
              <Text style={styles.cancelBtnText}>取消计划</Text>
            </TouchableOpacity>
          ) : null}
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
  label: {
    fontSize: 14,
    color: '#4B505C',
    fontWeight: '500',
    marginBottom: 8,
  },
  noCustomer: {
    fontSize: 13.5,
    color: '#9AA0A6',
    marginBottom: 18,
  },
  customerChips: {
    paddingBottom: 18,
    gap: 8,
  },
  customerChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    borderWidth: 1,
    borderColor: '#F3F4F8',
    maxWidth: 230,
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
  timeRow: {
    flexDirection: 'row',
  },
  hint: {
    marginTop: 14,
    textAlign: 'center',
    fontSize: 12.5,
    color: '#9AA0A6',
  },
  cancelBtn: {
    marginTop: 10,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.2,
    borderColor: '#F3D2D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { color: '#E5484D', fontSize: 15, fontWeight: '600' },
});
