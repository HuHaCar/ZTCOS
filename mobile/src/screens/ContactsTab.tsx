import React, { useMemo, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PhoneIcon, SearchIcon } from '../components/CosIcons';
import { EmptyState, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

export default function ContactsTab() {
  const insets = useSafeAreaInsets();
  const { push } = useNav();
  const { contacts: apiContacts } = useAppData();
  const { show } = useToast();
  const [query, setQuery] = useState('');

  // 头像底色在视图层按序号分配；联系人数据本身来自 GET /api/contacts。
  const contacts = useMemo(
    () =>
      apiContacts.map((c, idx) => ({
        ...c,
        color: ['#5B7CFA', '#2DBE88', '#F5A623', '#8A63F4', '#E85D75', '#19B6A4'][idx % 6],
      })),
    [apiContacts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return contacts;
    }
    return contacts.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.customerName.toLowerCase().includes(q),
    );
  }, [contacts, query]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>联系人</Text>
        <View style={styles.searchBox}>
          <SearchIcon size={20} color="#9DA2AE" strokeWidth={2} />
          <TextInput
            style={styles.searchInput}
            placeholder="搜索联系人/客户/手机"
            placeholderTextColor="#A8ACB7"
            value={query}
            onChangeText={setQuery}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState text="暂无联系人" />
        ) : (
          filtered.map(contact => (
            <TouchableOpacity
              key={contact.id}
              activeOpacity={0.8}
              style={styles.card}
              onPress={() => push({ name: 'customerDetail', customerId: contact.customerId })}>
              <View style={[styles.avatar, { backgroundColor: contact.color }]}>
                <Text style={styles.avatarText}>{contact.name.slice(0, 1)}</Text>
              </View>
              <View style={styles.info}>
                <View style={styles.nameRow}>
                  <Text style={styles.name}>{contact.name}</Text>
                  <Text style={styles.titleText} numberOfLines={1}>
                    {contact.title}
                  </Text>
                </View>
                <Text style={styles.company} numberOfLines={1}>
                  {contact.customerName}
                </Text>
              </View>
              <TouchableOpacity
                hitSlop={8}
                style={styles.phoneBtn}
                onPress={() => {
                  const phone = contact.phone;
                  Linking.openURL('tel:' + phone).catch(() => show('当前设备不支持拨号：' + phone));
                }}>
                <PhoneIcon size={20} color="#2E7BF6" />
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F2F3F8' },
  headerArea: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1B1F29',
    marginBottom: 14,
  },
  searchBox: {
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
    fontSize: 15,
    color: '#222631',
    paddingVertical: 0,
  },
  listContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 26,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E222C',
  },
  titleText: {
    marginLeft: 8,
    fontSize: 12.5,
    color: '#7C818D',
    flexShrink: 1,
  },
  company: {
    marginTop: 4,
    fontSize: 13.5,
    color: '#6B707C',
  },
  phoneBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EDF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
