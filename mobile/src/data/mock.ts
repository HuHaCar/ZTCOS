// Hard-coded demo data for the front-end only ZTCOS clone.
// Mirrors the wording shown in the reference design screenshots.

export type Tone = 'blue' | 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'gray' | 'purple';

export type CustomerType = '潜在客户' | '成交客户' | '线索' | '签约客户';
export type RibbonType = '谈判' | '搁置' | '下降';

export interface CustomerTag {
  label: string;
  tone: Tone;
}

export interface FollowRecord {
  id: string;
  date: string;
  method: '电话' | '微信' | '上门' | '其他';
  content: string;
  next?: string;
  author: string;
}

export interface Customer {
  id: string;
  name: string;
  type: CustomerType;
  ribbon?: RibbonType;
  tags: CustomerTag[];
  contactName: string;
  contactTitle: string;
  phone: string;
  address: string;
  industry: string;
  source: string;
  owner: string;
  createdAt: string;
  remark: string;
  follows: FollowRecord[];
}

export interface Contact {
  id: string;
  name: string;
  title: string;
  phone: string;
  customerId: string;
  customerName: string;
  color: string;
  initial: string;
}

export type PlanStatus = '已完成' | '未开始' | '已结束';
export type PlanPurpose = '开发新客户' | '维护老客户';

export interface VisitPlan {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  theme: string;
  status: PlanStatus;
  customerId: string;
  companyName: string;
  purpose: PlanPurpose;
  visitor: string;
  remark?: string;
}

export interface Reminder {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  due: string;
  overdue: boolean;
  done: boolean;
}

export interface KnowledgeArticle {
  id: string;
  category: string;
  title: string;
  summary: string;
  content: string[];
  author: string;
  date: string;
  views: number;
}

export interface NearbyCustomer {
  id: string;
  name: string;
  address: string;
  distance: number;
}

const commonAokuTags: CustomerTag[] = [
  { label: 'New', tone: 'cyan' },
  { label: '3天未跟进', tone: 'red' },
  { label: '超时', tone: 'red' },
  { label: '1档', tone: 'blue' },
  { label: '1星', tone: 'yellow' },
  { label: '黑名单', tone: 'gray' },
];

const demoFollows: FollowRecord[] = [
  {
    id: 'f1',
    date: '2022/06/08 11:20',
    method: '上门',
    content: '与客户老板面谈，介绍了云途专线产品与旺季舱位保障方案，客户对价格较敏感。',
    next: '下周三前发送新版报价单',
    author: '陶渊明',
  },
  {
    id: 'f2',
    date: '2022/06/02 16:05',
    method: '电话',
    content: '确认客户近期有欧洲线路发货需求，预计月均 12 托，已约定上门拜访时间。',
    next: '准备欧洲专线案例资料',
    author: '陶渊明',
  },
  {
    id: 'f3',
    date: '2022/05/28 10:30',
    method: '微信',
    content: '添加客户负责人微信并发送公司介绍，客户已回复并索要产品手册。',
    author: '陶渊明',
  },
];

