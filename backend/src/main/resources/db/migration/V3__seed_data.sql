-- Seed data for the three fixed accounts, customers, contacts, tags, visit plans, reminders and 100 knowledge articles.
-- Runs in every environment (including production) by product decision.

-- Accounts (passwords: admin123 / 10086Cc)
INSERT INTO app_user (username, password_hash, display_name, role, enabled, created_at) VALUES
 ('admin', '$2a$10$WSvXwuu1DVLajqwNKBNhAeoBstcx99cdulBehd3u41tk3kHabz0F2', '系统管理员', 'ADMIN', 1, NOW(6)),
 ('test', '$2a$10$USLkqH/mI/Hq.1tdKraXjubBsnW09/CZuPFF9nWSuaI5HRiCE6vMm', '测试账号', 'SALES', 1, NOW(6)),
 ('zt22957', '$2a$10$USLkqH/mI/Hq.1tdKraXjubBsnW09/CZuPFF9nWSuaI5HRiCE6vMm', '赵明华', 'SALES', 1, NOW(6))
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), display_name = VALUES(display_name), role = VALUES(role), enabled = 1;

-- Customers (ids 1-3 are around the fixed check-in point 22.6600, 114.0300)
INSERT INTO customer (id, name, customer_type, ribbon, source, industry, address, latitude, longitude, owner_user_id, level, star_rating, blacklisted, remark, created_at, updated_at) VALUES (1, '深圳易可达科技有限公司', '潜在客户', '谈判', '客户转介绍', '跨境物流', '深圳市龙华区贝尔路神舟电脑大厦', 22.6601, 114.0302, (SELECT id FROM app_user WHERE username='admin'), NULL, NULL, 0, '客户对欧美专线有明确需求，预计月均 12 托。', DATE_SUB(NOW(6), INTERVAL 6 DAY), NOW(6));
INSERT INTO customer (id, name, customer_type, ribbon, source, industry, address, latitude, longitude, owner_user_id, level, star_rating, blacklisted, remark, created_at, updated_at) VALUES (2, '深圳亚飞电子商务有限公司', '潜在客户', '搁置', '展会名片', '跨境电商', '深圳市龙华区贝尔路神舟电脑大厦', 22.6597, 114.0305, (SELECT id FROM app_user WHERE username='test'), NULL, NULL, 0, '客户项目暂缓，三季度重新联系。', DATE_SUB(NOW(6), INTERVAL 7 DAY), NOW(6));
INSERT INTO customer (id, name, customer_type, ribbon, source, industry, address, latitude, longitude, owner_user_id, level, star_rating, blacklisted, remark, created_at, updated_at) VALUES (3, '深圳市宇文拓网络科技有限公司', '成交客户', '下降', '老客户转介绍', '3C 电子', '深圳市龙华区贝尔路神舟电脑大厦', 22.6605, 114.0295, (SELECT id FROM app_user WHERE username='zt22957'), 1, 1, 1, '近期发货量下降，需要重点回访。', DATE_SUB(NOW(6), INTERVAL 8 DAY), NOW(6));
INSERT INTO customer (id, name, customer_type, ribbon, source, industry, address, latitude, longitude, owner_user_id, level, star_rating, blacklisted, remark, created_at, updated_at) VALUES (4, '云途物流责任有限公司（深圳分公司）', '潜在客户', '谈判', '客户转介绍', '跨境物流', '深圳市前海深港合作区前湾一路1号', 22.53, 113.9, (SELECT id FROM app_user WHERE username='admin'), NULL, NULL, 0, '客户老板上午在办公室，重点关注欧美专线时效。', DATE_SUB(NOW(6), INTERVAL 9 DAY), NOW(6));
INSERT INTO customer (id, name, customer_type, ribbon, source, industry, address, latitude, longitude, owner_user_id, level, star_rating, blacklisted, remark, created_at, updated_at) VALUES (5, '华慧东方网络科技有限公司', '潜在客户', '搁置', '展会名片', '跨境电商', '北京市朝阳区望京SOHO T2座', NULL, NULL, (SELECT id FROM app_user WHERE username='test'), NULL, NULL, 0, '客户内部选品调整，物流合作暂缓。', DATE_SUB(NOW(6), INTERVAL 10 DAY), NOW(6));
INSERT INTO customer (id, name, customer_type, ribbon, source, industry, address, latitude, longitude, owner_user_id, level, star_rating, blacklisted, remark, created_at, updated_at) VALUES (6, '北京钉图互动科技有限公司', '潜在客户', '谈判', '线上咨询', '移动互联网', '北京市海淀区中关村软件园二期', NULL, NULL, (SELECT id FROM app_user WHERE username='admin'), NULL, NULL, 0, '已发送报价，等待客户内部审批。', DATE_SUB(NOW(6), INTERVAL 11 DAY), NOW(6));
INSERT INTO customer (id, name, customer_type, ribbon, source, industry, address, latitude, longitude, owner_user_id, level, star_rating, blacklisted, remark, created_at, updated_at) VALUES (7, '北京奥库公关顾问有限公司', '成交客户', '下降', '老客户转介绍', '公关咨询', '北京市东城区东直门南大街9号', NULL, NULL, (SELECT id FROM app_user WHERE username='zt22957'), 1, 1, 1, '近期发货量下降，需重点回访。', DATE_SUB(NOW(6), INTERVAL 12 DAY), NOW(6));
INSERT INTO customer (id, name, customer_type, ribbon, source, industry, address, latitude, longitude, owner_user_id, level, star_rating, blacklisted, remark, created_at, updated_at) VALUES (8, '北京兴中能源投资发展有限公司', '线索', NULL, '官网表单', '能源投资', '北京市西城区金融大街7号', NULL, NULL, (SELECT id FROM app_user WHERE username='test'), NULL, NULL, 0, '新线索，尚未完成首次有效沟通。', DATE_SUB(NOW(6), INTERVAL 13 DAY), NOW(6));
INSERT INTO customer (id, name, customer_type, ribbon, source, industry, address, latitude, longitude, owner_user_id, level, star_rating, blacklisted, remark, created_at, updated_at) VALUES (9, '深圳市前海沃德太客供应链技术有限公司', '线索', NULL, '主动开发', '供应链', '深圳市前海深港合作区', NULL, NULL, (SELECT id FROM app_user WHERE username='zt22957'), NULL, NULL, 0, '客户有东南亚专线需求。', DATE_SUB(NOW(6), INTERVAL 14 DAY), NOW(6));
INSERT INTO customer (id, name, customer_type, ribbon, source, industry, address, latitude, longitude, owner_user_id, level, star_rating, blacklisted, remark, created_at, updated_at) VALUES (10, '深圳前海冠通网络有限公司', '成交客户', NULL, '客户转介绍', '网络科技', '深圳市前海深港合作区', NULL, NULL, (SELECT id FROM app_user WHERE username='admin'), NULL, NULL, 0, '合作稳定，关注旺季舱位保障。', DATE_SUB(NOW(6), INTERVAL 15 DAY), NOW(6));

