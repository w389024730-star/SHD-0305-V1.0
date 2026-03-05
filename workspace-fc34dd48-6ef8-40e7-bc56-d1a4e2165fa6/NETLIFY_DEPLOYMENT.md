# Netlify 部署指南

本项目已配置好 Netlify 部署，可以直接部署。

## 部署前准备

### 1. 环境变量配置

在 Netlify 中设置以下环境变量（共 25 个变量）：

#### 1.1 Mibro Firebase 配置 (6个变量)

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase API Key | `AIzaSy...` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | 认证域名 | `your-project.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | 项目 ID | `shd-shopee-mirbo` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | 存储桶 | `your-project.appspot.com` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | 消息发送者 ID | `123456789` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | 应用 ID | `1:123:web:abc...` |

#### 1.2 70mai KOL Firebase 配置 (6个变量)

用于 70mai 品牌的 Youtube kol(SHOPEE) 渠道。

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `NEXT_PUBLIC_FIREBASE_API_KEY_70MAI_KOL` | Firebase API Key | `AIzaSyCiFkNKwmEcuqUxseBI7fPBEWX1Ey1bHKU` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN_70MAI_KOL` | 认证域名 | `shd-70mai-kol.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID_70MAI_KOL` | 项目 ID | `shd-70mai-kol` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET_70MAI_KOL` | 存储桶 | `shd-70mai-kol.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID_70MAI_KOL` | 消息发送者 ID | `489423175916` |
| `NEXT_PUBLIC_FIREBASE_APP_ID_70MAI_KOL` | 应用 ID | `1:489423175916:web:160c9f842d4c7b33b465c9` |

**数据路径:** `kol_data_v1`

#### 1.3 70mai Google CPAS Firebase 配置 (6个变量)

用于 70mai 品牌的 GOOGLE CPAS(SHOPEE) 渠道。

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `NEXT_PUBLIC_FIREBASE_API_KEY_70MAI_GOOGLE_CPAS` | Firebase API Key | `AIzaSy...` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN_70MAI_GOOGLE_CPAS` | 认证域名 | `maicpas-3bd30.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID_70MAI_GOOGLE_CPAS` | 项目 ID | `maicpas-3bd30` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET_70MAI_GOOGLE_CPAS` | 存储桶 | `maicpas-3bd30.appspot.com` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID_70MAI_GOOGLE_CPAS` | 消息发送者 ID | `798238363121` |
| `NEXT_PUBLIC_FIREBASE_APP_ID_70MAI_GOOGLE_CPAS` | 应用 ID | `1:798238363121:web:...` |

**数据路径:** `shopee_data_v1`

#### 1.4 70mai FB CPAS Firebase 配置 (6个变量)

用于 70mai 品牌的 FB CPAS(SHOPEE) 渠道。

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `NEXT_PUBLIC_FIREBASE_API_KEY_70MAI_FB_CPAS` | Firebase API Key | `AIzaSyBzwFvOnC8NPD_4fOgSBLa9XJUqfgHzFH8` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN_70MAI_FB_CPAS` | 认证域名 | `maicpas.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID_70MAI_FB_CPAS` | 项目 ID | `maicpas` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET_70MAI_FB_CPAS` | 存储桶 | `maicpas.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID_70MAI_FB_CPAS` | 消息发送者 ID | `632216855255` |
| `NEXT_PUBLIC_FIREBASE_APP_ID_70MAI_FB_CPAS` | 应用 ID | `1:632216855255:web:3637668fb5c4f19bc7c692` |

**数据路径:** `ads_data_v1`

#### 1.5 AI 服务配置 (1个变量)

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `DASHSCOPE_API_KEY` | 阿里云 DashScope API Key | `sk-...` |

#### 环境变量统计

| 类别 | 变量数量 |
|------|----------|
| Mibro Firebase | 6 |
| 70mai KOL Firebase | 6 |
| 70mai Google CPAS Firebase | 6 |
| 70mai FB CPAS Firebase | 6 |
| AI 服务 | 1 |
| **总计** | **25** |

### 2. Firebase 安全规则

确保您的 Firebase Realtime Database 有适当的安全规则：

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

### 3. Firebase 项目映射表

| 品牌 | 渠道 | Firebase 项目 ID | 数据路径 |
|------|------|------------------|----------|
| Mibro | youtube-kol | shd-shopee-mirbo | shopee_data_v1 |
| Mibro | google-cpas | shd-shopee-mirbo | shopee_data_v1 |
| Mibro | fb-cpas | shd-shopee-mirbo | shopee_data_v1 |
| 70mai | youtube-kol | shd-70mai-kol | kol_data_v1 |
| 70mai | google-cpas | maicpas-3bd30 | shopee_data_v1 |
| 70mai | fb-cpas | maicpas | ads_data_v1 |

## 部署步骤

### 方法一：通过 Git 部署（推荐）

