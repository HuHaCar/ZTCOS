# ZTCOS

纵腾销售过程管理 App 演示版（Expo / React Native + TypeScript）。**业务页面数据全部写死在 `mobile/src/data/mock.ts`**；**登录鉴权仍走后端真实接口**（RSA-OAEP 加密密码 + 双 Token：Access 30 分钟、Refresh 2 天），`backend/` 与数据库脚本未改动。

## 页面

| 页面 | 文件 | 说明 |
|---|---|---|
| 登录页 | `src/screens/LoginScreen.tsx` | 按参考图还原；调用后端 RSA-OAEP 加密登录并保存双 Token（演示账号 admin / Ztcos@123），支持记住密码、协议勾选 |
| 首页工作台 | `src/screens/HomeTab.tsx` | 周历 13–19 日、当日拜访卡片、销售工具六宫格（带提醒角标）、更多入口 |
| 客户管理 | `src/screens/CustomersTab.tsx` | 搜索、筛选、阶段页签（全部/线索/潜在/签约/成交）、客户卡片与风险标签 |
| 联系人 | `src/screens/ContactsTab.tsx` | 联系人列表、搜索、拨号演示、点击进入客户详情 |
| 访客计划 | `src/screens/VisitPlansScreen.tsx` | 拜访计划卡片列表、右下角 + 新建 |
| 拜访签到 | `src/screens/CheckInScreen.tsx` | 高德风格地图 + 500m 电子围栏 + 附近客户签到 |
| 客户详情 | `src/screens/CustomerDetailScreen.tsx` | 客户信息、跟进记录、拜访计划、基本信息、写跟进/新增计划/签到入口 |
| 新增线索 | `src/screens/NewLeadScreen.tsx` | 表单，保存后写入前端客户列表 |
| 新增计划 | `src/screens/NewPlanScreen.tsx` | 表单，保存后写入访客计划列表 |
| 新增跟进 | `src/screens/NewFollowScreen.tsx` | 选择客户与跟进方式，保存后写入对应客户跟进记录 |
| 跟进提醒 | `src/screens/RemindersScreen.tsx` | 待处理/已完成、超时标记、勾选完成 |
| 知识库 | `src/screens/KnowledgeScreen.tsx` | 分类筛选、文章列表、文章详情 |
| 搜索 | `src/screens/SearchScreen.tsx` | 热门搜索、客户/联系人/手机号搜索 |
| 侧边菜单 | `src/screens/MainScreen.tsx` | 首页左上角菜单弹出的抽屉，可切换各页面与退出登录 |

实际运行效果截图在 `docs/screen-*.png`。

## 运行（登录需要后端，其余页面数据为前端写死）

先启动后端：`cd /d F:\codes\ZTCOS && docker compose up -d mysql`，然后 `cd /d F:\codes\ZTCOS\backend && mvnw.cmd spring-boot:run`（默认连接 localhost:3307 的 ztcos 库）。

```bat
cd /d F:\codes\ZTCOS\mobile
npx expo start --web
```

浏览器自动打开 `http://localhost:8081`（或 `npx expo start` 后按 `w`）。改代码保存自动热更新。

想在安卓模拟器预览：

```bat
:: 终端 1
cd /d F:\codes\ZTCOS\mobile
npx expo start

:: 终端 2（首次安装需要）
cd /d F:\codes\ZTCOS\mobile
npx expo run:android --no-bundler
```

## 目录

```
mobile/
├── App.tsx                     登录态切换 + 轻量路由栈
├── src/data/mock.ts            全部写死的数据（客户、计划、提醒、知识库等）
├── src/data/AppData.tsx        前端内存状态（新增线索/计划/跟进、签到、提醒勾选）
├── src/navigation/NavContext.tsx  简单页面栈导航
├── src/auth/AuthContext.tsx    后端登录/刷新令牌/登出状态管理
├── src/auth/storage.ts         Web 用 localStorage / 原生用 SecureStore
├── src/components/             SVG 图标与通用 UI 组件
└── src/screens/                各页面
```

> 页面数据（客户、计划、提醒、知识库等）全部为前端写死；仅登录/刷新/登出调用后端接口。
