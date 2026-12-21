import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChipSelect, FormInput, PrimaryButton, ScreenHeader, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

const SOURCES = ['主动开发', '客户转介绍', '展会名片', '线上咨询', '其他'] as const;

export default function NewLeadScreen() {
  const { pop } = useNav();
  const { addLead } = useAppData();
  const { show } = useToast();
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [industry, setIndustry] = useState('');
  const [address, setAddress] = useState('');
  const [source, setSource] = useState<(typeof SOURCES)[number]>('主动开发');
  const [remark, setRemark] = useState('');

  const save = async () => {
    if (!name.trim()) {
      show('请输入客户名称');
      return;
    }
    if (!contactName.trim()) {
      show('请输入联系人');
      return;
    }
    if (!phone.trim()) {
      show('请输入手机号');
      return;
    }
    try {
      await addLead({
        name: name.trim(),
        contactName: contactName.trim(),
        phone: phone.trim(),
        industry: industry.trim(),
        address: address.trim(),
        remark: remark.trim(),
        source,
      });
      show('线索已添加');
      pop();
    } catch (err) {
      show(err instanceof Error ? err.message : '保存失败，请稍后重试');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="新增线索" onBack={pop} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <FormInput label="客户名称" required placeholder="请输入客户公司名称" value={name} onChangeText={setName} />
            <FormInput label="联系人" required placeholder="请输入联系人姓名" value={contactName} onChangeText={setContactName} />
            <FormInput
              label="手机号"
              required
              placeholder="请输入手机号"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <FormInput label="所属行业" placeholder="如：跨境电商、物流、3C 电子" value={industry} onChangeText={setIndustry} />
            <FormInput label="客户地址" placeholder="请输入详细地址" value={address} onChangeText={setAddress} />
            <ChipSelect label="线索来源" options={SOURCES} value={source} onChange={setSource} />
            <FormInput
              label="备注"
              placeholder="补充客户需求、意向产品等信息"
              multiline
              value={remark}
              onChangeText={setRemark}
            />
          </View>
          <PrimaryButton title="保存线索" onPress={save} style={{ marginTop: 8 }} />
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
});
