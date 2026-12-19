import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PhoneIcon } from '../components/CosIcons';
import { EmptyState, RibbonBadge, ScreenHeader, TagPill, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

type DetailTab = '跟进记录' | '拜访计划' | '基本信息';

export default function CustomerDetailScreen({ customerId }: { customerId: string }) {
  const { pop, push } = useNav();
  const { customers, plans } = useAppData();
  const { show } = useToast();
  const [tab, setTab] = useState<DetailTab>('跟进记录');
  const customer = useMemo(() => customers.find(c => c.id === customerId), [customers, customerId]);

  if (!customer) {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <ScreenHeader title="客户详情" onBack={pop} />
        <EmptyState text="客户不存在或已删除" />
      </SafeAreaView>
    );
  }

  const customerPlans = plans.filter(
    p => p.customerId === customer.id || p.companyName.includes(customer.name.slice(0, 4)),
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="客户详情" onBack={pop} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.topCard}>
          <View style={styles.titleRow}>
            <Text style={styles.company}>{customer.name}</Text>
            {customer.ribbon ? <RibbonBadge label={customer.ribbon} tone="blue" /> : null}
          </View>
          <View style={styles.tagsRow}>
            <TagPill label={customer.type} tone={customer.type === '成交客户' ? 'cyan' : 'blue'} />
            {customer.tags.map((tag, idx) => (
              <TagPill key={tag.label + idx} label={tag.label} tone={tag.tone} />
            ))}
          </View>

          <View style={styles.contactRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.contactName}>
                {customer.contactName} · {customer.contactTitle}
              </Text>
              <Text style={styles.contactPhone}>{customer.phone}</Text>
            </View>
            <TouchableOpacity
              style={styles.callBtn}
              activeOpacity={0.8}
              onPress={() => show(`正在拨打 ${customer.phone}（演示）`)}>
              <PhoneIcon size={20} color="#2E7BF6" />
            </TouchableOpacity>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.actionBtnPrimary}
              activeOpacity={0.85}
              onPress={() => push({ name: 'newFollow', customerId: customer.id })}>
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
          customer.follows.length === 0 ? (
            <EmptyState text="暂无跟进记录，点击「写跟进」添加" />
          ) : (
            customer.follows.map(record => (
              <View key={record.id} style={styles.card}>
                <View style={styles.recordHeader}>
                  <TagPill label={record.method} tone={record.method === '上门' ? 'purple' : 'blue'} />
                  <Text style={styles.recordDate}>{record.date}</Text>
                </View>
                <Text style={styles.recordContent}>{record.content}</Text>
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
          customerPlans.length === 0 ? (
            <EmptyState text="暂无拜访计划" />
          ) : (
            customerPlans.map(plan => (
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
              ['客户类型', customer.type],
              ['所属行业', customer.industry],
              ['客户来源', customer.source],
              ['负责人', customer.owner],
              ['创建时间', customer.createdAt],
              ['客户地址', customer.address],
              ['备注', customer.remark],
            ].map(([label, value]) => (
              <View key={label} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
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
});
