import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest } from '../api/client';
import { ChipSelect, FormInput, PrimaryButton, ScreenHeader, TagPill, TONES, useToast } from '../components/CosUI';
import { AppUserSummary, CustomerContact, CustomerDetail, Tone } from '../data/types';
import { useNav } from '../navigation/NavContext';

const TYPES = ['线索', '潜在客户', '签约客户', '成交客户'] as const;
const RIBBONS = ['无', '谈判', '搁置', '下降'] as const;
const TONE_OPTIONS: Tone[] = ['blue', 'red', 'orange', 'yellow', 'green', 'cyan', 'gray', 'purple'];
const TONE_LABELS: Record<Tone, string> = {
  blue: '蓝',
  red: '红',
  orange: '橙',
  yellow: '黄',
  green: '绿',
  cyan: '青',
  gray: '灰',
  purple: '紫',
};

function ContactRow({
  customerId,
  contact,
  onChanged,
}: {
  customerId: number | string;
  contact: CustomerContact;
  onChanged: (detail: CustomerDetail) => void;
}) {
  const { show } = useToast();
  const [name, setName] = useState(contact.name);
  const [title, setTitle] = useState(contact.title ?? '');
  const [phone, setPhone] = useState(contact.phone);

  const save = async () => {
    try {
      const detail = await apiRequest<CustomerDetail>(
        `/api/customers/${customerId}/contacts/${contact.id}`,
        { method: 'PATCH', body: JSON.stringify({ name, title, phone }) },
      );
      onChanged(detail);
      show('联系人已保存');
    } catch (err) {
      show(err instanceof Error ? err.message : '保存失败');
    }
  };
  const remove = async () => {
    try {
      const detail = await apiRequest<CustomerDetail>(
        `/api/customers/${customerId}/contacts/${contact.id}`,
        { method: 'DELETE' },
      );
      onChanged(detail);
      show('联系人已删除');
    } catch (err) {
      show(err instanceof Error ? err.message : '删除失败');
    }
  };
  const setPrimary = async () => {
    try {
      const detail = await apiRequest<CustomerDetail>(
        `/api/customers/${customerId}/contacts/${contact.id}`,
        { method: 'PATCH', body: JSON.stringify({ isPrimary: true }) },
      );
      onChanged(detail);
      show('已设为主联系人');
    } catch (err) {
      show(err instanceof Error ? err.message : '操作失败');
    }
  };

  return (
    <View style={styles.contactCard}>
      <View style={styles.contactHeader}>
        <Text style={styles.contactIndex}>{contact.isPrimary ? '主联系人' : '联系人'}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {!contact.isPrimary ? (
            <TouchableOpacity style={styles.miniBtn} onPress={setPrimary}>
              <Text style={styles.miniBtnText}>设为主联系人</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={[styles.miniBtn, styles.dangerBtn]} onPress={remove}>
            <Text style={[styles.miniBtnText, { color: '#E5484D' }]}>删除</Text>
          </TouchableOpacity>
        </View>
      </View>
      <TextInput style={styles.smallInput} placeholder="姓名" value={name} onChangeText={setName} />
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <TextInput
          style={[styles.smallInput, { flex: 1, marginTop: 0 }]}
          placeholder="职务"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={[styles.smallInput, { flex: 1, marginTop: 0 }]}
          placeholder="手机号"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
      </View>
      <TouchableOpacity style={styles.saveContactBtn} onPress={save}>
        <Text style={styles.saveContactText}>保存联系人</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function CustomerEditScreen({ customerId }: { customerId: number | string }) {
  const { pop } = useNav();
  const { show } = useToast();
  const [detail, setDetail] = useState<CustomerDetail | null>(null);
  const [users, setUsers] = useState<AppUserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [type, setType] = useState<(typeof TYPES)[number]>('线索');
  const [ribbon, setRibbon] = useState<(typeof RIBBONS)[number]>('无');
  const [source, setSource] = useState('');
  const [industry, setIndustry] = useState('');
  const [address, setAddress] = useState('');
  const [remark, setRemark] = useState('');
  const [ownerUserId, setOwnerUserId] = useState<number | string | undefined>(undefined);

  const [newTagLabel, setNewTagLabel] = useState('');
  const [newTagTone, setNewTagTone] = useState<Tone>('blue');
  const [newContactName, setNewContactName] = useState('');
  const [newContactTitle, setNewContactTitle] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  const applyDetail = useCallback((d: CustomerDetail) => {
    setDetail(d);
    setName(d.name);
    setType((d.type as (typeof TYPES)[number]) ?? '线索');
    setRibbon((d.ribbon as (typeof RIBBONS)[number]) ?? '无');
    setSource(d.source ?? '');
    setIndustry(d.industry ?? '');
    setAddress(d.address ?? '');
    setRemark(d.remark ?? '');
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<CustomerDetail>(`/api/customers/${customerId}`),
      apiRequest<AppUserSummary[]>('/api/users'),
    ])
      .then(([d, u]) => {
        if (!active) {
          return;
        }
        applyDetail(d);
        setUsers(u);
        const owner = u.find(item => item.displayName === d.owner);
        if (owner) {
          setOwnerUserId(owner.id);
        }
      })
      .catch(err => {
        if (active) {
          show(err instanceof Error ? err.message : '加载客户失败');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [customerId, applyDetail, show]);

  const saveBase = async () => {
    if (!name.trim()) {
      show('请输入客户名称');
      return;
    }
    if (saving) {
      return;
    }
    setSaving(true);
    try {
      const updated = await apiRequest<CustomerDetail>(`/api/customers/${customerId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim(),
          type,
          ribbon: ribbon === '无' ? null : ribbon,
          source: source.trim(),
          industry: industry.trim(),
          address: address.trim(),
          remark: remark.trim(),
          ownerUserId,
        }),
      });
      applyDetail(updated);
      show('客户信息已保存');
      pop();
    } catch (err) {
      show(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const addTag = async () => {
    if (!newTagLabel.trim()) {
      show('请输入标签内容');
      return;
    }
    try {
      const updated = await apiRequest<CustomerDetail>(`/api/customers/${customerId}/tags`, {
        method: 'POST',
        body: JSON.stringify({ label: newTagLabel.trim(), tone: newTagTone }),
      });
      setDetail(updated);
      setNewTagLabel('');
      show('标签已添加');
    } catch (err) {
      show(err instanceof Error ? err.message : '添加标签失败');
    }
  };

  const removeTag = async (tagId?: number | string) => {
    if (tagId == null) {
      return;
    }
    try {
      const updated = await apiRequest<CustomerDetail>(`/api/customers/${customerId}/tags/${tagId}`, {
        method: 'DELETE',
      });
      setDetail(updated);
      show('标签已移除');
    } catch (err) {
      show(err instanceof Error ? err.message : '移除标签失败');
    }
  };

  const addContact = async () => {
    if (!newContactName.trim() || !newContactPhone.trim()) {
      show('请输入联系人姓名和手机号');
      return;
    }
    try {
      const updated = await apiRequest<CustomerDetail>(`/api/customers/${customerId}/contacts`, {
        method: 'POST',
        body: JSON.stringify({
          name: newContactName.trim(),
          title: newContactTitle.trim(),
          phone: newContactPhone.trim(),
          isPrimary: detail?.contacts.length === 0,
        }),
      });
      setDetail(updated);
      setNewContactName('');
      setNewContactTitle('');
      setNewContactPhone('');
      show('联系人已添加');
    } catch (err) {
      show(err instanceof Error ? err.message : '添加联系人失败');
    }
  };

  if (loading || !detail) {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <ScreenHeader title="编辑客户" onBack={pop} />
        <ActivityIndicator style={{ marginTop: 60 }} color="#2E7BF6" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="编辑客户" onBack={pop} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <FormInput label="客户名称" required value={name} onChangeText={setName} />
            <ChipSelect label="客户类型" options={TYPES} value={type} onChange={setType} />
            <ChipSelect label="商机阶段" options={RIBBONS} value={ribbon} onChange={setRibbon} />
            <FormInput label="客户来源" value={source} onChangeText={setSource} />
            <FormInput label="所属行业" value={industry} onChangeText={setIndustry} />
            <FormInput label="客户地址" value={address} onChangeText={setAddress} />
            <FormInput label="备注" multiline value={remark} onChangeText={setRemark} />
            <Text style={styles.sectionLabel}>负责人（转移客户）</Text>
            <View style={styles.wrapRow}>
              {users.map(u => {
                const active = ownerUserId === u.id;
                return (
                  <TouchableOpacity
                    key={u.id}
                    activeOpacity={0.8}
                    style={[styles.choiceChip, active && styles.choiceChipActive]}
                    onPress={() => setOwnerUserId(u.id)}>
                    <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                      {u.displayName}（{u.username}）
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text style={styles.readonlyNote}>
              1档 / 1星 / 黑名单由后台设置：{detail.level ? `${detail.level}档` : '未设置'} ·{' '}
              {detail.starRating ? `${detail.starRating}星` : '未设置'} ·{' '}
              {detail.blacklisted ? '黑名单' : '正常'}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>客户标签（手动维护）</Text>
            <View style={styles.wrapRow}>
              {detail.tags.map(tag => (
                <TouchableOpacity
                  key={String(tag.id ?? tag.label)}
                  activeOpacity={0.75}
                  onPress={() => removeTag(tag.id)}
                  style={styles.tagWrap}>
                  <TagPill label={`${tag.label} ✕`} tone={tag.tone} />
                </TouchableOpacity>
              ))}
              {detail.tags.length === 0 ? <Text style={styles.muted}>暂无标签</Text> : null}
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, alignItems: 'center' }}>
              <TextInput
                style={[styles.smallInput, { flex: 1, marginTop: 0 }]}
                placeholder="新增标签，如 3天未跟进、超时"
                value={newTagLabel}
                onChangeText={setNewTagLabel}
              />
              <TouchableOpacity style={styles.addBtn} onPress={addTag}>
                <Text style={styles.addBtnText}>添加</Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.wrapRow, { marginTop: 10 }]}>
              {TONE_OPTIONS.map(tone => {
                const active = newTagTone === tone;
                return (
                  <TouchableOpacity
                    key={tone}
                    activeOpacity={0.8}
                    onPress={() => setNewTagTone(tone)}
                    style={[
                      styles.toneDot,
                      { backgroundColor: TONES[tone].text },
                      active && styles.toneDotActive,
                    ]}
                  />
                );
              })}
              <Text style={styles.muted}>标签颜色：{TONE_LABELS[newTagTone]}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>联系人</Text>
            {detail.contacts.map(contact => (
              <ContactRow
                key={String(contact.id)}
                customerId={customerId}
                contact={contact}
                onChanged={d => setDetail(d)}
              />
            ))}
            <Text style={styles.sectionLabel}>新增联系人</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                style={[styles.smallInput, { flex: 1, marginTop: 0 }]}
                placeholder="姓名"
                value={newContactName}
                onChangeText={setNewContactName}
              />
              <TextInput
                style={[styles.smallInput, { flex: 1, marginTop: 0 }]}
                placeholder="职务"
                value={newContactTitle}
                onChangeText={setNewContactTitle}
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <TextInput
                style={[styles.smallInput, { flex: 1, marginTop: 0 }]}
                placeholder="手机号"
                keyboardType="phone-pad"
                value={newContactPhone}
                onChangeText={setNewContactPhone}
              />
              <TouchableOpacity style={styles.addBtn} onPress={addContact}>
                <Text style={styles.addBtnText}>添加</Text>
              </TouchableOpacity>
            </View>
          </View>

          <PrimaryButton title={saving ? '保存中…' : '保存客户信息'} onPress={saveBase} disabled={saving} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F5F9' },
  content: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 30, gap: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1F232E', marginBottom: 12 },
  sectionLabel: { fontSize: 14, color: '#4B505C', fontWeight: '500', marginTop: 4, marginBottom: 8 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  choiceChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    borderWidth: 1,
    borderColor: '#F3F4F8',
  },
  choiceChipActive: { backgroundColor: '#EAF2FF', borderColor: '#8FB6FF' },
  choiceText: { fontSize: 13.5, color: '#5C626E' },
  choiceTextActive: { color: '#1677FF', fontWeight: '600' },
  readonlyNote: { marginTop: 16, fontSize: 12.5, color: '#8E94A1', lineHeight: 18 },
  tagWrap: { marginBottom: 2 },
  muted: { fontSize: 12.5, color: '#9AA0A6' },
  smallInput: {
    marginTop: 8,
    minHeight: 40,
    borderRadius: 10,
    backgroundColor: '#F5F6FA',
    borderWidth: 1,
    borderColor: '#E9EBF1',
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#1F232E',
  },
  addBtn: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#2E7BF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  toneDot: { width: 22, height: 22, borderRadius: 11, opacity: 0.45 },
  toneDotActive: { opacity: 1, borderWidth: 2, borderColor: '#1F232E' },
  contactCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E4E7EE',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  contactIndex: { fontSize: 13.5, fontWeight: '600', color: '#4B505C' },
  miniBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: '#F2F4F8',
  },
  dangerBtn: { backgroundColor: '#FDECEC' },
  miniBtnText: { fontSize: 12, color: '#5C626E', fontWeight: '500' },
  saveContactBtn: {
    marginTop: 10,
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#EAF2FF',
  },
  saveContactText: { fontSize: 13, color: '#1677FF', fontWeight: '600' },
});