export const CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    name: '云途物流责任有限公司（深圳分公司）',
    type: '潜在客户',
    ribbon: '谈判',
    tags: [{ label: 'NEW', tone: 'blue' }],
    contactName: '王海',
    contactTitle: '物流总监',
    phone: '13800138001',
    address: '深圳市前海深港合作区前湾一路 1 号',
    industry: '跨境物流',
    source: '客户转介绍',
    owner: '陶渊明',
    createdAt: '2022/05/26',
    remark: '客户老板上午在办公室，重点关注欧美专线时效。',
    follows: demoFollows,
  },
  {
    id: 'c2',
    name: '华慧东方网络科技有限公司',
    type: '潜在客户',
    ribbon: '搁置',
    tags: [{ label: '15天未跟进', tone: 'red' }],
    contactName: '李娜',
    contactTitle: '采购经理',
    phone: '13900139002',
    address: '北京市朝阳区望京 SOHO T2 座',
    industry: '跨境电商',
    source: '展会名片',
    owner: '王维',
    createdAt: '2022/04/18',
    remark: '客户项目暂缓，约定 7 月重新联系。',
    follows: [
      {
        id: 'f21',
        date: '2022/05/22 14:10',
        method: '电话',
        content: '客户表示内部选品调整，物流合作暂缓到三季度。',
        next: '7 月初再次联系',
        author: '王维',
      },
    ],
  },
  {
    id: 'c3',
    name: '北京钉图互动科技有限公司',
    type: '潜在客户',
    ribbon: '谈判',
    tags: [{ label: '7天未跟进', tone: 'red' }],
    contactName: '赵阳',
    contactTitle: '运营负责人',
    phone: '13700137003',
    address: '北京市海淀区中关村软件园二期',
    industry: '移动互联网',
    source: '线上咨询',
    owner: '陶渊明',
    createdAt: '2022/05/10',
    remark: '已发送报价，等待客户内部审批。',
    follows: [
      {
        id: 'f31',
        date: '2022/05/30 09:40',
        method: '微信',
        content: '已提交报价方案，客户反馈价格在预算内，等待老板审批。',
        next: '跟进审批进度',
        author: '陶渊明',
      },
    ],
  },
  {
    id: 'c4',
    name: '北京奥库公关顾问有限公司',
    type: '成交客户',
    ribbon: '下降',
    tags: commonAokuTags,
    contactName: '陈晨',
    contactTitle: '市场总监',
    phone: '13600136004',
    address: '北京市东城区东直门南大街 9 号',
    industry: '公关咨询',
    source: '老客户转介绍',
    owner: '齐白石',
    createdAt: '2022/02/08',
    remark: '近期发货量下降，需重点回访。',
    follows: [
      {
        id: 'f41',
        date: '2022/05/25 15:30',
        method: '上门',
        content: '回访发现客户部分业务转至其他物流商，需了解原因并给出挽回方案。',
        next: '提交专属折扣方案',
        author: '齐白石',
      },
    ],
  },
  {
    id: 'c5',
    name: '北京兴中能源投资发展有限公司',
    type: '线索',
    tags: [
      { label: '3天未跟进', tone: 'red' },
      { label: 'NEW', tone: 'blue' },
    ],
    contactName: '周涛',
    contactTitle: '行政主管',
    phone: '13500135005',
    address: '北京市西城区金融大街 7 号',
    industry: '能源投资',
    source: '官网表单',
    owner: '陶渊明',
    createdAt: '2022/06/05',
    remark: '新线索，尚未完成首次有效沟通。',
    follows: [
      {
        id: 'f51',
        date: '2022/06/05 17:00',
        method: '电话',
        content: '首次通话，客户有跨境寄递需求，约时间进一步沟通。',
        next: '预约上门拜访',
        author: '陶渊明',
      },
    ],
  },
  {
    id: 'c6',
    name: '北京奥库公关顾问有限公司',
    type: '成交客户',
    ribbon: '下降',
    tags: commonAokuTags,
    contactName: '陈晨',
    contactTitle: '市场总监',
    phone: '13600136004',
    address: '北京市东城区东直门南大街 9 号',
    industry: '公关咨询',
    source: '老客户转介绍',
    owner: '杜甫',
    createdAt: '2022/02/08',
    remark: '历史演示数据。',
    follows: demoFollows,
  },
  {
    id: 'c7',
    name: '北京奥库公关顾问有限公司',
    type: '成交客户',
    ribbon: '下降',
    tags: commonAokuTags,
    contactName: '陈晨',
    contactTitle: '市场总监',
    phone: '13600136004',
    address: '北京市东城区东直门南大街 9 号',
    industry: '公关咨询',
    source: '老客户转介绍',
    owner: '王维',
    createdAt: '2022/02/08',
    remark: '历史演示数据。',
    follows: demoFollows,
  },
  {
    id: 'c8',
    name: '北京奥库公关顾问有限公司',
    type: '成交客户',
    ribbon: '下降',
    tags: commonAokuTags,
    contactName: '陈晨',
    contactTitle: '市场总监',
    phone: '13600136004',
    address: '北京市东城区东直门南大街 9 号',
    industry: '公关咨询',
    source: '老客户转介绍',
    owner: '齐白石',
    createdAt: '2022/02/08',
    remark: '历史演示数据。',
    follows: demoFollows,
  },
];

export const CONTACTS: Contact[] = CUSTOMERS.slice(0, 6).map((c, index) => ({
  id: 'ct' + (index + 1),
  name: c.contactName,
  title: c.contactTitle,
  phone: c.phone,
  customerId: c.id,
  customerName: c.name,
  color: ['#5B7CFA', '#2DBE88', '#F5A623', '#8A63F4', '#E85D75', '#19B6A4'][index % 6],
  initial: c.contactName.slice(0, 1),
}));

