import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FilterIcon, PlusIcon } from '../components/CosIcons';
import { RibbonBadge, ScreenHeader, TagPill, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

export default function VisitPlansScreen() {
  const { pop, push } = useNav();
  const { plans } = useAppData();
  const { show } = useToast();

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader
        title="访客计划"
        onBack={pop}
        right={
          <TouchableOpacity hitSlop={10} onPress={() => show('筛选：已展示全部访客计划（演示）')}>
            <FilterIcon size={23} color="#7F8490" />
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {plans.map(plan => (
          <TouchableOpacity
            key={plan.id}
            activeOpacity={0.85}
            style={styles.card}
            onPress={() => push({ name: 'newPlan', planId: plan.id })}>
            <Text style={styles.timeText}>
              {plan.date} {plan.startTime}–{plan.endTime}
            </Text>
            <View style={styles.bodyRow}>
              <View style={styles.accent} />
              <View style={styles.bodyContent}>
                <View style={styles.titleRow}>
                  <Text style={styles.theme} numberOfLines={1}>
                    {plan.theme}
                  </Text>
                  {plan.status === '已取消' ? (
                    <TagPill label="已取消" tone="gray" />
                  ) : (
                    <RibbonBadge label={plan.status} tone={plan.status === '未开始' ? 'green' : 'blue'} />
                  )}
                </View>
                <View style={styles.divider} />
                <Text style={styles.company}>{plan.companyName}</Text>
                <View style={styles.infoRow}>
                  <Text style={styles.label}>拜访目的</Text>
                  <Text style={styles.value}>{plan.purpose}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.label}>拜访人</Text>
                  <Text style={styles.value}>{plan.visitor}</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
        <View style={{ height: 90 }} />
      </ScrollView>
      <TouchableOpacity activeOpacity={0.85} style={styles.fab} onPress={() => push({ name: 'newPlan' })}>
        <PlusIcon size={28} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F5F9' },
  content: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 16,
    marginBottom: 12,
    shadowColor: '#23306B',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  timeText: {
    fontSize: 15.5,
    color: '#2E7BF6',
    fontWeight: '500',
    marginBottom: 10,
  },
  bodyRow: { flexDirection: 'row' },
  accent: {
    width: 3,
    borderRadius: 2,
    backgroundColor: '#2E7BF6',
    marginRight: 14,
  },
  bodyContent: { flex: 1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  theme: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#1E222C',
    marginRight: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#E9EBF1',
    marginVertical: 10,
  },
  company: {
    fontSize: 15.5,
    color: '#2A2E39',
    marginBottom: 9,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  label: {
    fontSize: 14.5,
    color: '#7C818D',
    width: 68,
  },
  value: {
    flex: 1,
    fontSize: 14.5,
    color: '#2A2E39',
  },
  fab: {
    position: 'absolute',
    right: 22,
    bottom: 32,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2E7BF6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2E7BF6',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
});
