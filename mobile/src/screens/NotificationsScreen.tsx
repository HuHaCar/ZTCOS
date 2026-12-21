import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ScreenHeader, TagPill, useToast } from '../components/CosUI';
import { useAppData } from '../data/AppData';
import { useNav } from '../navigation/NavContext';

export default function NotificationsScreen() {
  const { pop, push } = useNav();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData();
  const { show } = useToast();
  const unreadCount = notifications.filter(n => !n.read).length;

  const onPressItem = async (id: number | string, read: boolean, type?: string) => {
    try {
      if (!read) {
        await markNotificationRead(id, true);
      }
      if (type === 'REMINDER') {
        push({ name: 'reminders' });
      }
    } catch (err) {
      show(err instanceof Error ? err.message : '操作失败');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader
        title="消息通知"
        onBack={pop}
        right={
          unreadCount > 0 ? (
            <TouchableOpacity
              hitSlop={8}
              onPress={async () => {
                try {
                  await markAllNotificationsRead();
                  show('已全部标为已读');
                } catch {
                  show('操作失败');
                }
              }}>
              <Text style={styles.readAll}>全部已读</Text>
            </TouchableOpacity>
          ) : null
        }
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {notifications.length === 0 ? <EmptyState text="暂无消息通知" /> : null}
        {notifications.map(item => (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.8}
            style={styles.card}
            onPress={() => onPressItem(item.id, item.read, item.type)}>
            <View style={styles.topRow}>
              <View style={styles.titleRow}>
                {!item.read ? <View style={styles.unreadDot} /> : null}
                <TagPill label={item.title} tone={item.type === 'REMINDER' ? 'orange' : item.type === 'KNOWLEDGE' ? 'green' : 'blue'} size="sm" />
              </View>
              <Text style={styles.time}>{item.time}</Text>
            </View>
            <Text style={[styles.contentText, !item.read && styles.contentUnread]}>{item.content}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F5F9' },
  readAll: { fontSize: 14, color: '#2E7BF6', fontWeight: '500' },
  content: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 26 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F04438',
  },
  time: {
    fontSize: 12,
    color: '#9AA0A6',
  },
  contentText: {
    marginTop: 10,
    fontSize: 14.5,
    lineHeight: 21,
    color: '#5C626E',
  },
  contentUnread: {
    color: '#1F232E',
    fontWeight: '500',
  },
});