// Home page only shows two highlighted visits (status + remark match screenshot 01).
export const HOME_PLANS: VisitPlan[] = [
  {
    id: 'hp1',
    date: '2022/06/08',
    startTime: '09:00',
    endTime: '11:00',
    theme: '和有缘人，携手共创神话',
    status: '已结束',
    customerId: 'c1',
    companyName: '深圳市前海云途物流有限公司',
    purpose: '开发新客户',
    visitor: '陶渊明',
    remark: '客户老板上午在办公室',
  },
  {
    id: 'hp2',
    date: '2022/06/02',
    startTime: '12:00',
    endTime: '13:00',
    theme: '天时不如地利，地利不如人和',
    status: '未开始',
    customerId: 'c1',
    companyName: '深圳易可达科技有限公司',
    purpose: '维护老客户',
    visitor: '王维',
    remark: '客户最近正在关注这个问题',
  },
];

// Visitor plan page list (matches screenshot 03).
export const VISIT_PLANS: VisitPlan[] = [
  {
    id: 'p1',
    date: '2022/06/08',
    startTime: '09:00',
    endTime: '11:00',
    theme: '和有缘人，携手共创神话',
    status: '已完成',
    customerId: 'c1',
    companyName: '深圳市前海云途物流有限公司',
    purpose: '开发新客户',
    visitor: '陶渊明',
  },
  {
    id: 'p2',
    date: '2022/06/02',
    startTime: '12:00',
    endTime: '13:00',
    theme: '天时不如地利，地利不如人和',
    status: '已完成',
    customerId: 'c1',
    companyName: '深圳易可达科技有限公司',
    purpose: '维护老客户',
    visitor: '王维',
  },
  {
    id: 'p3',
    date: '2022/05/20',
    startTime: '11:00',
    endTime: '12:00',
    theme: '有理想在的地方，就有我们',
    status: '未开始',
    customerId: 'c1',
    companyName: '深圳市前海沃德太客供应链技术有限公司',
    purpose: '开发新客户',
    visitor: '齐白石',
  },
  {
    id: 'p4',
    date: '2022/05/18',
    startTime: '09:00',
    endTime: '10:00',
    theme: '精彩盛会，共赢1+1',
    status: '已完成',
    customerId: 'c1',
    companyName: '深圳前海冠通网络有限公司',
    purpose: '开发新客户',
    visitor: '杜甫',
  },
];

export const NEARBY_CUSTOMERS: NearbyCustomer[] = [
  {
    id: 'n1',
    name: '深圳易可达科技有限公司',
    address: '深圳市龙华区贝尔路神舟电脑大厦',
    distance: 120,
  },
  {
    id: 'n2',
    name: '深圳亚飞电子商务有限公司',
    address: '深圳市龙华区贝尔路神舟电脑大厦',
    distance: 210,
  },
  {
    id: 'n3',
    name: '深圳市宇文拓网络科技有限公司',
    address: '深圳市龙华区贝尔路神舟电脑大厦',
    distance: 360,
  },
];

export const REMINDERS: Reminder[] = [
  {
    id: 'r1',
    customerId: 'c4',
    customerName: '北京奥库公关顾问有限公司',
    title: '已超时 3 天：提交专属折扣方案',
    due: '2022/06/05 18:00',
    overdue: true,
    done: false,
  },
  {
    id: 'r2',
    customerId: 'c2',
    customerName: '华慧东方网络科技有限公司',
    title: '15 天未跟进：重新联系确认项目进度',
    due: '2022/06/06 10:00',
    overdue: true,
    done: false,
  },
  {
    id: 'r3',
    customerId: 'c3',
    customerName: '北京钉图互动科技有限公司',
    title: '跟进报价审批进度',
    due: '2022/06/10 09:30',
    overdue: false,
    done: false,
  },
  {
    id: 'r4',
    customerId: 'c5',
    customerName: '北京兴中能源投资发展有限公司',
    title: '预约首次上门拜访时间',
    due: '2022/06/09 14:00',
    overdue: false,
    done: false,
  },
  {
    id: 'r5',
    customerId: 'c1',
    customerName: '云途物流责任有限公司（深圳分公司）',
    title: '发送新版报价单',
    due: '2022/06/01 18:00',
    overdue: false,
    done: true,
  },
  {
    id: 'r6',
    customerId: 'c1',
    customerName: '云途物流责任有限公司（深圳分公司）',
    title: '回访客户使用反馈',
    due: '2022/06/02 11:00',
    overdue: false,
    done: true,
  },
  {
    id: 'r7',
    customerId: 'c2',
    customerName: '华慧东方网络科技有限公司',
    title: '整理客户行业案例资料',
    due: '2022/06/03 16:00',
    overdue: false,
    done: true,
  },
  {
    id: 'r8',
    customerId: 'c4',
    customerName: '北京奥库公关顾问有限公司',
    title: '完成月度客户满意度回访',
    due: '2022/06/04 15:00',
    overdue: false,
    done: true,
  },
];

