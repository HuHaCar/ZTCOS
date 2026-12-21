import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest, fileUrl } from '../api/client';
import { PhoneIcon } from '../components/CosIcons';
import { EmptyState, RibbonBadge, ScreenHeader, TagPill, useToast } from '../components/CosUI';
import { CustomerDetail } from '../data/types';
import { useNav } from '../navigation/NavContext';

type DetailTab = '跟进记录' | '拜访计划' | '基本信息';

export default function CustomerDetailScreen({ customerId }: { customerId: number | string }) {
  const { pop, push } = useNav();
  const { show } = useToast();
  const [tab, setTab] = useState<DetailTab>('跟进记录');
  const [detail, setDetail] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrCodes, setQrCodes] = useState<{ customerContent: string; checkinContent: string } | null>(null);

  const openQr = async () => {
    try {
      const data = await apiRequest<{ customerContent: string; checkinContent: string }>(
        `/api/customers/${customerId}/qrcode`,
      );
      setQrCodes(data);
    } catch (err) {
      show(err instanceof Error ? err.message : '获取客户二维码失败');
    }
  };

  const dial = async (phone: string) => {
    try {
      const can = await Linking.canOpenURL(`tel:${phone}`);
      if (can) {
        await Linking.openURL(`tel:${phone}`);
      } else {
        show(`当前设备不支持拨号：${phone}`);
      }
    } catch {
      show(`正在拨打 ${phone}（演示）`);
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setDetail(await apiRequest<CustomerDetail>(`/api/customers/${customerId}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载客户详情失败');
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <ScreenHeader title="客户详情" onBack={pop} />
        <ActivityIndicator style={{ marginTop: 60 }} color="#2E7BF6" />
      </SafeAreaView>
    );
  }

  if (!detail) {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <ScreenHeader title="客户详情" onBack={pop} />
        <EmptyState text={error ?? '客户不存在或已删除'} />
      </SafeAreaView>
    );
  }

  const primaryContact = detail.contacts[0];
  const phone = detail.phone ?? primaryContact?.phone ?? '';
  const contactTitle = detail.contactTitle ?? primaryContact?.title ?? '';

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader
        title="客户详情"
        onBack={pop}
        right={
          <TouchableOpacity hitSlop={8} onPress={() => push({ name: 'customerEdit', customerId: detail.id })}>
            <Text style={styles.headerAction}>编辑</Text>
          </TouchableOpacity>
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.topCard}>
          <View style={styles.titleRow}>
            <Text style={styles.company}>{detail.name}</Text>
            {detail.ribbon ? <RibbonBadge label={detail.ribbon} tone="blue" /> : null}
          </View>
          <View style={styles.tagsRow}>
            <TagPill label={detail.type} tone={detail.type === '成交客户' ? 'cyan' : 'blue'} />
            {detail.tags.map((tag, idx) => (
              <TagPill key={tag.label + idx} label={tag.label} tone={tag.tone} />
            ))}
          </View>

          <View style={styles.contactRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.contactName}>
                {detail.contactName ?? '暂无联系人'}
                {contactTitle ? ` · ${contactTitle}` : ''}
              </Text>
              <Text style={styles.contactPhone}>{phone || '暂无电话'}</Text>
            </View>
            {phone ? (
              <TouchableOpacity
                style={styles.callBtn}
                activeOpacity={0.8}
                onPress={() => dial(phone)}>
                <PhoneIcon size={20} color="#2E7BF6" />
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.actionBtnPrimary}
              activeOpacity={0.85}
              onPress={() => push({ name: 'newFollow', customerId: detail.id })}>
              <Text style={styles.actionTextPrimary}>写跟进</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              activeOpacity={0.85}
              onPress={() => push({ name: 'newPlan' })}>
              <Text style={styles.actionText}>新增计划</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              activeOpacity={0.85}
              onPress={() => push({ name: 'checkin' })}>
              <Text style={styles.actionText}>拜访签到</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.qrRow}>
            <TouchableOpacity style={styles.qrBtn} activeOpacity={0.8} onPress={openQr}>
              <Text style={styles.qrBtnText}>客户二维码 / 签到码</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tabsRow}>
          {(['跟进记录', '拜访计划', '基本信息'] as DetailTab[]).map(t => {
            const active = t === tab;
            return (
              <TouchableOpacity key={t} style={styles.tabBtn} activeOpacity={0.75} onPress={() => setTab(t)}>
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{t}</Text>
                <View style={[styles.tabLine, active && styles.tabLineActive]} />
              </TouchableOpacity>
            );
          })}
        </View>

        {tab === '跟进记录' ? (
          detail.follows.length === 0 ? (
            <EmptyState text="暂无跟进记录，点击「写跟进」添加" />
          ) : (
            detail.follows.map(record => (
              <View key={record.id} style={styles.card}>
                <View style={styles.recordHeader}>
                  <TagPill label={record.method} tone={record.method === '上门' ? 'purple' : 'blue'} />
                  <Text style={styles.recordDate}>{record.date}</Text>
                </View>
                <Text style={styles.recordContent}>{record.content}</Text>
                {record.attachments && record.attachments.length > 0 ? (
                  <View style={styles.attachRow}>
                    {record.attachments.map(url => (
                      <Image key={url} source={{ uri: fileUrl(url) }} style={styles.attachImg} />
                    ))}
                  </View>
                ) : null}
                {record.next ? (
                  <View style={styles.nextBox}>
                    <Text style={styles.nextLabel}>下一步</Text>
                    <Text style={styles.nextText}>{record.next}</Text>
                  </View>
                ) : null}
                <Text style={styles.recordAuthor}>记录人：{record.author}</Text>
              </View>
            ))
          )
        ) : null}

        {tab === '拜访计划' ? (
          detail.plans.length === 0 ? (
            <EmptyState text="暂无拜访计划" />
          ) : (
            detail.plans.map(plan => (
              <View key={plan.id} style={styles.card}>
                <Text style={styles.planTime}>
                  {plan.date} {plan.startTime}–{plan.endTime}
                </Text>
                <View style={styles.recordHeader}>
                  <Text style={styles.planTheme}>{plan.theme}</Text>
                  <RibbonBadge label={plan.status} tone={plan.status === '未开始' ? 'green' : 'blue'} />
                </View>
                <Text style={styles.infoLine}>{plan.companyName}</Text>
                <Text style={styles.infoLine}>
                  {plan.purpose} · 拜访人 {plan.visitor}
                </Text>
              </View>
            ))
          )
        ) : null}

        {tab === '基本信息' ? (
          <View style={styles.card}>
            {[
              ['客户类型', detail.type],
              ['所属行业', detail.industry || '—'],
              ['客户来源', detail.source || '—'],
              ['负责人', detail.owner || '—'],
              [
                '1档/1星/黑名单',
                `${detail.level ? detail.level + '档' : '未设置'} / ${
                  detail.starRating ? detail.starRating + '星' : '未设置'
                } / ${detail.blacklisted ? '黑名单' : '正常'}`,
              ],
              ['创建时间', detail.createdAt || '—'],
              ['客户地址', detail.address || '—'],
              ['备注', detail.remark || '—'],
            ].map(([label, value]) => (
              <View key={label} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <Modal visible={!!qrCodes} transparent animationType="fade" onRequestClose={() => setQrCodes(null)}>
        <View style={styles.qrOverlay}>
          <View style={styles.qrModal}>
            <Text style={styles.qrTitle}>客户二维码</Text>
            <Text style={styles.qrSubtitle}>{detail.name}</Text>
            {qrCodes ? (
              <View style={styles.qrContent}>
                <View style={styles.qrItem}>
                  <QRCode value={qrCodes.customerContent} size={140} />
                  <Text style={styles.qrLabel}>扫码定位客户</Text>
                  <Text style={styles.qrCodeText}>{qrCodes.customerContent}</Text>
                </View>
                <View style={styles.qrItem}>
                  <QRCode value={qrCodes.checkinContent} size={140} />
                  <Text style={styles.qrLabel}>扫码签到</Text>
                  <Text style={styles.qrCodeText}>{qrCodes.checkinContent}</Text>
                </View>
              </View>
            ) : null}
            <TouchableOpacity style={styles.qrCloseBtn} onPress={() => setQrCodes(null)}>
              <Text style={styles.qrCloseText}>关闭</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F5F9' },
  content: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 30 },
  topCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  company: {
    flex: 1,
    fontSize: 19,
    fontWeight: '700',
    color: '#1E222C',
    marginRight: 10,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E9EBF1',
  },
  contactName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2A2E39',
  },
  contactPhone: {
    marginTop: 4,
    fontSize: 13.5,
    color: '#7C818D',
  },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EDF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  actionBtnPrimary: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2E7BF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextPrimary: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  actionBtn: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EDF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: '#2E7BF6',
    fontSize: 14,
    fontWeight: '600',
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginBottom: 12,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 12,
  },
  tabText: {
    fontSize: 14.5,
    color: '#6B707C',
  },
  tabTextActive: {
    color: '#2E7BF6',
    fontWeight: '700',
  },
  tabLine: {
    marginTop: 8,
    height: 3,
    width: 26,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  tabLineActive: {
    backgroundColor: '#2E7BF6',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    marginBottom: 12,
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recordDate: {
    fontSize: 12.5,
    color: '#9AA0A6',
  },
  recordContent: {
    marginTop: 10,
    fontSize: 14.5,
    lineHeight: 21,
    color: '#2A2E39',
  },
  nextBox: {
    marginTop: 10,
    backgroundColor: '#F5F8FF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
  },
  nextLabel: {
    fontSize: 13,
    color: '#2E7BF6',
    fontWeight: '600',
    marginRight: 8,
  },
  nextText: {
    flex: 1,
    fontSize: 13.5,
    color: '#3A3E48',
  },
  recordAuthor: {
    marginTop: 10,
    fontSize: 12.5,
    color: '#9AA0A6',
  },
  planTime: {
    fontSize: 14.5,
    color: '#2E7BF6',
    fontWeight: '500',
    marginBottom: 8,
  },
  planTheme: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#1E222C',
    marginRight: 8,
  },
  infoLine: {
    marginTop: 8,
    fontSize: 14,
    color: '#4B505C',
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#EEF0F4',
  },
  infoLabel: {
    width: 82,
    fontSize: 14,
    color: '#7C818D',
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: '#2A2E39',
    lineHeight: 20,
  },
  headerAction: { fontSize: 14, color: '#2E7BF6', fontWeight: '600' },
  qrRow: { marginTop: 10, alignItems: 'flex-start' },
  qrBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, backgroundColor: '#EDF4FF' },
  qrBtnText: { color: '#2E7BF6', fontSize: 13, fontWeight: '600' },
  attachRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  attachImg: { width: 76, height: 76, borderRadius: 8, backgroundColor: '#EEF0F4' },
  qrOverlay: { flex: 1, backgroundColor: 'rgba(10,14,28,0.5)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  qrModal: { width: '100%', maxWidth: 420, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, alignItems: 'center' },
  qrTitle: { fontSize: 18, fontWeight: '700', color: '#1E222C' },
  qrSubtitle: { marginTop: 4, fontSize: 13, color: '#7C818D', textAlign: 'center' },
  qrContent: { flexDirection: 'row', gap: 16, marginTop: 16 },
  qrItem: { alignItems: 'center', width: 150 },
  qrLabel: { marginTop: 8, fontSize: 13.5, fontWeight: '600', color: '#2A2E39' },
  qrCodeText: { marginTop: 4, fontSize: 10, color: '#9AA0A6', textAlign: 'center' },
  qrCloseBtn: { marginTop: 18, height: 40, width: 140, borderRadius: 20, backgroundColor: '#2E7BF6', alignItems: 'center', justifyContent: 'center' },
  qrCloseText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '600' },
});
