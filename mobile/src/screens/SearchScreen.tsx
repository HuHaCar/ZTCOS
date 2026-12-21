import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SearchIcon } from '../components/CosIcons';
import { EmptyState, RibbonBadge, TagPill } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

const HOT_KEYWORDS = ['云途物流', '北京奥库', '王海', '138001', '华慧东方'];

export default function SearchScreen({ initialQuery }: { initialQuery?: string }) {
  const { pop, push } = useNav();
  const { customers } = useAppData();
  const [query, setQuery] = useState(initialQuery ?? '');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [];
    }
    return customers.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        (c.contactName ?? '').toLowerCase().includes(q) ||
        (c.phone ?? '').includes(q),
    );
  }, [customers, query]);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={pop} hitSlop={10} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>取消</Text>
        </TouchableOpacity>
        <View style={styles.searchBox}>
          <SearchIcon size={19} color="#9DA2AE" strokeWidth={2} />
          <TextInput
            autoFocus
            style={styles.input}
            placeholder="搜索客户 / 联系人 / 手机号"
            placeholderTextColor="#A8ACB7"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {query.trim() === '' ? (
          <>
            <Text style={styles.sectionTitle}>热门搜索</Text>
            <View style={styles.keywordRow}>
              {HOT_KEYWORDS.map(word => (
                <TouchableOpacity
                  key={word}
                  activeOpacity={0.8}
                  style={styles.keywordChip}
                  onPress={() => setQuery(word)}>
                  <Text style={styles.keywordText}>{word}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : results.length === 0 ? (
          <EmptyState text="没有找到相关客户" />
        ) : (
          results.map(customer => (
            <TouchableOpacity
              key={customer.id}
              activeOpacity={0.8}
              style={styles.card}
              onPress={() => push({ name: 'customerDetail', customerId: customer.id })}>
              <View style={styles.cardTop}>
                <Text style={styles.name} numberOfLines={1}>
                  {customer.name}
                </Text>
                {customer.ribbon ? <RibbonBadge label={customer.ribbon} tone="blue" /> : null}
              </View>
              <View style={styles.tagsRow}>
                <TagPill label={customer.type} tone={customer.type === '成交客户' ? 'cyan' : 'blue'} />
                <Text style={styles.subText}>
                  {customer.contactName} · {customer.phone}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F5F9' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  cancelBtn: {
    paddingVertical: 6,
  },
  cancelText: {
    fontSize: 15,
    color: '#5C626E',
  },
  searchBox: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F3F4F7',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: '#222631',
    paddingVertical: 0,
  },
  content: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 26,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3A3E48',
    marginBottom: 12,
  },
  keywordRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  keywordChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  keywordText: {
    fontSize: 14,
    color: '#3A3E48',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    marginBottom: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#1E222C',
    marginRight: 10,
  },
  tagsRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  subText: {
    fontSize: 13,
    color: '#7C818D',
  },
});
