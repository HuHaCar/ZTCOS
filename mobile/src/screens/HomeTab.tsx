import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest } from '../api/client';
import {
  BellGlyph,
  BookGlyph,
  ChevronRightIcon,
  FollowGlyph,
  LeadGlyph,
  MenuLinesIcon,
  PinGlyph,
  PlanGlyph,
  ScanIcon,
  SearchIcon,
} from '../components/CosIcons';
import { RibbonBadge, useToast } from '../components/CosUI';
import { HomeSummary } from '../data/types';
import { useNav } from '../navigation/NavContext';

const WEEK_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

const TOOLS = [
  { key: 'newLead', label: '新增线索', color: '#19B8F5', Glyph: LeadGlyph },
  { key: 'newPlan', label: '新增计划', color: '#7A63F5', Glyph: PlanGlyph },
  { key: 'newFollow', label: '新增跟进', color: '#F47C7C', Glyph: FollowGlyph },
  { key: 'reminders', label: '跟进提醒', color: '#19B8F5', Glyph: BellGlyph },
  { key: 'knowledge', label: '知识库', color: '#17C7A9', Glyph: BookGlyph },
  { key: 'checkin', label: '拜访签到', color: '#F5B43C', Glyph: PinGlyph },
] as const;

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  return d;
}

function buildWeekDates(weekStartIso: string) {
  const start = new Date(weekStartIso + 'T00:00:00');
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return { day: d.getDate(), date: toIsoDate(d), dot: false };
  });
}

