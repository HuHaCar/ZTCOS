import React, { useCallback, useEffect, useState } from 'react';
import {
  BackHandler,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import {
  BellGlyph,
  BookGlyph,
  ContactsTabIcon,
  CustomersTabIcon,
  HomeTabIcon,
  PinGlyph,
  PlanGlyph,
  UserBadgeIcon,
} from '../components/CosIcons';
import { useNav } from '../navigation/NavContext';
import ContactsTab from './ContactsTab';
import CustomersTab from './CustomersTab';
import HomeTab from './HomeTab';

type TabKey = 'home' | 'customers' | 'contacts';

export default function MainScreen() {
  const insets = useSafeAreaInsets();
  const { push } = useNav();
  const { user, logout } = useAuth();
  const [tab, setTab] = useState<TabKey>('home');
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (menuOpen) {
        setMenuOpen(false);
        return true;
      }
      if (tab !== 'home') {
        setTab('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [menuOpen, tab]);

  const go = (target: TabKey | 'plans' | 'checkin' | 'reminders' | 'knowledge' | 'notifications') => {
    setMenuOpen(false);
    if (target === 'home' || target === 'customers' || target === 'contacts') {
      setTab(target);
      return;
    }
    if (target === 'plans') {
      push({ name: 'plans' });
    } else if (target === 'checkin') {
      push({ name: 'checkin' });
    } else if (target === 'reminders') {
      push({ name: 'reminders' });
    } else if (target === 'knowledge') {
      push({ name: 'knowledge' });
    } else if (target === 'notifications') {
      push({ name: 'notifications' });
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        {tab === 'home' ? <HomeTab onOpenMenu={() => setMenuOpen(true)} /> : null}
        {tab === 'customers' ? <CustomersTab /> : null}
        {tab === 'contacts' ? <ContactsTab /> : null}
      </View>

      {/* Bottom tab bar */}
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <TouchableOpacity style={styles.tabItem} activeOpacity={0.7} onPress={() => setTab('home')}>
          <HomeTabIcon size={25} color={tab === 'home' ? '#2E7BF6' : '#9AA0A6'} />
          <Text style={[styles.tabLabel, tab === 'home' && styles.tabLabelActive]}>首页</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} activeOpacity={0.7} onPress={() => setTab('customers')}>
          <CustomersTabIcon size={25} color={tab === 'customers' ? '#2E7BF6' : '#9AA0A6'} />
          <Text style={[styles.tabLabel, tab === 'customers' && styles.tabLabelActive]}>客户管理</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} activeOpacity={0.7} onPress={() => setTab('contacts')}>
          <ContactsTabIcon size={25} color={tab === 'contacts' ? '#2E7BF6' : '#9AA0A6'} />
          <Text style={[styles.tabLabel, tab === 'contacts' && styles.tabLabelActive]}>联系人</Text>
        </TouchableOpacity>
      </View>

      {/* Side drawer opened from the home hamburger button */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={closeMenu}>
        <View style={styles.drawerOverlay}>
          <Pressable style={styles.drawerBackdrop} onPress={closeMenu} />
          <View style={[styles.drawerPanel, { paddingTop: insets.top }]}>
            <View style={styles.drawerHeader}>
              <View style={styles.drawerAvatar}>
                <UserBadgeIcon size={58} color="#FFFFFF" />
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.drawerName}>{user?.displayName ?? '陶渊明'}</Text>
                <Text style={styles.drawerRole}>{user?.role ?? '销售一部'}</Text>
              </View>
            </View>
            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
              {(
                [
                  { key: 'home', label: '首页工作台', color: '#2E7BF6', Icon: HomeTabIcon },
                  { key: 'customers', label: '客户管理', color: '#2E7BF6', Icon: CustomersTabIcon },
                  { key: 'contacts', label: '联系人', color: '#2E7BF6', Icon: ContactsTabIcon },
                  { key: 'plans', label: '访客计划', color: '#7A63F5', Icon: PlanGlyph },
                  { key: 'checkin', label: '拜访签到', color: '#F5B43C', Icon: PinGlyph },
                  { key: 'reminders', label: '跟进提醒', color: '#19B8F5', Icon: BellGlyph },
                  { key: 'knowledge', label: '知识库', color: '#17C7A9', Icon: BookGlyph },
                  { key: 'notifications', label: '消息通知', color: '#F47C7C', Icon: BellGlyph },
                ] as const
              ).map(item => (
                <TouchableOpacity
                  key={item.key}
                  activeOpacity={0.75}
                  style={styles.drawerItem}
                  onPress={() => go(item.key)}>
                  <View style={[styles.drawerItemIcon, { backgroundColor: item.color }]}>
                    <item.Icon size={20} color="#FFFFFF" />
                  </View>
                  <Text style={styles.drawerItemText}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.logoutBtn}
              onPress={async () => {
                setMenuOpen(false);
                await logout();
              }}>
              <Text style={styles.logoutText}>退出登录</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F3F4F8' },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingHorizontal: 24,
    shadowColor: '#1B2B7A',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  tabLabel: {
    marginTop: 3,
    fontSize: 12,
    color: '#9AA0A6',
    fontWeight: '500',
  },
  tabLabelActive: {
    color: '#2E7BF6',
    fontWeight: '600',
  },
  drawerOverlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(10,14,28,0.45)',
  },
  drawerBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  drawerPanel: {
    width: '76%',
    maxWidth: 320,
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 26,
    paddingBottom: 22,
    backgroundColor: '#F2F6FF',
  },
  drawerAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#4A7CF7',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  drawerName: {
    fontSize: 19,
    fontWeight: '700',
    color: '#1E222C',
  },
  drawerRole: {
    marginTop: 4,
    fontSize: 13,
    color: '#6B707C',
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  drawerItemIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerItemText: {
    marginLeft: 14,
    fontSize: 15.5,
    color: '#2A2E39',
    fontWeight: '500',
  },
  logoutBtn: {
    marginHorizontal: 20,
    marginBottom: 26,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.2,
    borderColor: '#F3D2D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: 15,
    color: '#E5484D',
    fontWeight: '600',
  },
});
