import { Platform } from 'react-native';

/** 将 "YYYY-MM-DD HH:mm"（兼容 T 分隔和秒）解析为本地时间。 */
export function parseLocalDateTime(value: string): Date | null {
  const normalized = value.trim().replace(/\//g, '-').replace('T', ' ');
  const m = normalized.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) {
    return null;
  }
  const date = new Date(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3]),
    Number(m[4]),
    Number(m[5]),
    Number(m[6] ?? '0'),
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * 本地定时通知（原生端弹出系统通知）。Web 不支持 expo-notifications，
 * 此处直接跳过；站内消息中心仍然由后端提供。
 */
export async function scheduleLocalReminder(title: string, body: string, date: Date): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    const Notifications: any = await import('expo-notifications');
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    const current = await Notifications.getPermissionsAsync();
    let granted = current.granted;
    if (!granted) {
      const requested = await Notifications.requestPermissionsAsync();
      granted = requested.granted;
    }
    if (!granted) {
      return;
    }
    if (date.getTime() <= Date.now()) {
      return;
    }
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: { type: 'date', date } as any,
    });
  } catch {
    // 本地通知失败不影响主流程，不能阻塞提醒创建。
  }
}
