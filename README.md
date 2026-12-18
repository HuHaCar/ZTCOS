# ZTCOS

纵腾销售过程管理 App（Expo/React Native）+ Spring Boot 后端。当前阶段已完成：**项目初始化 + 登录页 + 密码加密传输 + 双 Token 鉴权**，数据库使用 Docker 中的 MySQL 8。

| 登录页 | 登录后（占位首页） |
|---|---|
| ![登录页](docs/login.png) | ![首页](docs/home.png) |

```
ZTCOS/
├── docker-compose.yml   ZTCOS 独立 compose 项目（名 `ztcos`）：目前仅 mysql（ztcos-mysql，3307）
├── .env.example         环境变量模板（复制为 .env 使用，.env 不入库）
├── mobile/              Expo SDK 58 (RN 0.88) + TypeScript
│   ├── App.tsx                    启动时恢复会话：未登录显示登录页，已登录进入占位首页
│   ├── src/screens/LoginScreen.tsx 登录页
│   ├── src/screens/HomeScreen.tsx  登录后的占位首页（验证受保护接口）
│   ├── src/auth/crypto.ts          RSA-OAEP-SHA256 加密密码（node-forge + expo-crypto 安全随机数）
│   ├── src/auth/AuthContext.tsx    登录/登出/会话恢复状态
│   ├── src/api/client.ts           Bearer 注入、401 自动刷新（并发去重）、SecureStore 存 Refresh Token
│   ├── plugins/withNdkVersion.js   本地 config plugin（钉死已安装 NDK + 修复 Windows CMake 长路径）
│   └── scripts/smoke-auth.mjs      后端鉴权端到端冒烟测试
└── backend/             Spring Boot 3.5 + Java 21 + Spring Security + Nimbus JOSE + MySQL + Flyway
    └── src/main/java/com/ztcos/
        ├── auth/       AuthController / AuthService / JwtService / RsaKeyService
        ├── security/   JwtAuthenticationFilter / SecurityConfig
        ├── token/      RefreshToken 实体与仓库（只存 SHA-256 哈希）
        ├── user/       AppUser / UserSeeder（默认账号 admin）
        └── common/     统一错误响应
```

## Docker 规划

- 与 OrderCenter 的 `order-center-dev` 项目**完全隔离**：ZTCOS 是独立的 compose 项目 `ztcos`，容器 `ztcos-mysql`，宿主机端口 **3307**（3306 已被 OrderCenter 占用），数据卷 `ztcos-mysql-data`，网络 `ztcos_default`。
- 镜像沿用 `mysql:8.0`；数据库 `ztcos`、账号 `ztcos`（默认密码 `ztcos123`，可在 `.env` 覆盖）。
- 目前 compose 里只有 MySQL；以后需要缓存/后端容器化时再往同一个 compose 追加 `redis`、`backend` 服务，不混用 OrderCenter 的容器。RabbitMQ 不需要。

## 启动后端

```bat
:: 1. 启动 ZTCOS 的 MySQL 容器（首次会初始化库和账号）
cd /d F:\codes\ZTCOS
copy .env.example .env
docker compose up -d mysql

:: 2. 启动 Spring Boot（Flyway 自动执行 V1__init.sql 建表，Seeder 创建 admin）
cd /d F:\codes\ZTCOS\backend
mvnw.cmd spring-boot:run
```

后端默认连接 `jdbc:mysql://localhost:3307/ztcos`（可用 `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` 覆盖），JPA 为 `ddl-auto: validate`，表结构完全由 `src/main/resources/db/migration/V1__init.sql` 管理。

首次启动自动创建演示账号：

- 账号：`admin`
- 密码：`Ztcos@123`（可用环境变量 `SEED_ADMIN_PASSWORD` 覆盖；仅首次建号时生效）

## 登录鉴权设计

- **密码加密传输**：客户端先 `GET /api/auth/public-key` 拿到服务端 RSA 2048 公钥，把 `{password, ts}` 用 **RSA-OAEP-SHA256** 加密后 Base64 放进 `encryptedPassword`；服务端解密并校验 `ts` 在 5 分钟内防重放。生产环境仍需全程 HTTPS。
- **密码存储**：服务端 BCrypt 哈希，不存明文。
- **双 Token**：
  - Access Token：JWT HS256（Nimbus JOSE），有效期 **30 分钟**（`app.auth.access-token-ttl-minutes: 30`），只放内存。
  - Refresh Token：32 字节随机串，有效期 **2 天**（`app.auth.refresh-token-ttl-days: 2`），数据库只存 SHA-256 哈希，客户端存 `expo-secure-store`（Android Keystore / iOS Keychain）。
  - `/api/auth/refresh` 每次刷新都会**轮换**：旧 Refresh Token 立即作废，返回新的双 Token（刷新后重新计 2 天）。
  - 退出登录吊销 Refresh Token；Access Token 无状态，最迟 30 分钟后自然失效。

### 接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/auth/public-key` | 获取登录加密公钥（keyId/algorithm/publicKey） |
| POST | `/api/auth/login` | `{username, encryptedPassword}` → 双 Token + 用户信息 |
| POST | `/api/auth/refresh` | `{refreshToken}` → 新双 Token（旧 refresh 作废） |
| POST | `/api/auth/logout` | `{refreshToken}` → 吊销 |
| GET | `/api/auth/me` | 需要 `Authorization: Bearer <accessToken>` |

## 启动 App

```bat
:: 1. 启动模拟器（F 盘的 AVD）
"F:\Android\Sdk\emulator\emulator.exe" -avd Medium_Phone_API_37.0

:: 2. 启动 Expo Metro（不要加 --localhost，否则 Android 模拟器会被 403 拒绝）
cd /d F:\codes\ZTCOS\mobile
npx expo start --port 8081

:: 3. 另一个终端：构建并安装到模拟器（首次约几分钟；之后改 JS 直接热更新）
cd /d F:\codes\ZTCOS\mobile
npx expo run:android
```

- 只想快速构建模拟器用的 x86_64 包（少编 3 个架构，更快）：

  ```bat
  cd /d F:\codes\ZTCOS\mobile\android
  gradlew.bat assembleDebug -PreactNativeArchitectures=x86_64
  adb install -r app\build\outputs\apk\debug\app-debug.apk
  ```

- Android 模拟器默认请求后端 `http://10.0.2.2:8080`（即宿主机 8080）；iOS 模拟器/Web 用 `http://localhost:8080`。
- **真机调试**：手机与电脑同一局域网，设置 `set EXPO_PUBLIC_API_BASE_URL=http://电脑局域网IP:8080` 后再启动 Metro（后端默认监听所有网卡）。
- `mobile/android` 是 `npx expo prebuild` 生成的（CNG 模式，已加入 `.gitignore`）。`plugins/withNdkVersion.js` 会在 prebuild 时：把 NDK 固定为本机已装的 `28.2.13676358`，并设置 `expo.android.cmakeObjectPathMax=0` 让 CMake 对长路径做哈希缩短（否则 Windows 上 Ninja 编译 codegen C++ 会报路径过长）。

### 冒烟测试（后端跑起来后）

```bat
cd /d F:\codes\ZTCOS\mobile
node scripts/smoke-auth.mjs
```

会依次验证：公钥接口 → 错误密码 401 → 正确密码登录 → Access 1800s / Refresh 172800s → `/me` → refresh 轮换且旧 token 失效 → logout 后 refresh 失效。
