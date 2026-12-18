import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ApiError, UserDto, apiRequest } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { LogoMark, ShieldIcon } from '../components/icons';
import { colors } from '../theme';

// Placeholder landing page shown after login; the real 首页工作台 will replace it next.
export default function HomeScreen() {
  const { user, logout } = useAuth();
  const [me, setMe] = useState<UserDto | null>(null);
  const [meError, setMeError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    // Calls a protected endpoint to prove the Bearer access token (and auto-refresh) works.
    apiRequest<UserDto>('/api/auth/me')
      .then(data => {
        if (active) {
          setMe(data);
        }
      })
      .catch(err => {
        if (active) {
          setMeError(err instanceof ApiError ? err.message : '获取用户信息失败');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[colors.brandStart, colors.brandBlue, colors.brandEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerBg}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerRow}>
            <View style={styles.logoSmall}>
              <LogoMark size={26} />
            </View>
            <Text style={styles.headerTitle}>ZTCOS</Text>
          </View>
          <Text style={styles.hello}>你好，{user?.displayName ?? '同事'}</Text>
          <Text style={styles.roleText}>工号 {user?.username} · {user?.role}</Text>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>登录成功</Text>
        <Text style={styles.cardSubtitle}>双 Token 机制已生效</Text>

        <View style={styles.tokenRow}>
          <View style={styles.tokenChip}>
            <Text style={styles.tokenChipLabel}>Access Token</Text>
            <Text style={styles.tokenChipValue}>30 分钟</Text>
          </View>
          <View style={styles.tokenChip}>
            <Text style={styles.tokenChipLabel}>Refresh Token</Text>
            <Text style={styles.tokenChipValue}>2 天（自动续期）</Text>
          </View>
        </View>

        <View style={styles.meBox}>
          <View style={styles.meHeader}>
            <ShieldIcon size={14} color={colors.success} />
            <Text style={styles.meTitle}>受保护接口 /api/auth/me</Text>
          </View>
          {loading ? (
            <ActivityIndicator style={styles.meLoading} color={colors.brandBlue} />
          ) : meError ? (
            <Text style={styles.meError}>{meError}</Text>
          ) : (
            <Text style={styles.meText}>
              {me?.displayName}（{me?.username}） · {me?.role}
            </Text>
          )}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.logoutBtn}
          disabled={loggingOut}
          onPress={handleLogout}>
          {loggingOut ? (
            <ActivityIndicator color={colors.danger} />
          ) : (
            <Text style={styles.logoutText}>退出登录</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F3F4F8',
  },
  headerBg: {
    paddingHorizontal: 22,
    paddingBottom: 72,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  logoSmall: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    marginLeft: 10,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
    color: '#FFFFFF',
  },
  hello: {
    marginTop: 22,
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  roleText: {
    marginTop: 8,
    fontSize: 13,
    color: 'rgba(255,255,255,0.82)',
  },
  card: {
    marginTop: -48,
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    shadowColor: '#1B2B7A',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cardSubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: colors.textSecondary,
  },
  tokenRow: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 12,
  },
  tokenChip: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  tokenChipLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  tokenChipValue: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: '700',
    color: colors.brandBlue,
  },
  meBox: {
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4F3EA',
    backgroundColor: '#F4FBF7',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  meHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  meTitle: {
    fontSize: 12,
    color: colors.success,
    fontWeight: '600',
  },
  meLoading: {
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  meText: {
    marginTop: 8,
    fontSize: 14,
    color: colors.textPrimary,
  },
  meError: {
    marginTop: 8,
    fontSize: 13,
    color: colors.danger,
  },
  logoutBtn: {
    marginTop: 22,
    height: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#F6D4D5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.danger,
  },
});
