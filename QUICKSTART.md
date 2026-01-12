# 🚀 快速开始指南

## 当前进度：Supabase 数据库配置阶段

本指南将帮助您快速完成数据库配置并运行项目。

---

## ✅ 已完成

- [x] Next.js 14 项目框架搭建
- [x] Prisma ORM 数据库模型定义
- [x] UI 组件库集成（shadcn/ui）
- [x] 环境变量配置文件创建
- [x] 数据库迁移脚本准备
- [x] 数据种子文件创建

## 🎯 待完成

- [ ] 配置 Supabase 数据库连接
- [ ] 运行数据库迁移
- [ ] 初始化演示数据
- [ ] 启动开发服务器

---

## 📋 配置步骤

### 第一步：运行配置向导

```bash
npm run db:setup
```

这个命令会：
- 检查环境变量配置状态
- 自动生成 `NEXTAUTH_SECRET` 密钥
- 提供详细的配置指导

### 第二步：配置 Supabase 数据库

#### 2.1 创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com)
2. 使用 GitHub 或 Email 注册/登录
3. 点击 **"New Project"**
4. 填写项目信息：
   - **项目名称**: `yus-renovation` (或您喜欢的名称)
   - **数据库密码**: 设置一个强密码（**务必保存！**）
   - **区域选择**: 推荐选择离您最近的区域
     - 🇯🇵 Northeast Asia (Tokyo)
     - 🇸🇬 Southeast Asia (Singapore)
     - 🇨🇳 如果有中国区选项更好
5. 点击 **"Create new project"**
6. 等待 2-3 分钟项目创建完成

#### 2.2 获取数据库连接信息

项目创建完成后：

1. 进入项目 Dashboard
2. 点击左侧 **Settings** (齿轮图标)
3. 选择 **Database** 选项卡
4. 在 **Connection string** 部分
5. 选择 **URI** 标签页
6. 点击 **Copy** 复制连接字符串

连接字符串格式示例：
```
postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres
```

#### 2.3 配置本地环境变量

1. 打开项目根目录的 `.env` 文件
2. 找到 `DATABASE_URL` 这一行
3. 粘贴您的 Supabase 连接字符串
4. **重要**: 将 `[YOUR-PASSWORD]` 替换为实际密码
5. **重要**: 在 URL 末尾添加 `?schema=public`

**完整示例**:
```env
DATABASE_URL="postgresql://postgres.abcdefg:MyPassword123@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres?schema=public"
```

⚠️ **密码包含特殊字符？** 需要 URL 编码：
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`
- `&` → `%26`

### 第三步：安装依赖

```bash
npm install
```

### 第四步：初始化数据库

运行 Prisma 迁移创建数据库表结构：

```bash
npx prisma migrate dev --name init
```

这个命令会：
- ✅ 在 Supabase 创建所有数据库表
- ✅ 生成迁移文件到 `prisma/migrations/`
- ✅ 自动生成 Prisma Client

预期输出：
```
Environment variables loaded from .env
Prisma schema loaded from prisma\schema.prisma
Datasource "db": PostgreSQL database

✔ Enter a name for the new migration: … init
Applying migration `20240101000000_init`

The following migration(s) have been created and applied from new schema changes:

migrations/
  └─ 20240101000000_init/
    └─ migration.sql

Your database is now in sync with your schema.

✔ Generated Prisma Client
```

### 第五步：初始化演示数据（可选）

运行数据种子脚本创建演示账户和项目：

```bash
npm run db:seed
```

这会创建：
- 👤 演示用户账户
  - 邮箱: `demo@example.com`
  - 密码: `123456`
- 🏠 演示装修项目（三室两厅）
- 💰 完整的预算方案示例
- 📊 各类预算分类和预算项

### 第六步：启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

---

## 🎨 体验系统功能

### 使用演示账户登录

1. 打开 http://localhost:3000/login
2. 输入演示账户：
   - 邮箱: `demo@example.com`
   - 密码: `123456`
3. 点击登录

### 或者注册新账户

1. 打开 http://localhost:3000/register
2. 填写注册信息
3. 创建您自己的装修项目

---

## 🛠️ 常用命令

### 数据库相关

```bash
# 查看配置状态
npm run db:setup

# 运行数据库迁移
npm run db:migrate

# 初始化演示数据
npm run db:seed

# 打开 Prisma Studio（数据库可视化工具）
npm run db:studio

# 重新生成 Prisma Client
npm run db:generate

# 推送 schema 变更（不创建迁移）
npm run db:push

# 重置数据库（危险操作！）
npm run db:reset
```

### 开发服务器

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 运行生产服务器
npm run start

# 代码检查
npm run lint
```

---

## ✅ 验证配置成功

### 1. 检查 Supabase 控制台

打开 Supabase 项目的 **Table Editor**，您应该看到以下表：

- ✅ User
- ✅ Account
- ✅ Session
- ✅ VerificationToken
- ✅ Project
- ✅ Budget
- ✅ BudgetCategory
- ✅ BudgetItem
- ✅ Expense
- ✅ Supplier
- ✅ Invoice
- ✅ Notification

### 2. 使用 Prisma Studio 验证

```bash
npm run db:studio
```

浏览器会自动打开 http://localhost:5555，您可以：
- 查看所有数据表
- 浏览数据记录
- 手动添加/编辑数据

### 3. 测试应用功能

- ✅ 用户注册和登录
- ✅ 创建装修项目
- ✅ 添加预算分类和预算项
- ✅ 记录支出
- ✅ 查看统计数据

---

## ❓ 遇到问题？

### 问题 1: 数据库连接失败

**错误信息**:
```
Can't reach database server at xxx.supabase.co
```

**解决方法**:
1. 检查 Supabase 项目是否处于活动状态
2. 确认 `DATABASE_URL` 格式正确
3. 确认密码已正确替换
4. 检查网络连接和防火墙设置

### 问题 2: 找不到 DATABASE_URL

**错误信息**:
```
Environment variable not found: DATABASE_URL
```

**解决方法**:
1. 确认 `.env` 文件在项目根目录
2. 确认文件名不是 `.env.txt`
3. 重启终端或 VS Code
4. 重新运行 `npm run db:setup`

### 问题 3: Prisma 迁移冲突

**错误信息**:
```
Migration ... failed to apply cleanly
```

**解决方法**:
```bash
# 方案 1: 重置数据库（会删除所有数据）
npm run db:reset

# 方案 2: 手动清理
# 在 Supabase SQL Editor 中运行:
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

# 然后重新迁移
npx prisma migrate dev --name init
```

---

## 📚 更多文档

- 📖 [完整 README](README.md) - 项目功能介绍
- 🗄️ [Supabase 配置详解](SUPABASE_SETUP.md) - 详细配置步骤
- 🚀 [部署指南](DEPLOYMENT.md) - Vercel 部署教程
- 📐 [架构设计](ARCHITECTURE.md) - 系统架构说明
- 🔌 [API 文档](API.md) - 后端 API 接口

---

## 🎉 配置完成！

恭喜！您已经完成了数据库配置。现在可以：

1. ✨ 开始使用装修预算管理系统
2. 📝 创建您的第一个装修项目
3. 💰 记录预算和支出
4. 📊 查看统计分析
5. 🚀 准备部署到生产环境

**祝您装修顺利！** 🏠✨

---

有任何问题或建议？欢迎提交 [GitHub Issue](https://github.com/yourusername/yus/issues)
