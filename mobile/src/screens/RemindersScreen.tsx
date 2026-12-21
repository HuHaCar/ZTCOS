import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircleIcon, CircleOutlineIcon } from '../components/CosIcons';
import { EmptyState, ScreenHeader, TagPill, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

type ReminderTab = '待处理' | '已完成';

export default function RemindersScreen() {
  const { pop, push } = useNav();
  const openNew = () => push({ name: 'newReminder' });
  const { reminders, toggleReminder } = useAppData();
  const { show } = useToast();
  const [tab, setTab] = useState<ReminderTab>('待处理');

  const pendingCount = reminders.filter(r => !r.done).length;
  const doneCount = reminders.filter(r => r.done).length;

  const list = useMemo(
    () => reminders.filter(r => (tab === '待处理' ? !r.done : r.done)),
    [reminders, tab],
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader
        title="跟进提醒"
        onBack={pop}
        right={
          <TouchableOpacity hitSlop={8} onPress={openNew}>
            <Text style={{ color: '#2E7BF6', fontSize: 14, fontWeight: '600' }}>新增</Text>
          </TouchableOpacity>
        }
      />
      <View style={styles.tabsRow}>
        {(
          [
            { key: '待处理', count: pendingCount },
            { key: '已完成', count: doneCount },
          ] as const
        ).map(item => {
          const active = tab === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.75}
              style={styles.tabBtn}
              onPress={() => setTab(item.key)}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {item.key}（{item.count}）
              </Text>
              <View style={[styles.tabLine, active && styles.tabLineActive]} />
            </TouchableOpacity>
          );
        })}
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {list.length === 0 ? (
          <EmptyState text={tab === '待处理' ? '太棒了，没有待处理的提醒' : '暂无已完成的提醒'} />
        ) : (
          list.map(item => (
            <View key={item.id} style={styles.card}>
              <TouchableOpacity
                hitSlop={10}
                style={styles.checkBtn}
                onPress={async () => {
                  try {
                    await toggleReminder(item.id, !item.done);
                  } catch (err) {
                    show(err instanceof Error ? err.message : '操作失败，请稍后重试');
                  }
                }}>
                {item.done ? (
                  <CheckCircleIcon size={23} color="#2DBE88" />
                ) : (
                  <CircleOutlineIcon size={23} color={item.overdue ? '#E86A65' : '#C4C8D2'} />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                style={{ flex: 1 }}
                onPress={() => push({ name: 'customerDetail', customerId: item.customerId })}>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.title, item.done && styles.titleDone]}
                    numberOfLines={2}>
                    {item.title}
                  </Text>
                  {!item.done && item.overdue ? <TagPill label="已超时" tone="red" size="sm" /> : null}
                </View>
                <Text style={styles.customer}>{item.customerName}</Text>
                <Text style={styles.due}>提醒时间：{item.due}</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F5F9' },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E9EBF1',
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 6,
  },
  tabText: {
    fontSize: 15,
    color: '#6B707C',
  },
  tabTextActive: {
    color: '#2E7BF6',
    fontWeight: '700',
  },
  tabLine: {
    marginTop: 8,
    height: 3,
    width: 28,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  tabLineActive: {
    backgroundColor: '#2E7BF6',
  },
  content: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 26,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  checkBtn: {
    marginRight: 12,
    marginTop: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#1F232E',
    lineHeight: 21,
  },
  titleDone: {
    color: '#9AA0A6',
    textDecorationLine: 'line-through',
    fontWeight: '500',
  },
  customer: {
    marginTop: 6,
    fontSize: 13.5,
    color: '#5C626E',
  },
  due: {
    marginTop: 4,
    fontSize: 12.5,
    color: '#9AA0A6',
  },
});
