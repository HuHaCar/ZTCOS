import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import {
  AppNotification,
  Contact,
  Customer,
  KnowledgeArticle,
  NearbyCustomer,
  Reminder,
  VisitPlan,
} from './types';


export interface NewLeadInput {
  name: string;
  contactName: string;
  phone: string;
  industry: string;
  address: string;
  remark: string;
  source?: string;
}

export interface NewPlanInput {
  theme: string;
  customerId?: number | string;
  companyName?: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  remark: string;
}

export interface NewFollowInput {
  customerId: number | string;
  method: string;
  content: string;
  next: string;
  remindAt?: string;
  attachments?: string[];
}

export interface NewReminderInput {
  customerId: number | string;
  title: string;
  remindAt: string;
}

type AppDataContextValue = {
  loading: boolean;
  customers: Customer[];
  contacts: Contact[];
  plans: VisitPlan[];
  reminders: Reminder[];
  articles: KnowledgeArticle[];
  nearby: NearbyCustomer[];
  loadNearby: (latitude: number, longitude: number) => Promise<void>;
  checkedIn: Record<string, string>;
  notifications: AppNotification[];
  refreshAll: () => Promise<void>;
  refreshCustomers: () => Promise<void>;
  refreshPlans: () => Promise<void>;
  refreshReminders: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  addLead: (input: NewLeadInput) => Promise<void>;
  addPlan: (input: NewPlanInput) => Promise<void>;
  addFollow: (input: NewFollowInput) => Promise<void>;
  createReminder: (input: NewReminderInput) => Promise<Reminder>;
  toggleReminder: (id: number | string, done: boolean) => Promise<void>;
  checkIn: (
    id: number | string,
    latitude: number,
    longitude: number,
    photoUrl?: string,
  ) => Promise<string>;
  markNotificationRead: (id: number | string, read: boolean) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

// 从后端加载业务数据；所有新增/修改也都通过 REST 接口提交。
export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [plans, setPlans] = useState<VisitPlan[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [nearby, setNearby] = useState<NearbyCustomer[]>([]);
  const [checkedIn, setCheckedIn] = useState<Record<string, string>>({});
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const refreshCustomers = useCallback(async () => {
    const [customerList, contactList] = await Promise.all([
      apiRequest<Customer[]>('/api/customers'),
      apiRequest<Contact[]>('/api/contacts'),
    ]);
    setCustomers(customerList);
    setContacts(contactList);
  }, []);

  const refreshPlans = useCallback(async () => {
    setPlans(await apiRequest<VisitPlan[]>('/api/visit-plans'));
  }, []);

  const refreshReminders = useCallback(async () => {
    setReminders(await apiRequest<Reminder[]>('/api/reminders'));
  }, []);

  const refreshNotifications = useCallback(async () => {
    setNotifications(await apiRequest<AppNotification[]>('/api/notifications'));
  }, []);

  // 使用定位得到的当前经纬度查询 500m 内的客户列表。
  const loadNearby = useCallback(async (latitude: number, longitude: number) => {
    const list = await apiRequest<NearbyCustomer[]>(
      `/api/checkin/nearby?latitude=${latitude}&longitude=${longitude}`,
    );
    setNearby(list);
  }, []);

  const loadOthers = useCallback(async () => {
    const [articleList, today, noticeList] = await Promise.allSettled([
      apiRequest<KnowledgeArticle[]>('/api/knowledge/articles'),
      apiRequest<Array<{ customerId: number | string; time: string }>>('/api/checkin/today'),
      apiRequest<AppNotification[]>('/api/notifications'),
    ]);
    if (articleList.status === 'fulfilled') {
      setArticles(articleList.value);
    }
    if (today.status === 'fulfilled') {
      const map: Record<string, string> = {};
      today.value.forEach(item => {
        map[String(item.customerId)] = item.time;
      });
      setCheckedIn(map);
    }
    if (noticeList.status === 'fulfilled') {
      setNotifications(noticeList.value);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.allSettled([refreshCustomers(), refreshPlans(), refreshReminders(), loadOthers()]);
  }, [refreshCustomers, refreshPlans, refreshReminders, loadOthers]);

  useEffect(() => {
    refreshAll().finally(() => setLoading(false));
  }, [refreshAll]);

  const addLead = useCallback(
    async (input: NewLeadInput) => {
      await apiRequest<Customer>('/api/customers', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      await refreshCustomers();
      await loadOthers();
    },
    [refreshCustomers, loadOthers],
  );

  const addPlan = useCallback(
    async (input: NewPlanInput) => {
      await apiRequest<VisitPlan>('/api/visit-plans', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      await refreshPlans();
    },
    [refreshPlans],
  );

  const addFollow = useCallback(
    async (input: NewFollowInput) => {
      await apiRequest('/api/follow-ups', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      await Promise.allSettled([refreshCustomers(), refreshReminders(), refreshNotifications()]);
    },
    [refreshCustomers, refreshReminders, refreshNotifications],
  );

  const createReminder = useCallback(
    async (input: NewReminderInput) => {
      const created = await apiRequest<Reminder>('/api/reminders', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      await Promise.allSettled([refreshReminders(), refreshNotifications()]);
      return created;
    },
    [refreshReminders, refreshNotifications],
  );

  const toggleReminder = useCallback(
    async (id: number | string, done: boolean) => {
      await apiRequest(`/api/reminders/${id}/done`, {
        method: 'PATCH',
        body: JSON.stringify({ done }),
      });
      await refreshReminders();
    },
    [refreshReminders],
  );

  const checkIn = useCallback(
    async (
      id: number | string,
      latitude: number,
      longitude: number,
      photoUrl?: string,
    ) => {
      const res = await apiRequest<{ customerId: number | string; time: string }>('/api/checkin', {
        method: 'POST',
        body: JSON.stringify({
          customerId: id,
          latitude,
          longitude,
          photoUrl: photoUrl || undefined,
        }),
      });
      setCheckedIn(prev => ({ ...prev, [String(id)]: res.time }));
      await refreshPlans();
      return res.time;
    },
    [refreshPlans],
  );

  const markNotificationRead = useCallback(
    async (id: number | string, read: boolean) => {
      await apiRequest(`/api/notifications/${id}/read`, {
        method: 'PATCH',
        body: JSON.stringify({ read }),
      });
      await refreshNotifications();
    },
    [refreshNotifications],
  );

  const markAllNotificationsRead = useCallback(async () => {
    await apiRequest('/api/notifications/read-all', { method: 'PATCH' });
    await refreshNotifications();
  }, [refreshNotifications]);

  const value = useMemo(
    () => ({
      loading,
      customers,
      contacts,
      plans,
      reminders,
      articles,
      nearby,
      loadNearby,
      checkedIn,
      notifications,
      refreshAll,
      refreshCustomers,
      refreshPlans,
      refreshReminders,
      refreshNotifications,
      addLead,
      addPlan,
      addFollow,
      createReminder,
      toggleReminder,
      checkIn,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      loading,
      customers,
      contacts,
      plans,
      reminders,
      articles,
      nearby,
      loadNearby,
      checkedIn,
      notifications,
      refreshAll,
      refreshCustomers,
      refreshPlans,
      refreshReminders,
      refreshNotifications,
      addLead,
      addPlan,
      addFollow,
      createReminder,
      toggleReminder,
      checkIn,
      markNotificationRead,
      markAllNotificationsRead,
    ],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return ctx;
}