export default function HomeTab({ onOpenMenu }: { onOpenMenu: () => void }) {
  const insets = useSafeAreaInsets();
  const { push } = useNav();
  const { show } = useToast();
  const today = useMemo(() => toIsoDate(new Date()), []);
  const weekStart = useMemo(() => toIsoDate(startOfWeek(new Date())), []);
  const [selectedDate, setSelectedDate] = useState(today);
  const [weekDates, setWeekDates] = useState(() => buildWeekDates(weekStart));
  const [summary, setSummary] = useState<HomeSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const loadHome = useCallback(
    async (date: string) => {
      setLoading(true);
      try {
        const data = await apiRequest<HomeSummary>(`/api/home?weekStart=${weekStart}&date=${date}`);
        setSummary(data);
        if (data.weekDates?.length) {
          setWeekDates(data.weekDates);
        }
      } catch (err) {
        show(err instanceof Error ? err.message : '加载首页数据失败');
      } finally {
        setLoading(false);
      }
    },
    [weekStart, show],
  );

  useEffect(() => {
    loadHome(selectedDate);
  }, [selectedDate, loadHome]);

  const openTool = (key: (typeof TOOLS)[number]['key']) => {
    if (key === 'newLead') {
      push({ name: 'newLead' });
    } else if (key === 'newPlan') {
      push({ name: 'newPlan' });
    } else if (key === 'newFollow') {
      push({ name: 'newFollow' });
    } else if (key === 'reminders') {
      push({ name: 'reminders' });
    } else if (key === 'knowledge') {
      push({ name: 'knowledge' });
    } else {
      push({ name: 'checkin' });
    }
  };

  const plans = summary?.plans ?? [];
  const reminderCount = summary?.reminderCount ?? 0;

  // 上半部分固定高度且最多显示两条拜访；只有超过两条时才显示“更多”。
  const visiblePlans = plans.slice(0, 2);
  const hasMore = plans.length > 2;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.content}>
        <LinearGradient
          colors={['#5A65F5', '#447CF7', '#3E8DF7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}>
          <View style={styles.heroCircleOne} pointerEvents="none" />
          <View style={styles.heroCircleTwo} pointerEvents="none" />
          <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
            <TouchableOpacity activeOpacity={0.8} style={styles.menuBtn} onPress={onOpenMenu}>
              <MenuLinesIcon size={22} />
            </TouchableOpacity>
            <View style={styles.topRight}>
              <TouchableOpacity hitSlop={10} onPress={() => push({ name: 'search' })}>
                <SearchIcon size={25} />
              </TouchableOpacity>
              <TouchableOpacity hitSlop={10} style={{ marginLeft: 20 }} onPress={() => push({ name: 'scan', mode: 'customer' })}>
                <ScanIcon size={25} />
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        {/* Calendar + visits sheet overlapping the gradient header */}
        <View style={styles.sheet}>
          <View style={styles.weekRow}>
            {WEEK_LABELS.map(d => (
              <Text key={d} style={styles.weekDayLabel}>
                {d}
              </Text>
            ))}
          </View>
          <View style={styles.dateRow}>
            {weekDates.map(item => {
              const active = item.date === selectedDate;
              return (
                <TouchableOpacity
                  key={item.date}
                  activeOpacity={0.7}
                  onPress={() => setSelectedDate(item.date)}
                  style={styles.dateCell}>
                  <View style={[styles.dateCircle, active && styles.dateCircleActive]}>
                    <Text
                      style={[
                        styles.dateText,
                        item.date === today && styles.dateTextBlue,
                        active && styles.dateTextActive,
                      ]}>
                      {item.day}
                    </Text>
                  </View>
                  {item.dot ? <View style={styles.dateDot} /> : <View style={{ height: 5 }} />}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.planArea}>
            {loading && !summary ? (
              <ActivityIndicator style={{ marginVertical: 20 }} color="#2E7BF6" />
            ) : null}

            {!loading && plans.length === 0 ? (
              <View style={styles.emptyPlans}>
                <Text style={styles.emptyPlansText}>当日暂无拜访安排</Text>
              </View>
            ) : null}

            {visiblePlans.map(plan => (
              <View key={plan.id} style={styles.planBlock}>
                <Text style={styles.planTime}>
                  {plan.date} {plan.startTime}–{plan.endTime}
                </Text>
                <View style={styles.planBody}>
                  <View style={styles.planAccent} />
                  <View style={styles.planContent}>
                    <View style={styles.planTitleRow}>
                      <Text style={styles.planTheme} numberOfLines={1}>
                        {plan.theme}
                      </Text>
                      <RibbonBadge label={plan.status} tone={plan.status === '未开始' ? 'green' : 'blue'} />
                    </View>
                    <View style={styles.planDivider} />
                    <Text style={styles.planCompany} numberOfLines={1}>
                      {plan.companyName}
                    </Text>
                    <View style={styles.planLineRow}>
                      <Text style={styles.planLabel}>目的</Text>
                      <Text style={styles.planValue} numberOfLines={1}>
                        {plan.purpose}
                      </Text>
                    </View>
                    {plan.remark ? (
                      <View style={styles.planLineRow}>
                        <Text style={styles.planLabel}>备注</Text>
                        <Text style={styles.planValue} numberOfLines={1}>
                          {plan.remark}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.moreWrap}>
            {hasMore ? (
              <TouchableOpacity activeOpacity={0.7} style={styles.moreRow} onPress={() => push({ name: 'plans' })}>
                <Text style={styles.moreText}>更多</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <ChevronRightIcon size={15} color="#8C919C" />
                  <ChevronRightIcon size={15} color="#8C919C" />
                </View>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <View style={styles.toolsSection}>
          <Text style={styles.toolsTitle}>销售工具</Text>
          <View style={styles.toolsGrid}>
            {TOOLS.map(tool => {
              const badge = tool.key === 'reminders' ? reminderCount : 0;
              return (
                <TouchableOpacity
                  key={tool.key}
                  activeOpacity={0.75}
                  style={styles.toolItem}
                  onPress={() => openTool(tool.key)}>
                  <View style={[styles.toolIconWrap, { backgroundColor: tool.color }]}>
                    <tool.Glyph size={28} />
                    {badge > 0 ? (
                      <View style={styles.toolBadge}>
                        <Text style={styles.toolBadgeText}>{badge}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.toolLabel}>{tool.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F3F4F8' },
  content: { flex: 1 },
  hero: {
    height: 180,
    borderTopLeftRadius: 0,
  },
  heroCircleOne: {
    position: 'absolute',
    top: -60,
    left: -50,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroCircleTwo: {
    position: 'absolute',
    bottom: -70,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  topBar: {
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sheet: {
    marginTop: -72,
    marginHorizontal: 0,
    backgroundColor: '#F7F8FB',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 6,
    height: 400,
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekDayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    color: '#7B808C',
  },
  dateRow: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 10,
  },
  dateCell: {
    flex: 1,
    alignItems: 'center',
  },
  dateCircle: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateCircleActive: {
    backgroundColor: '#E1EAFF',
  },
  dateText: {
    fontSize: 18,
    color: '#1F232E',
    fontWeight: '500',
  },
  dateTextBlue: {
    color: '#2E7BF6',
  },
  dateTextActive: {
    color: '#2E7BF6',
    fontWeight: '600',
  },
  dateDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#2E7BF6',
    marginTop: 3,
  },
  emptyPlans: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyPlansText: {
    fontSize: 14,
    color: '#9AA0A6',
  },
  planArea: { height: 272, overflow: 'hidden' },
  planBlock: {
    marginBottom: 8,
  },
  planTime: {
    fontSize: 15,
    color: '#2E7BF6',
    marginBottom: 6,
    fontWeight: '500',
  },
  planBody: {
    flexDirection: 'row',
  },
  planAccent: {
    width: 3,
    borderRadius: 2,
    backgroundColor: '#2E7BF6',
    marginRight: 14,
  },
  planContent: {
    flex: 1,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planTheme: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#1E222C',
    marginRight: 8,
  },
  planDivider: {
    height: 1,
    backgroundColor: '#E9EBF1',
    marginVertical: 6,
  },
  planCompany: {
    fontSize: 15,
    color: '#2A2E39',
    marginBottom: 5,
  },
  planLineRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  planLabel: {
    fontSize: 14.5,
    color: '#7C818D',
    marginRight: 10,
  },
  planValue: {
    flex: 1,
    fontSize: 14.5,
    color: '#2A2E39',
  },
  moreRow: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 0,
    paddingBottom: 0,
  },
  moreWrap: { height: 28, justifyContent: 'center' },
  moreText: {
    fontSize: 15,
    color: '#8C919C',
    marginRight: 2,
  },
  toolsSection: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  toolsTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#222631',
    marginBottom: 8,
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  toolItem: {
    width: '33.33%',
    alignItems: 'center',
    marginBottom: 8,
  },
  toolIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#F04438',
    borderWidth: 1.5,
    borderColor: '#F3F4F8',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toolBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  toolLabel: {
    marginTop: 6,
    fontSize: 14.5,
    color: '#343843',
    fontWeight: '500',
  },
});
