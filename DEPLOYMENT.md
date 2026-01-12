# Vercel 部署指南

本文档将指导您如何将装修预算管理系统部署到 Vercel。

## 前置准备

1. **GitHub 账户**
   - 访问 https://github.com 创建账户
   - 创建一个新的公开仓库，命名为 `yus`

2. **Supabase 账户**
   - 访问 https://supabase.com 创建账户
   - 创建一个新的项目

3. **Vercel 账户**
   - 访问 https://vercel.com 使用 GitHub 账户登录

## 部署步骤

### 1. 推送代码到 GitHub

首先，将代码推送到您在 GitHub 创建的仓库：

```bash
# 添加远程仓库（替换为您的仓库地址）
git remote add origin https://github.com/yourusername/yus.git

# 推送代码
git branch -M main
git push -u origin main
```

### 2. 配置 Supabase 数据库

1. 登录 Supabase 控制台
2. 创建新项目
3. 等待数据库创建完成
4. 进入项目设置 → Database
5. 获取以下信息：
   - Host
   - Database name
   - Port
   - Username
   - Password

6. 运行数据库迁移：

```bash
# 在项目根目录运行
npx prisma migrate deploy
```

7. 构建数据库连接 URL：

```env
postgresql://[username]:[password]@[host]:[port]/[database]
```

### 3. 配置 Vercel 项目

1. 登录 Vercel
2. 点击 "Add New" → "Project"
3. 导入您的 GitHub 仓库
4. Vercel 会自动检测 Next.js 项目

### 4. 配置环境变量

在 Vercel 项目设置中添加以下环境变量：

| 变量名 | 说明 | 值 |
|--------|------|-----|
| `DATABASE_URL` | 数据库连接字符串 | 从 Supabase 获取 |
| `NEXTAUTH_SECRET` | NextAuth 密钥 | 生成随机字符串 |
| `NEXTAUTH_URL` | 应用 URL | `https://your-project.vercel.app` |

**生成 NEXTAUTH_SECRET：**
```bash
openssl rand -base64 32
# 或在 Node.js 中运行
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 5. 部署

1. 点击 "Deploy" 按钮
2. 等待部署完成（通常需要 2-3 分钟）
3. 部署完成后，Vercel 会提供一个 URL

### 6. 配置自定义域名（可选）

1. 在 Vercel 项目设置中
2. 进入 "Domains"
3. 添加您的自定义域名
4. 按照提示配置 DNS

## 验证部署

1. 访问部署的 URL
2. 注册一个新账户
3. 创建测试项目
4. 验证所有功能是否正常

## 常见问题

### Q: 部署失败，显示 "DATABASE_URL" 错误

A: 确保环境变量已正确配置，特别是 `DATABASE_URL` 格式是否正确。

### Q: 数据库连接失败

A: 检查：
1. Supabase 项目是否已启动
2. 数据库 URL 格式是否正确
3. 是否使用了正确的用户名和密码

### Q: 认证功能不工作

A: 确保：
1. `NEXTAUTH_SECRET` 已设置
2. `NEXTAUTH_URL` 与部署的 URL 匹配
3. 使用了 HTTPS（生产环境）

### Q: 构建时间过长

A: 这是正常的，首次部署可能需要更长时间。后续部署会更快。

## 本地开发

部署后，您仍然可以在本地进行开发：

```bash
# 安装依赖
npm install

# 配置本地环境变量
cp .env.example .env

# 运行开发服务器
npm run dev
```

## 更新部署

每次推送到 GitHub 主分支，Vercel 会自动触发新的部署。

```bash
git add .
git commit -m "Your commit message"
git push
```

## 监控和日志

Vercel 提供完整的部署日志和性能监控：

1. 访问项目 Dashboard
2. 查看 "Deployments" 了解部署历史
3. 查看 "Logs" 了解运行时错误
4. 查看 "Analytics" 了解性能指标

## 支持

如有问题，请：
1. 查看 [Vercel 文档](https://vercel.com/docs)
2. 查看 [Next.js 部署文档](https://nextjs.org/docs/deployment)
3. 在 GitHub 提交 Issue

---

**祝您部署顺利！**