-- Contacts
INSERT INTO contact (customer_id, name, title, phone, is_primary, created_at) VALUES (1, '王海', '物流总监', '13800138001', 1, NOW(6));
INSERT INTO contact (customer_id, name, title, phone, is_primary, created_at) VALUES (2, '李娜', '采购经理', '13900139002', 1, NOW(6));
INSERT INTO contact (customer_id, name, title, phone, is_primary, created_at) VALUES (3, '赵阳', '运营负责人', '13700137003', 1, NOW(6));
INSERT INTO contact (customer_id, name, title, phone, is_primary, created_at) VALUES (4, '陈晨', '物流总监', '13600136004', 1, NOW(6));
INSERT INTO contact (customer_id, name, title, phone, is_primary, created_at) VALUES (5, '李娜', '采购经理', '13900139005', 1, NOW(6));
INSERT INTO contact (customer_id, name, title, phone, is_primary, created_at) VALUES (6, '赵阳', '运营负责人', '13700137006', 1, NOW(6));
INSERT INTO contact (customer_id, name, title, phone, is_primary, created_at) VALUES (7, '陈晨', '市场总监', '13600136007', 1, NOW(6));
INSERT INTO contact (customer_id, name, title, phone, is_primary, created_at) VALUES (8, '周涛', '行政主管', '13500135008', 1, NOW(6));
INSERT INTO contact (customer_id, name, title, phone, is_primary, created_at) VALUES (9, '刘洋', '供应链经理', '13500135009', 1, NOW(6));
INSERT INTO contact (customer_id, name, title, phone, is_primary, created_at) VALUES (10, '孙磊', '运营经理', '13500135010', 1, NOW(6));

