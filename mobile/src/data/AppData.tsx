import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  CUSTOMERS,
  Customer,
  FollowRecord,
  KNOWLEDGE_ARTICLES,
  KnowledgeArticle,
  NEARBY_CUSTOMERS,
  REMINDERS,
  Reminder,
  VISIT_PLANS,
  VisitPlan,
} from './mock';

export interface NewLeadInput {
  name: string;
  contactName: string;
  phone: string;
  industry: string;
  address: string;
  remark: string;
}

export interface NewPlanInput {
  theme: string;
  companyName: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: '开发新客户' | '维护老客户';
  remark: string;
}

export interface NewFollowInput {
  customerId: string;
  method: FollowRecord['method'];
  content: string;
  next: string;
}

type AppDataContextValue = {
  customers: Customer[];
  plans: VisitPlan[];
  reminders: Reminder[];
  articles: KnowledgeArticle[];
  nearby: typeof NEARBY_CUSTOMERS;
  checkedIn: Record<string, string>;
  addLead: (input: NewLeadInput) => Customer;
  addPlan: (input: NewPlanInput) => VisitPlan;
  addFollow: (input: NewFollowInput) => void;
  toggleReminder: (id: string) => void;
  checkIn: (id: string) => void;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(CUSTOMERS);
  const [plans, setPlans] = useState<VisitPlan[]>(VISIT_PLANS);
  const [reminders, setReminders] = useState<Reminder[]>(REMINDERS);
  const [checkedIn, setCheckedIn] = useState<Record<string, string>>({});
  const [articles] = useState<KnowledgeArticle[]>(KNOWLEDGE_ARTICLES);

  const addLead = useCallback((input: NewLeadInput) => {
    const id = 'c' + Date.now();
    const customer: Customer = {
      id,
      name: input.name,
      type: '线索',
      tags: [{ label: 'NEW', tone: 'blue' }],
      contactName: input.contactName,
      contactTitle: '联系人',
      phone: input.phone,
      address: input.address || '暂无地址',
      industry: input.industry || '其他',
      source: '手动录入',
      owner: '陶渊明',
      createdAt: '2022/06/08',
      remark: input.remark || '暂无备注',
      follows: [],
    };
    setCustomers(prev => [customer, ...prev]);
    return customer;
  }, []);

  const addPlan = useCallback((input: NewPlanInput) => {
    const id = 'p' + Date.now();
    const plan: VisitPlan = {
      id,
      date: input.date || '2022/06/08',
      startTime: input.startTime || '09:00',
      endTime: input.endTime || '10:00',
      theme: input.theme,
      status: '未开始',
      customerId: 'c1',
      companyName: input.companyName,
      purpose: input.purpose,
      visitor: '陶渊明',
      remark: input.remark,
    };
    setPlans(prev => [plan, ...prev]);
    return plan;
  }, []);

  const addFollow = useCallback((input: NewFollowInput) => {
    const record: FollowRecord = {
      id: 'f' + Date.now(),
      date: '2022/06/08 15:00',
      method: input.method,
      content: input.content,
      next: input.next || undefined,
      author: '陶渊明',
    };
    setCustomers(prev =>
      prev.map(c => (c.id === input.customerId ? { ...c, follows: [record, ...c.follows] } : c)),
    );
  }, []);

  const toggleReminder = useCallback((id: string) => {
    setReminders(prev => prev.map(r => (r.id === id ? { ...r, done: !r.done } : r)));
  }, []);

  const checkIn = useCallback((id: string) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setCheckedIn(prev => ({ ...prev, [id]: `${hh}:${mm}` }));
  }, []);

  const value = useMemo(
    () => ({
      customers,
      plans,
      reminders,
      articles,
      nearby: NEARBY_CUSTOMERS,
      checkedIn,
      addLead,
      addPlan,
      addFollow,
      toggleReminder,
      checkIn,
    }),
    [customers, plans, reminders, articles, checkedIn, addLead, addPlan, addFollow, toggleReminder, checkIn],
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
