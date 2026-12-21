import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FilterIcon, SearchIcon } from '../components/CosIcons';
import { EmptyState, RibbonBadge, TagPill, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { CustomerType } from '../data/types';
import { useNav } from '../navigation/NavContext';

const TABS: Array<{ label: string; type: CustomerType | '全部' }> = [
  { label: '全部', type: '全部' },
  { label: '线索', type: '线索' },
  { label: '潜在', type: '潜在客户' },
  { label: '签约', type: '签约客户' },
  { label: '成交', type: '成交客户' },
];

export default function CustomersTab() {
  const insets = useSafeAreaInsets();
  const { push } = useNav();
  const { customers } = useAppData();
  const { show } = useToast();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>(TABS[0]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter(c => {
      const matchTab = activeTab.type === '全部' || c.type === activeTab.type;
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.contactName ?? '').toLowerCase().includes(q) ||
        (c.phone ?? '').includes(q);
      return matchTab && matchQuery;
    });
  }, [customers, query, activeTab]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.searchArea}>
        <View style={styles.searchBox}>
          <SearchIcon size={20} color="#9DA2AE" strokeWidth={2} />
          <TextInput
            style={styles.searchInput}
            placeholder="客户/联系人/手机"
            placeholderTextColor="#A8ACB7"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity hitSlop={10} style={styles.filterBtn} onPress={() => show('筛选：已展示全部客户（演示）')}>
          <FilterIcon size={23} color="#8D929E" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabsRow}>
        {TABS.map(tab => {
          const active = tab.label === activeTab.label;
          return (
            <TouchableOpacity
              key={tab.label}
              activeOpacity={0.75}
              style={styles.tabBtn}
              onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
              <View style={[styles.tabUnderline, active && styles.tabUnderlineActive]} />
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}>
        {list.length === 0 ? (
          <EmptyState text="暂无符合条件的客户" />
        ) : (
          list.map(customer => (
            <TouchableOpacity
              key={customer.id}
              activeOpacity={0.8}
              style={styles.card}
              onPress={() => push({ name: 'customerDetail', customerId: customer.id })}>
              <View style={styles.cardTop}>
                <Text style={styles.companyName} numberOfLines={1}>
                  {customer.name}
                </Text>
                <View style={styles.typePillWrap}>
                  <TagPill label={customer.type} tone={customer.type === '成交客户' ? 'cyan' : 'blue'} />
                </View>
                {customer.ribbon ? <RibbonBadge label={customer.ribbon} tone="blue" /> : null}
              </View>
              <View style={styles.tagsRow}>
                {customer.tags.map((tag, index) => (
                  <TagPill key={tag.label + index} label={tag.label} tone={tag.tone} />
                ))}
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F2F3F8' },
  searchArea: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
  },
  searchBox: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F3F4F7',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15.5,
    color: '#222631',
    paddingVertical: 0,
  },
  filterBtn: {
    marginLeft: 12,
    padding: 2,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingBottom: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E8EAF0',
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 6,
  },
  tabText: {
    fontSize: 15.5,
    color: '#5C626E',
  },
  tabTextActive: {
    color: '#2E7BF6',
    fontWeight: '700',
  },
  tabUnderline: {
    marginTop: 6,
    height: 3,
    width: 26,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  tabUnderlineActive: {
    backgroundColor: '#2E7BF6',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 26,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    shadowColor: '#23306B',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  companyName: {
    flexShrink: 1,
    fontSize: 15.5,
    fontWeight: '700',
    color: '#1E222C',
    marginRight: 8,
  },
  typePillWrap: {
    marginRight: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
});