1. **将代码推送到 GitHub/GitLab/Bitbucket**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **在 Netlify 中创建新站点**
   - 访问 https://app.netlify.com/
   - 点击 "Add new site" → "Import an existing project"
   - 选择您的 Git 仓库
   - 配置构建设置（已自动检测）

3. **配置环境变量**
   - 在 Netlify 站点设置中
   - Site settings → Environment variables
   - 添加上面列出的所有 25 个环境变量
   - 确保选择 **All scopes** 和 **Same value in all deploy contexts**

4. **部署**
   - Netlify 会自动部署
   - 每次 push 到主分支都会触发部署

### 方法二：通过 Netlify CLI 部署

1. **安装 Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **登录 Netlify**
   ```bash
   netlify login
   ```

3. **初始化项目**
   ```bash
   netlify init
   ```

4. **部署**
   ```bash
   netlify deploy --prod
   ```

## 部署后检查

### 1. 验证环境变量
- 确认所有 25 个环境变量已正确设置
- 特别检查 4 个 Firebase 项目的 API Key

### 2. 测试登录功能
- 使用 Firebase 中创建的用户账号登录
- 验证认证流程正常
- 测试所有品牌和渠道的登录

### 3. 测试 API 路由
- `/api/dashboard?brand=mibro&channel=youtube-kol` - Mibro KOL 数据
- `/api/dashboard?brand=70mai&channel=youtube-kol` - 70mai KOL 数据
- `/api/dashboard?brand=70mai&channel=google-cpas` - 70mai Google CPAS 数据
- `/api/dashboard?brand=70mai&channel=fb-cpas` - 70mai FB CPAS 数据
- `/api/ai-chat` - AI 对话功能

### 4. 测试数据库连接
- 确认所有 Firebase Realtime Database 连接正常
- 检查数据路径是否正确

### 5. 测试 FB CPAS 特殊功能
- 确认只显示 AlwaysOn Campaign
- 确认 SKU 排行正常显示
- 确认标题显示为 "AlwaysOn CPAS总览"

## 常见问题

### Q: API 路由返回 404 或 500 错误
**A:** 检查环境变量是否正确设置，特别是 `DASHSCOPE_API_KEY`

### Q: 登录失败
**A:** 
1. 确认 Firebase 用户已创建
2. 检查所有 4 个 Firebase 项目的 Auth Domain 配置
3. 查看 Netlify 函数日志
4. 确认用户在所有 Firebase 项目中都有权限

### Q: 某个品牌/渠道数据获取失败
**A:**
1. 检查对应的 Firebase 环境变量是否正确
2. 确认数据路径配置正确
3. 查看 API 日志中的 Firebase 项目 ID

### Q: 图片加载失败
**A:** 图片优化已禁用（`unoptimized: true`），这是正常的

### Q: 构建失败
**A:** 
1. 检查 Node.js 版本（需要 20+）
2. 确认所有依赖已安装
3. 查看构建日志获取详细错误

### Q: FB CPAS 显示所有 Campaign 而不是只显示 AlwaysOn
**A:** 这是代码逻辑问题，检查 Dashboard.tsx 中的 `alwaysonRawData` 过滤逻辑

## 性能优化建议

1. **启用图片优化**（如果需要）
   - 移除 `unoptimized: true`
   - 配置适当的图片域名

2. **启用 CDN 缓存**
   - Netlify 自动提供 CDN
   - 配置合适的缓存头

3. **监控和分析**
   - 使用 Netlify Analytics
   - 集成 Firebase Analytics

## 更新部署

每次推送代码到主分支会自动触发部署：
```bash
git add .
git commit -m "Update feature"
git push
```

## 回滚

如果新版本有问题，可以在 Netlify 控制台回滚到之前的部署：
- Deploys → 选择之前的部署 → Publish to production

## 项目架构

```
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── dashboard/route.ts    # 主数据 API
│   │   │   ├── ai-chat/route.ts      # AI 对话 API
│   │   │   └── campaigns/route.ts    # Campaign API (备用)
│   │   ├── layout.tsx                # 根布局
│   │   └── page.tsx                  # 主页面
│   ├── components/
│   │   ├── auth/                     # 认证组件
│   │   ├── dashboard/                # 仪表盘组件
│   │   └── ui/                       # UI 组件库
│   ├── contexts/
│   │   └── AuthContext.tsx           # 多项目认证上下文
│   └── lib/
│       ├── firebase.ts               # 多项目 Firebase 配置
│       ├── mockData.ts               # 品牌和渠道配置
│       └── types.ts                  # TypeScript 类型定义
├── netlify.toml                      # Netlify 配置
├── next.config.ts                    # Next.js 配置
└── .env.example                      # 环境变量示例
```

## 技术栈

- **框架:** Next.js 16 (App Router)
- **UI:** React 19 + Tailwind CSS + shadcn/ui
- **数据库:** Firebase Realtime Database (4 个项目)
- **认证:** Firebase Authentication (多项目)
- **AI:** 阿里云 DashScope (Qwen 系列)
- **部署:** Netlify