export const KNOWLEDGE_CATEGORIES = ['全部', '新人必读', '产品资料', '销售话术', '案例分享'];

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'k1',
    category: '新人必读',
    title: '新人销售第一周工作指引',
    summary: '快速熟悉客户池、拜访计划与跟进录入的完整流程。',
    author: '销售运营部',
    date: '2022/06/01',
    views: 1286,
    content: [
      '欢迎加入销售团队。第一周的核心目标是熟悉系统操作与标准销售流程，并完成至少 3 次客户拜访。',
      '每天上午 9:00 前在首页查看当日拜访安排，明确拜访主题、拜访目的和客户背景。',
      '外出拜访客户时，到达客户 500 米范围内使用「拜访签到」完成定位打卡；拜访结束后当天在客户详情页补充跟进记录。',
      '对于 3 天以上未跟进的客户，系统会自动在「跟进提醒」中提示，请及时处理。',
    ],
  },
  {
    id: 'k2',
    category: '新人必读',
    title: '客户阶段划分与商机推进标准',
    summary: '线索、潜在客户、签约客户、成交客户的判定标准说明。',
    author: '销售运营部',
    date: '2022/05/28',
    views: 964,
    content: [
      '线索：通过展会、官网、转介绍等渠道获取，尚未完成首次有效沟通。',
      '潜在客户：已确认存在明确需求，进入方案沟通或报价谈判阶段。',
      '签约客户：已完成合同签署，等待首单发运。',
      '成交客户：已产生实际业务量，进入持续维护与增购阶段。',
    ],
  },
  {
    id: 'k3',
    category: '产品资料',
    title: '欧美专线产品手册（2022 版）',
    summary: '欧美主要线路时效、计费方式与旺季舱位保障说明。',
    author: '产品中心',
    date: '2022/05/20',
    views: 2210,
    content: [
      '美国专线：空派 7-10 个工作日，海派 25-35 个工作日，支持带电产品。',
      '欧洲专线：空派 8-12 个工作日，卡航 18-25 个工作日，DDP 包税渠道覆盖主要欧盟国家。',
      '旺季保障：提前 15 天报备货量可锁定舱位，具体折扣联系区域经理申请。',
    ],
  },
  {
    id: 'k4',
    category: '销售话术',
    title: '面对「价格太贵」的 4 种回应思路',
    summary: '从时效、稳定性、赔付与综合成本拆解客户价格异议。',
    author: '培训组',
    date: '2022/05/15',
    views: 1543,
    content: [
      '先认同再引导：了解客户对比的是哪条渠道、哪种时效，避免直接降价应对。',
      '拆解成本：把单价换算成单件物流成本，结合破损率、延误率对比综合成本。',
      '给方案而不是折扣：可以通过调整仓位结构、错峰发货、阶梯量价的方式满足预算。',
      '用案例说话：分享同行业客户的时效达成率和异常处理案例，增强信任感。',
    ],
  },
  {
    id: 'k5',
    category: '案例分享',
    title: '某 3C 大卖旺季舱位保障案例',
    summary: '提前报备货量、分线路备选，帮助客户旺季零断货。',
    author: '华南大区',
    date: '2022/05/08',
    views: 1102,
    content: [
      '客户背景：深圳 3C 类大卖，Q4 月均出货 60 吨，旺季面临舱位紧张。',
      '解决方案：提前 30 天锁定美西空派与海派组合舱位，并制定卡派备选线路。',
      '结果：旺季期间时效达成率 96%，客户次年续约并追加欧洲线路业务。',
    ],
  },
];

export const WEEK_DAYS = ['日', '一', '二', '三', '四', '五', '六'];
export const WEEK_DATES = [
  { day: 13, dot: false },
  { day: 14, dot: true },
  { day: 15, dot: false },
  { day: 16, dot: true },
  { day: 17, dot: false },
  { day: 18, dot: false },
  { day: 19, dot: false },
];
