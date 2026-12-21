# ZTCOS

纵腾销售过程管理 App（Expo / React Native + TypeScript）+ Spring Boot 3.5 / Java 21 / MySQL 8 后端。页面数据全部来自后端接口，数据库结构/种子数据由 Flyway 管理（含生产）。

## 固定账号（V3 种子）

| 账号 | 密码 | 显示名 | 角色 |
|---|---|---|---|
| admin | admin123 | 系统管理员 | ADMIN |
| test | 10086Cc | 测试账号 | SALES |
| zt22957 | 10086Cc | 赵明华 | SALES |

三个账号业务权限一致（本版本不做权限控制）。种子同时写入 10 个客户（含 3 个签到点附近客户带经纬度）、8 条访客计划（按 CURDATE 相对生成）、9 条跟进提醒、100 篇知识库文章（4 个分类各 25 篇）、每个账号 3 条初始消息。

## 数据库迁移

- `V1__init.sql`：`app_user`、`refresh_token`
- `V2__cos_business.sql`：`customer`、`contact`、`customer_tag`、`visit_plan`、`follow_up`、`reminder`、`visit_checkin`、`knowledge_article`
- `V3__seed_data.sql`：账号 + 业务演示种子数据（生产也执行）
- `V4__attachments_notifications.sql`：`visit_checkin.photo_url`、`follow_up_attachment`、`app_notification`

## 后端接口（除 auth 外均需 Bearer Token）

- 首页：`GET /api/home?weekStart=&date=`
- 客户：`GET /api/customers?type=&q=`、`GET/PATCH /api/customers/{id}`、`POST /api/customers`、`GET /api/customers/{id}/qrcode`
- 客户标签：`POST /api/customers/{id}/tags`、`DELETE /api/customers/{id}/tags/{tagId}`
- 联系人：`GET /api/contacts`、`POST /api/customers/{id}/contacts`、`PATCH/DELETE /api/customers/{id}/contacts/{contactId}`
- 用户列表（转移负责人）：`GET /api/users`
- 访客计划：`GET/POST /api/visit-plans`、`PATCH /api/visit-plans/{id}`、`PATCH /api/visit-plans/{id}/cancel`
- 跟进：`POST /api/follow-ups`（支持 `attachments` 图片 URL 数组、`remindAt` 自动生成提醒）
- 提醒：`GET /api/reminders`、`POST /api/reminders`、`PATCH /api/reminders/{id}/done`
- 消息：`GET /api/notifications`、`PATCH /api/notifications/{id}/read`、`PATCH /api/notifications/read-all`
- 知识库：`GET /api/knowledge/articles?category=`、`POST /api/knowledge/articles/{id}/view`
- 签到：`GET /api/checkin/nearby?latitude=&longitude=`、`GET /api/checkin/today`、`POST /api/checkin`（`photoUrl`、签到成功自动完成对应/当日计划）
- 上传：`POST /api/files/upload`（multipart `file`，jpg/png ≤5MB），保存到 `F:\codes\ZTCOS\uploads\yyyy\MM\`，通过 `/uploads/**` 访问

## 前端页面（`mobile/src/screens/`）

登录页、首页工作台、客户管理、客户详情（编辑入口、客户二维码/签到码、跟进附件、系统拨号）、编辑客户（类型/商机阶段/标签增删/负责人转移/联系人增删改）、联系人、搜索、访客计划（点击编辑/取消）、新增计划、拜访签到（真实地图 + 签到照片水印上传 + 扫码签到入口）、新增线索、新增跟进（最多 3 张图片 + 下次提醒时间）、跟进提醒（手动新增）、新增提醒、知识库（阅读量自增）、消息通知、扫码页（相机 + 手动输入模拟）。

### 地图与扫码说明

- 地图：`react-native-webview`（原生）/ iframe（Web）加载内置 Leaflet 页面，瓦片使用高德栅格瓦片（无需 Key；实测 OSM 在当前网络不可达，故换成高德瓦片）。签到页通过 `expo-location` 的 `getCurrentPositionAsync` 获取真实坐标，地图 Marker/500m 圈和附近客户查询均使用该坐标；点击地图不会改变坐标，也不调用逆地理接口。
- 签到：底部列表 `GET /api/checkin/nearby` 用定位到的当前坐标查 500m 内客户；签到需上传 1 张照片，前端叠加时间/客户/固定位置水印后上传，再 `POST /api/checkin`。
- 扫码：客户二维码内容 `ztcos://customer/{id}`（客户详情页展示），签到码 `ztcos://checkin?customerId={id}`；扫码直接定位客户/进入该客户签到页（手动点签到）。首页右上扫码入口为扫码定位客户，签到页右上扫码入口为扫码签到。
- 通知：后端站内消息（创建提醒时生成），App 端用 expo-notifications 注册本地定时通知（Web 不支持本地通知，仅站内消息）。

## 运行

```bat
:: 1. 数据库
cd /d F:\codes\ZTCOS
docker compose up -d mysql

:: 2. 后端（首次启动自动执行 V1~V4）
cd /d F:\codes\ZTCOS\backend
mvnw.cmd -DskipTests package
java -jar target\ztcos-backend-0.1.0-SNAPSHOT.jar

:: 3. 前端 Web 预览
cd /d F:\codes\ZTCOS\mobile
npx expo start --web
```

- Web 预览默认请求 `http://localhost:8080`；安卓模拟器默认 `http://10.0.2.2:8080`。
- 新增了 WebView / 相机 / 相册 / 通知 / 截屏原生模块，**安卓端需要重新执行 `npx expo prebuild --platform android`（或 `npx expo run:android`）生成/编译新原生包**；已装旧 APK 无法使用新功能。
- 真机调试：`set EXPO_PUBLIC_API_BASE_URL=http://电脑局域网IP:8080` 后再 `npx expo start`。
- 上传目录：后端默认 `../uploads`（在 `backend` 目录启动即 `F:\codes\ZTCOS\uploads`），可用环境变量 `UPLOAD_DIR` 覆盖；生产与 OrderCenter 同理使用持久化 uploads 目录。