-- Customer tags
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (1, 'NEW', 'NEW', 'blue', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (2, 'NO_FOLLOW_15', '15天未跟进', 'red', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (3, 'NEW_LOWER', 'New', 'cyan', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (3, 'NO_FOLLOW_3', '3天未跟进', 'red', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (3, 'TIMEOUT', '超时', 'red', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (3, 'TIER_1', '1档', 'blue', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (3, 'STAR_1', '1星', 'yellow', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (3, 'BLACKLIST', '黑名单', 'gray', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (4, 'NEW', 'NEW', 'blue', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (5, 'NO_FOLLOW_15', '15天未跟进', 'red', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (6, 'NO_FOLLOW_7', '7天未跟进', 'red', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (7, 'NEW_LOWER', 'New', 'cyan', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (7, 'NO_FOLLOW_3', '3天未跟进', 'red', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (7, 'TIMEOUT', '超时', 'red', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (7, 'TIER_1', '1档', 'blue', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (7, 'STAR_1', '1星', 'yellow', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (7, 'BLACKLIST', '黑名单', 'gray', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (8, 'NO_FOLLOW_3', '3天未跟进', 'red', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (8, 'NEW', 'NEW', 'blue', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (9, 'NEW', 'NEW', 'blue', NOW(6));
INSERT INTO customer_tag (customer_id, tag_code, tag_label, tone, created_at) VALUES (10, 'NEW_LOWER', 'New', 'cyan', NOW(6));

-- Visit plans (relative to CURDATE so the home calendar always has today data)
INSERT INTO visit_plan (id, theme, customer_id, visit_date, start_time, end_time, purpose, status, visitor_user_id, remark, created_by, created_at, updated_at) VALUES (1, '和有缘人，携手共创神话', 4, DATE_ADD(CURDATE(), INTERVAL 0 DAY), '09:00', '11:00', '开发新客户', '未开始', (SELECT id FROM app_user WHERE username='admin'), '客户老板上午在办公室', (SELECT id FROM app_user WHERE username='admin'), NOW(6), NOW(6));
INSERT INTO visit_plan (id, theme, customer_id, visit_date, start_time, end_time, purpose, status, visitor_user_id, remark, created_by, created_at, updated_at) VALUES (2, '天时不如地利，地利不如人和', 1, DATE_ADD(CURDATE(), INTERVAL 0 DAY), '12:00', '13:00', '维护老客户', '未开始', (SELECT id FROM app_user WHERE username='test'), '客户最近正在关注这个问题', (SELECT id FROM app_user WHERE username='test'), NOW(6), NOW(6));
INSERT INTO visit_plan (id, theme, customer_id, visit_date, start_time, end_time, purpose, status, visitor_user_id, remark, created_by, created_at, updated_at) VALUES (3, '有理想在的地方，就有我们', 2, DATE_ADD(CURDATE(), INTERVAL 0 DAY), '14:00', '15:00', '开发新客户', '未开始', (SELECT id FROM app_user WHERE username='zt22957'), '带最新产品手册', (SELECT id FROM app_user WHERE username='zt22957'), NOW(6), NOW(6));
INSERT INTO visit_plan (id, theme, customer_id, visit_date, start_time, end_time, purpose, status, visitor_user_id, remark, created_by, created_at, updated_at) VALUES (4, '精彩盛会，共赢1+1', 10, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '09:00', '10:00', '开发新客户', '已完成', (SELECT id FROM app_user WHERE username='admin'), NULL, (SELECT id FROM app_user WHERE username='admin'), NOW(6), NOW(6));
INSERT INTO visit_plan (id, theme, customer_id, visit_date, start_time, end_time, purpose, status, visitor_user_id, remark, created_by, created_at, updated_at) VALUES (5, '同心同行，共创未来', 3, DATE_SUB(CURDATE(), INTERVAL 2 DAY), '11:00', '12:00', '维护老客户', '已完成', (SELECT id FROM app_user WHERE username='test'), NULL, (SELECT id FROM app_user WHERE username='test'), NOW(6), NOW(6));
INSERT INTO visit_plan (id, theme, customer_id, visit_date, start_time, end_time, purpose, status, visitor_user_id, remark, created_by, created_at, updated_at) VALUES (6, '携手并进，合作共赢', 9, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '10:00', '11:30', '开发新客户', '未开始', (SELECT id FROM app_user WHERE username='zt22957'), NULL, (SELECT id FROM app_user WHERE username='zt22957'), NOW(6), NOW(6));
INSERT INTO visit_plan (id, theme, customer_id, visit_date, start_time, end_time, purpose, status, visitor_user_id, remark, created_by, created_at, updated_at) VALUES (7, '用心服务，赢得信赖', 7, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '15:00', '16:00', '维护老客户', '已完成', (SELECT id FROM app_user WHERE username='admin'), NULL, (SELECT id FROM app_user WHERE username='admin'), NOW(6), NOW(6));
INSERT INTO visit_plan (id, theme, customer_id, visit_date, start_time, end_time, purpose, status, visitor_user_id, remark, created_by, created_at, updated_at) VALUES (8, '新起点，新征程', 8, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '09:30', '10:30', '开发新客户', '未开始', (SELECT id FROM app_user WHERE username='test'), NULL, (SELECT id FROM app_user WHERE username='test'), NOW(6), NOW(6));

-- Follow-up records
INSERT INTO follow_up (customer_id, method, content, next_plan, author_user_id, follow_time, created_at) VALUES (4, '上门', '与客户老板面谈，介绍了云途专线产品与旺季舱位保障方案，客户对价格较敏感。', '下周三前发送新版报价单', (SELECT id FROM app_user WHERE username='admin'), DATE_SUB(NOW(6), INTERVAL 1 DAY), DATE_SUB(NOW(6), INTERVAL 1 DAY));
INSERT INTO follow_up (customer_id, method, content, next_plan, author_user_id, follow_time, created_at) VALUES (4, '电话', '确认客户近期有欧洲线路发货需求，已约定上门拜访时间。', '准备欧洲专线案例资料', (SELECT id FROM app_user WHERE username='admin'), DATE_SUB(NOW(6), INTERVAL 4 DAY), DATE_SUB(NOW(6), INTERVAL 4 DAY));
INSERT INTO follow_up (customer_id, method, content, next_plan, author_user_id, follow_time, created_at) VALUES (1, '上门', '首次拜访沟通，客户对欧美专线时效和价格都有明确需求。', '发送报价单', (SELECT id FROM app_user WHERE username='test'), DATE_SUB(NOW(6), INTERVAL 1 DAY), DATE_SUB(NOW(6), INTERVAL 1 DAY));
INSERT INTO follow_up (customer_id, method, content, next_plan, author_user_id, follow_time, created_at) VALUES (2, '微信', '客户告知内部选品调整，物流合作暂缓到三季度。', '三季度初重新联系', (SELECT id FROM app_user WHERE username='test'), DATE_SUB(NOW(6), INTERVAL 2 DAY), DATE_SUB(NOW(6), INTERVAL 2 DAY));
INSERT INTO follow_up (customer_id, method, content, next_plan, author_user_id, follow_time, created_at) VALUES (7, '电话', '回访发现客户部分业务转至其他物流商，需了解原因并给出挽回方案。', '提交专属折扣方案', (SELECT id FROM app_user WHERE username='zt22957'), DATE_SUB(NOW(6), INTERVAL 2 DAY), DATE_SUB(NOW(6), INTERVAL 2 DAY));

-- Follow-up reminders
INSERT INTO reminder (customer_id, title, remind_at, owner_user_id, done, done_at, created_at) VALUES (7, '提交专属折扣方案', DATE_SUB(NOW(6), INTERVAL 1 DAY), (SELECT id FROM app_user WHERE username='admin'), 0, NULL, DATE_SUB(NOW(6), INTERVAL 1 DAY));
INSERT INTO reminder (customer_id, title, remind_at, owner_user_id, done, done_at, created_at) VALUES (4, '发送新版报价单', DATE_ADD(NOW(6), INTERVAL 1 DAY), (SELECT id FROM app_user WHERE username='admin'), 0, NULL, DATE_ADD(NOW(6), INTERVAL 1 DAY));
INSERT INTO reminder (customer_id, title, remind_at, owner_user_id, done, done_at, created_at) VALUES (6, '整理客户行业案例资料', DATE_SUB(NOW(6), INTERVAL 3 DAY), (SELECT id FROM app_user WHERE username='admin'), 1, DATE_SUB(NOW(6), INTERVAL 3 DAY), DATE_SUB(NOW(6), INTERVAL 3 DAY));
INSERT INTO reminder (customer_id, title, remind_at, owner_user_id, done, done_at, created_at) VALUES (5, '重新联系确认项目进度', DATE_SUB(NOW(6), INTERVAL 2 DAY), (SELECT id FROM app_user WHERE username='test'), 0, NULL, DATE_SUB(NOW(6), INTERVAL 2 DAY));
INSERT INTO reminder (customer_id, title, remind_at, owner_user_id, done, done_at, created_at) VALUES (2, '确认东南亚线路报价', DATE_ADD(NOW(6), INTERVAL 2 DAY), (SELECT id FROM app_user WHERE username='test'), 0, NULL, DATE_ADD(NOW(6), INTERVAL 2 DAY));
INSERT INTO reminder (customer_id, title, remind_at, owner_user_id, done, done_at, created_at) VALUES (8, '预约首次上门拜访时间', DATE_SUB(NOW(6), INTERVAL 5 DAY), (SELECT id FROM app_user WHERE username='test'), 1, DATE_SUB(NOW(6), INTERVAL 5 DAY), DATE_SUB(NOW(6), INTERVAL 5 DAY));
INSERT INTO reminder (customer_id, title, remind_at, owner_user_id, done, done_at, created_at) VALUES (3, '预约二次回访', DATE_SUB(NOW(6), INTERVAL 1 DAY), (SELECT id FROM app_user WHERE username='zt22957'), 0, NULL, DATE_SUB(NOW(6), INTERVAL 1 DAY));
INSERT INTO reminder (customer_id, title, remind_at, owner_user_id, done, done_at, created_at) VALUES (9, '发送产品手册', DATE_ADD(NOW(6), INTERVAL 3 DAY), (SELECT id FROM app_user WHERE username='zt22957'), 0, NULL, DATE_ADD(NOW(6), INTERVAL 3 DAY));
INSERT INTO reminder (customer_id, title, remind_at, owner_user_id, done, done_at, created_at) VALUES (10, '旺季舱位方案确认', DATE_SUB(NOW(6), INTERVAL 4 DAY), (SELECT id FROM app_user WHERE username='zt22957'), 1, DATE_SUB(NOW(6), INTERVAL 4 DAY), DATE_SUB(NOW(6), INTERVAL 4 DAY));

-- 100 knowledge articles (25 per category)
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '新人销售第一周工作指引', '新人必读专题：新人销售第一周工作指引，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：新人销售第一周工作指引是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘新人销售第一周工作指引的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 157, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 1 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '客户阶段划分与商机推进标准', '新人必读专题：客户阶段划分与商机推进标准，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户阶段划分与商机推进标准是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户阶段划分与商机推进标准的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 194, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 2 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '如何快速熟悉产品线', '新人必读专题：如何快速熟悉产品线，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何快速熟悉产品线是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何快速熟悉产品线的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 231, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 3 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '拜访计划填写规范', '新人必读专题：拜访计划填写规范，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：拜访计划填写规范是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘拜访计划填写规范的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 268, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 4 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '跟进记录书写要求', '新人必读专题：跟进记录书写要求，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：跟进记录书写要求是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘跟进记录书写要求的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 305, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 5 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '客户拜访礼仪与注意事项', '新人必读专题：客户拜访礼仪与注意事项，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户拜访礼仪与注意事项是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户拜访礼仪与注意事项的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 342, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 6 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '首次电话沟通话术', '新人必读专题：首次电话沟通话术，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：首次电话沟通话术是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘首次电话沟通话术的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 379, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 7 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '如何建立客户信任', '新人必读专题：如何建立客户信任，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何建立客户信任是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何建立客户信任的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 416, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 8 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '销售日报与时间管理', '新人必读专题：销售日报与时间管理，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：销售日报与时间管理是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘销售日报与时间管理的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 453, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 9 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '客户信息录入易错点', '新人必读专题：客户信息录入易错点，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户信息录入易错点是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户信息录入易错点的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 490, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 10 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '如何识别高意向客户', '新人必读专题：如何识别高意向客户，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何识别高意向客户是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何识别高意向客户的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 527, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 11 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '报价单制作与审批流程', '新人必读专题：报价单制作与审批流程，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：报价单制作与审批流程是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘报价单制作与审批流程的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 564, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 12 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '合同签署注意事项', '新人必读专题：合同签署注意事项，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：合同签署注意事项是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘合同签署注意事项的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 601, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 13 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '客户投诉处理流程', '新人必读专题：客户投诉处理流程，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户投诉处理流程是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户投诉处理流程的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 638, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 14 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '跨部门协作须知', '新人必读专题：跨部门协作须知，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：跨部门协作须知是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘跨部门协作须知的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 675, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 15 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '公司组织架构与对接人', '新人必读专题：公司组织架构与对接人，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：公司组织架构与对接人是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘公司组织架构与对接人的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 712, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 16 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '产品报价体系说明', '新人必读专题：产品报价体系说明，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：产品报价体系说明是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘产品报价体系说明的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 749, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 17 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '销售目标拆解方法', '新人必读专题：销售目标拆解方法，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：销售目标拆解方法是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘销售目标拆解方法的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 786, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 18 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '如何做好客户回访', '新人必读专题：如何做好客户回访，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何做好客户回访是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何做好客户回访的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 823, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 19 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '客户档案维护规范', '新人必读专题：客户档案维护规范，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户档案维护规范是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户档案维护规范的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 860, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 20 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '保密与信息安全守则', '新人必读专题：保密与信息安全守则，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：保密与信息安全守则是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘保密与信息安全守则的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 897, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 21 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '费用报销流程', '新人必读专题：费用报销流程，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：费用报销流程是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘费用报销流程的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 934, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 22 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '展会客户跟进要点', '新人必读专题：展会客户跟进要点，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：展会客户跟进要点是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘展会客户跟进要点的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 971, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 23 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '转介绍客户处理流程', '新人必读专题：转介绍客户处理流程，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：转介绍客户处理流程是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘转介绍客户处理流程的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 1008, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 24 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('新人必读', '试用期考核标准', '新人必读专题：试用期考核标准，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：试用期考核标准是新人必读模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘试用期考核标准的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 1045, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 25 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '美国专线空派产品手册', '产品资料专题：美国专线空派产品手册，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：美国专线空派产品手册是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘美国专线空派产品手册的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 1082, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 1 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '美国专线海派产品手册', '产品资料专题：美国专线海派产品手册，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：美国专线海派产品手册是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘美国专线海派产品手册的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 1119, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 2 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '欧洲专线空派产品手册', '产品资料专题：欧洲专线空派产品手册，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：欧洲专线空派产品手册是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘欧洲专线空派产品手册的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 1156, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 3 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '欧洲卡航产品介绍', '产品资料专题：欧洲卡航产品介绍，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：欧洲卡航产品介绍是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘欧洲卡航产品介绍的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 1193, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 4 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '欧洲 DDP 包税渠道说明', '产品资料专题：欧洲 DDP 包税渠道说明，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：欧洲 DDP 包税渠道说明是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘欧洲 DDP 包税渠道说明的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 1230, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 5 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '东南亚专线产品手册', '产品资料专题：东南亚专线产品手册，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：东南亚专线产品手册是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘东南亚专线产品手册的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 1267, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 6 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '日韩专线产品说明', '产品资料专题：日韩专线产品说明，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：日韩专线产品说明是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘日韩专线产品说明的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 1304, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 7 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '带电产品运输规范', '产品资料专题：带电产品运输规范，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：带电产品运输规范是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘带电产品运输规范的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 1341, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 8 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '超大件与超重货物指南', '产品资料专题：超大件与超重货物指南，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：超大件与超重货物指南是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘超大件与超重货物指南的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 1378, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 9 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '危险品禁运清单', '产品资料专题：危险品禁运清单，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：危险品禁运清单是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘危险品禁运清单的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 1415, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 10 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '旺季舱位保障政策', '产品资料专题：旺季舱位保障政策，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：旺季舱位保障政策是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘旺季舱位保障政策的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 1452, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 11 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '货损理赔标准流程', '产品资料专题：货损理赔标准流程，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：货损理赔标准流程是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘货损理赔标准流程的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 1489, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 12 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '海外仓一件代发介绍', '产品资料专题：海外仓一件代发介绍，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：海外仓一件代发介绍是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘海外仓一件代发介绍的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 1526, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 13 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', 'FBA 头程服务说明', '产品资料专题：FBA 头程服务说明，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：FBA 头程服务说明是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘FBA 头程服务说明的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 1563, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 14 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '国际快递小包产品', '产品资料专题：国际快递小包产品，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：国际快递小包产品是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘国际快递小包产品的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 1600, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 15 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '专线计费重规则', '产品资料专题：专线计费重规则，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：专线计费重规则是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘专线计费重规则的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 1637, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 16 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '燃油附加费说明', '产品资料专题：燃油附加费说明，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：燃油附加费说明是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘燃油附加费说明的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 1674, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 17 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '偏远地区派送范围', '产品资料专题：偏远地区派送范围，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：偏远地区派送范围是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘偏远地区派送范围的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 1711, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 18 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '退件与改址处理规范', '产品资料专题：退件与改址处理规范，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：退件与改址处理规范是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘退件与改址处理规范的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 1748, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 19 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '清关资料准备清单', '产品资料专题：清关资料准备清单，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：清关资料准备清单是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘清关资料准备清单的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 1785, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 20 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '敏感货申报要求', '产品资料专题：敏感货申报要求，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：敏感货申报要求是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘敏感货申报要求的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 1822, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 21 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '产品时效参考表', '产品资料专题：产品时效参考表，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：产品时效参考表是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘产品时效参考表的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 1859, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 22 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '客户报价模板说明', '产品资料专题：客户报价模板说明，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户报价模板说明是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户报价模板说明的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 1896, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 23 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '产品常见问题解答', '产品资料专题：产品常见问题解答，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：产品常见问题解答是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘产品常见问题解答的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 1933, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 24 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('产品资料', '新产品上线培训资料', '产品资料专题：新产品上线培训资料，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：新产品上线培训资料是产品资料模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘新产品上线培训资料的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 1970, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 25 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '面对价格太贵的四种回应', '销售话术专题：面对价格太贵的四种回应，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：面对价格太贵的四种回应是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘面对价格太贵的四种回应的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 2007, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 1 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '客户说已有合作商的应对', '销售话术专题：客户说已有合作商的应对，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户说已有合作商的应对是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户说已有合作商的应对的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 2044, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 2 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '如何引导客户说出真实需求', '销售话术专题：如何引导客户说出真实需求，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何引导客户说出真实需求是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何引导客户说出真实需求的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 2081, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 3 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '报价后客户不回消息怎么办', '销售话术专题：报价后客户不回消息怎么办，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：报价后客户不回消息怎么办是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘报价后客户不回消息怎么办的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 2118, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 4 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '首次拜访开场白示例', '销售话术专题：首次拜访开场白示例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：首次拜访开场白示例是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘首次拜访开场白示例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 2155, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 5 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '如何向老板型客户汇报', '销售话术专题：如何向老板型客户汇报，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何向老板型客户汇报是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何向老板型客户汇报的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 2192, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 6 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '老客户增购的切入时机', '销售话术专题：老客户增购的切入时机，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：老客户增购的切入时机是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘老客户增购的切入时机的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 2229, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 7 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '拒绝客户降价要求的技巧', '销售话术专题：拒绝客户降价要求的技巧，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：拒绝客户降价要求的技巧是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘拒绝客户降价要求的技巧的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 2266, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 8 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '客户犹豫时如何推动决策', '销售话术专题：客户犹豫时如何推动决策，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户犹豫时如何推动决策是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户犹豫时如何推动决策的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 2303, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 9 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '如何用案例打动客户', '销售话术专题：如何用案例打动客户，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何用案例打动客户是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何用案例打动客户的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 2340, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 10 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '电话预约拜访话术', '销售话术专题：电话预约拜访话术，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：电话预约拜访话术是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘电话预约拜访话术的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 2377, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 11 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '微信跟进客户模板', '销售话术专题：微信跟进客户模板，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：微信跟进客户模板是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘微信跟进客户模板的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 2414, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 12 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '处理客户投诉的沟通步骤', '销售话术专题：处理客户投诉的沟通步骤，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：处理客户投诉的沟通步骤是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘处理客户投诉的沟通步骤的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 2451, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 13 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '如何挖掘客户潜在需求', '销售话术专题：如何挖掘客户潜在需求，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何挖掘客户潜在需求是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何挖掘客户潜在需求的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 2488, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 14 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '面对竞品低价的话术', '销售话术专题：面对竞品低价的话术，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：面对竞品低价的话术是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘面对竞品低价的话术的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 125, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 15 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '客户说要再考虑一下', '销售话术专题：客户说要再考虑一下，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户说要再考虑一下是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户说要再考虑一下的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 162, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 16 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '如何介绍时效优势', '销售话术专题：如何介绍时效优势，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何介绍时效优势是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何介绍时效优势的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 199, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 17 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '如何解释旺季涨价', '销售话术专题：如何解释旺季涨价，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何解释旺季涨价是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何解释旺季涨价的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 236, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 18 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '要求转介绍的话术', '销售话术专题：要求转介绍的话术，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：要求转介绍的话术是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘要求转介绍的话术的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 273, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 19 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '客户内部换人如何重新建立关系', '销售话术专题：客户内部换人如何重新建立关系，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户内部换人如何重新建立关系是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户内部换人如何重新建立关系的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 310, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 20 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '客户拖延签约的应对', '销售话术专题：客户拖延签约的应对，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户拖延签约的应对是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户拖延签约的应对的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 347, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 21 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '如何提升复购率', '销售话术专题：如何提升复购率，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：如何提升复购率是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘如何提升复购率的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 384, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 22 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '客户说服务不好怎么安抚', '销售话术专题：客户说服务不好怎么安抚，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户说服务不好怎么安抚是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户说服务不好怎么安抚的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 421, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 23 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '催款沟通话术', '销售话术专题：催款沟通话术，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：催款沟通话术是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘催款沟通话术的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 458, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 24 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('销售话术', '节日问候与维护话术', '销售话术专题：节日问候与维护话术，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：节日问候与维护话术是销售话术模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘节日问候与维护话术的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 495, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 25 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '某 3C 大卖旺季舱位保障案例', '案例分享专题：某 3C 大卖旺季舱位保障案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：某 3C 大卖旺季舱位保障案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘某 3C 大卖旺季舱位保障案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 532, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 1 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '华南跨境物流客户挽回案例', '案例分享专题：华南跨境物流客户挽回案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：华南跨境物流客户挽回案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘华南跨境物流客户挽回案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 569, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 2 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '服装品类欧洲专线案例', '案例分享专题：服装品类欧洲专线案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：服装品类欧洲专线案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘服装品类欧洲专线案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 606, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 3 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '家居大件海派运输案例', '案例分享专题：家居大件海派运输案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：家居大件海派运输案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘家居大件海派运输案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 643, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 4 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '美妆客户空派时效优化案例', '案例分享专题：美妆客户空派时效优化案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：美妆客户空派时效优化案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘美妆客户空派时效优化案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 680, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 5 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '新客户首单突破案例', '案例分享专题：新客户首单突破案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：新客户首单突破案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘新客户首单突破案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 717, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 6 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '老客户增购东南亚线路案例', '案例分享专题：老客户增购东南亚线路案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：老客户增购东南亚线路案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘老客户增购东南亚线路案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 754, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 7 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '旺季爆仓应急预案案例', '案例分享专题：旺季爆仓应急预案案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：旺季爆仓应急预案案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘旺季爆仓应急预案案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 791, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 8 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '高价值货物保险方案案例', '案例分享专题：高价值货物保险方案案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：高价值货物保险方案案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘高价值货物保险方案案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 828, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 9 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '客户投诉圆满处理案例', '案例分享专题：客户投诉圆满处理案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户投诉圆满处理案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户投诉圆满处理案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 865, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 10 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '展会获客转化案例', '案例分享专题：展会获客转化案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：展会获客转化案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘展会获客转化案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 902, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 11 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '转介绍客户成交案例', '案例分享专题：转介绍客户成交案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：转介绍客户成交案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘转介绍客户成交案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 939, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 12 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '报价谈判双赢案例', '案例分享专题：报价谈判双赢案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：报价谈判双赢案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘报价谈判双赢案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 976, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 13 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '中小卖家成长陪伴案例', '案例分享专题：中小卖家成长陪伴案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：中小卖家成长陪伴案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘中小卖家成长陪伴案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 1013, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 14 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '多平台卖家物流整合案例', '案例分享专题：多平台卖家物流整合案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：多平台卖家物流整合案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘多平台卖家物流整合案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 1050, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 15 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '大客户年度合约续签案例', '案例分享专题：大客户年度合约续签案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：大客户年度合约续签案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘大客户年度合约续签案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 1087, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 16 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '清关异常快速解决案例', '案例分享专题：清关异常快速解决案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：清关异常快速解决案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘清关异常快速解决案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 1124, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 17 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '偏远地区配送优化案例', '案例分享专题：偏远地区配送优化案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：偏远地区配送优化案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘偏远地区配送优化案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 1161, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 18 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '退货换标服务案例', '案例分享专题：退货换标服务案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：退货换标服务案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘退货换标服务案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 1198, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 19 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '节假日高峰期发货案例', '案例分享专题：节假日高峰期发货案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：节假日高峰期发货案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘节假日高峰期发货案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '客户成功部', 1235, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 20 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '新锐品牌出海案例', '案例分享专题：新锐品牌出海案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：新锐品牌出海案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘新锐品牌出海案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '销售运营部', 1272, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 21 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '供应链降本增效案例', '案例分享专题：供应链降本增效案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：供应链降本增效案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘供应链降本增效案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '培训组', 1309, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 22 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '客户满意度提升案例', '案例分享专题：客户满意度提升案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：客户满意度提升案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘客户满意度提升案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '产品中心', 1346, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 23 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '跨区域协同成单案例', '案例分享专题：跨区域协同成单案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：跨区域协同成单案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘跨区域协同成单案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华南大区', 1383, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 24 DAY), NOW(6));
INSERT INTO knowledge_article (category, title, summary, content, author_name, views, status, published_at, created_at) VALUES ('案例分享', '紧急订单加急处理案例', '案例分享专题：紧急订单加急处理案例，帮助销售同事快速掌握要点并在客户沟通中落地。', '一、背景与目标：紧急订单加急处理案例是案例分享模块中的重点内容，本文结合一线销售场景整理可执行的方法和标准动作。

二、操作要点：在客户沟通与跟进过程中，按照“了解需求—匹配方案—确认时间—持续跟进”的顺序推进，所有关键信息当天录入系统，便于团队协同查阅。

三、常见问题：遇到客户异议时先确认原因，再用数据和案例说明价值；对于需要跨部门支持的事项，及时在系统中发起协同并保留沟通记录。

四、总结：持续复盘紧急订单加急处理案例的执行效果，结合客户反馈优化话术与方案，逐步沉淀为团队可复用的经验。', '华东大区', 1420, 'PUBLISHED', DATE_SUB(CURDATE(), INTERVAL 25 DAY), NOW(6));
