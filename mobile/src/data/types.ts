// 后端接口返回的数据结构定义（App 内不包含写死的业务数据）。
export type Tone = 'blue' | 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'gray' | 'purple';

export type CustomerType = '潜在客户' | '成交客户' | '线索' | '签约客户';
export type RibbonType = '谈判' | '搁置' | '下降';

export interface CustomerTag {
  id?: number | string;
  code?: string;
  label: string;
  tone: Tone;
}

export interface FollowRecord {
  id: number | string;
  date: string;
  method: '电话' | '微信' | '上门' | '其他' | string;
  content: string;
  next?: string | null;
  author: string;
  attachments?: string[];
}

export interface Customer {
  id: number | string;
  name: string;
  type: CustomerType;
  ribbon?: RibbonType | null;
  tags: CustomerTag[];
  contactName?: string | null;
  contactTitle?: string | null;
  phone?: string | null;
  address?: string | null;
  industry?: string | null;
  source?: string | null;
  owner?: string | null;
  createdAt?: string | null;
  remark?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  level?: number | null;
  starRating?: number | null;
  blacklisted?: boolean;
}

export interface CustomerContact {
  id: number | string;
  name: string;
  title?: string | null;
  phone: string;
  isPrimary?: boolean;
}

export interface CustomerDetail extends Customer {
  contacts: CustomerContact[];
  follows: FollowRecord[];
  plans: VisitPlan[];
}

export interface Contact {
  id: number | string;
  customerId: number | string;
  name: string;
  title?: string | null;
  phone: string;
  customerName: string;
}

export type PlanStatus = '已完成' | '未开始' | '已结束' | string;
export type PlanPurpose = '开发新客户' | '维护老客户' | string;

export interface VisitPlan {
  id: number | string;
  date: string;
  startTime: string;
  endTime: string;
  theme: string;
  status: PlanStatus;
  customerId: number | string;
  companyName: string;
  purpose: PlanPurpose;
  visitor: string;
  remark?: string | null;
}

export interface Reminder {
  id: number | string;
  customerId: number | string;
  customerName: string;
  title: string;
  due: string;
  overdue: boolean;
  done: boolean;
}

export interface KnowledgeArticle {
  id: number | string;
  category: string;
  title: string;
  summary?: string | null;
  content: string[];
  author?: string | null;
  date?: string | null;
  views: number;
}

export interface NearbyCustomer {
  id: number | string;
  name: string;
  address: string;
  distance: number;
  latitude?: number | null;
  longitude?: number | null;
}

export interface AppNotification {
  id: number | string;
  title: string;
  content?: string | null;
  type?: string;
  relatedId?: number | string | null;
  read: boolean;
  time: string;
}

export interface AppUserSummary {
  id: number | string;
  username: string;
  displayName: string;
  role: string;
}

export interface HomeSummary {
  date: string;
  weekDates: Array<{ day: number; date: string; dot: boolean }>;
  plans: VisitPlan[];
  reminderCount: number;
}
