# 备份说明

## 备份信息
- **备份时间**: 2026-02-20 23:45:23
- **版本**: GML-5V-0217

## 备份内容
- `src/` - 源代码目录
- `public/` - 静态资源目录
- `package.json` - 项目依赖配置
- `next.config.ts` - Next.js 配置
- `netlify.toml` - Netlify 部署配置
- `.gitignore` - Git 忽略规则
- `.env.example` - 环境变量示例

## 主要功能
1. 管理员后台系统
   - 账号申请管理
   - 用户权限管理
   - 品牌和渠道权限分配

2. 数据仪表盘
   - 数据总览
   - 趋势图表
   - SKU 业绩分析
   - Campaign 表格

3. 用户认证
   - Firebase 多项目认证
   - 权限控制
   - 品牌选择器

## 部署说明
1. 在 Netlify 配置环境变量（参考 .env.example）
2. 连接 Git 仓库自动部署
