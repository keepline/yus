# Supabase 数据库配置指南

本文档将指导您如何配置 Supabase 数据库并完成迁移。

## 📋 前置准备

1. **注册 Supabase 账户**
   - 访问 [https://supabase.com](https://supabase.com)
   - 使用 GitHub 或 Email 注册账户

## 🚀 配置步骤

### 1. 创建 Supabase 项目

1. 登录 Supabase 控制台
2. 点击 "New Project"
3. 填写项目信息：
   - **Name**: `yus-renovation-budget` (或您喜欢的名称)
   - **Database Password**: 设置一个强密码（请务必保存！）
   - **Region**: 选择离您最近的区域（推荐：Northeast Asia (Tokyo) 或 Southeast Asia (Singapore)）
   - **Pricing Plan**: 选择 Free 或其他计划
4. 点击 "Create new project"
5. 等待 2-3 分钟，直到项目创建完成

### 2. 获取数据库连接信息

项目创建完成后：

1. 进入项目仪表板
2. 点击左侧菜单的 **Settings** (齿轮图标)
3. 选择 **Database**
4. 在 **Connection string** 部分，找到 **URI** 选项卡
5. 复制连接字符串，格式类似：

```
postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres
```

**重要提示：** 
- 将 `[YOUR-PASSWORD]` 替换为您在步骤1中设置的数据库密码
- 确保在URL末尾添加 `?schema=public`

### 3. 配置本地环境变量

1. 在项目根目录找到 `.env` 文件
2. 将 `DATABASE_URL` 更新为您的 Supabase 连接字符串：

```env
DATABASE_URL="postgresql://postgres.xxxxx:YOUR_PASSWORD@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres?schema=public"
```

3. 生成 `NEXTAUTH_SECRET`：

**方法一：使用 OpenSSL (推荐)**
```bash
openssl rand -base64 32
```

**方法二：使用 Node.js**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**方法三：在线生成**
访问 [https://generate-secret.vercel.app/32](https://generate-secret.vercel.app/32)

4. 将生成的密钥填入 `.env` 文件：

```env
NEXTAUTH_SECRET="your-generated-secret-here"
```

### 4. 获取 Supabase API 密钥（可选）

如果您需要直接使用 Supabase 客户端：

1. 在项目设置中，选择 **API**
2. 复制以下信息：
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGc...` (很长的字符串)

3. 更新 `.env` 文件：

```env
NEXT_PUBLIC_SUPABASE_URL="https://xxxxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGc..."
```

### 5. 完整的 .env 文件示例

```env
# 数据库配置
DATABASE_URL="postgresql://postgres.xxxxx:your_password@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres?schema=public"

# NextAuth.js 配置
NEXTAUTH_SECRET="generated-secret-key-32-bytes"
NEXTAUTH_URL="http://localhost:3000"

# Supabase 配置（可选）
NEXT_PUBLIC_SUPABASE_URL="https://xxxxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## 🗄️ 数据库迁移

配置完环境变量后，运行以下命令初始化数据库：

### 1. 安装依赖（如果还没安装）

```bash
npm install
```

### 2. 初始化 Prisma 迁移

```bash
npx prisma migrate dev --name init
```

这将：
- 创建数据库表结构
- 生成迁移文件
- 生成 Prisma Client

### 3. 生成 Prisma Client（如果需要）

```bash
npx prisma generate
```

### 4. 验证数据库连接

```bash
npx prisma studio
```

这将打开 Prisma Studio，您可以在浏览器中查看和管理数据库。

## ✅ 验证配置

1. **检查数据库表**
   - 打开 Supabase 控制台
   - 进入 **Table Editor**
   - 您应该看到以下表：
     - User
     - Account
     - Session
     - VerificationToken
     - Project
     - Budget
     - BudgetCategory
     - BudgetItem
     - Expense
     - Supplier
     - Invoice
     - Notification

2. **启动开发服务器**
   ```bash
   npm run dev
   ```

3. **访问应用**
   - 打开浏览器访问 http://localhost:3000
   - 尝试注册新用户

## 🔧 常见问题

### Q1: 连接数据库失败

**错误信息**: `Can't reach database server`

**解决方法**:
1. 检查 Supabase 项目是否处于活动状态
2. 确认 DATABASE_URL 格式正确
3. 确认密码中没有特殊字符（如有，需要 URL 编码）
4. 检查网络连接

### Q2: 密码包含特殊字符

如果您的数据库密码包含特殊字符，需要进行 URL 编码：

| 字符 | 编码 |
|------|------|
| @    | %40  |
| #    | %23  |
| $    | %24  |
| %    | %25  |
| &    | %26  |
| +    | %2B  |

**示例**:
```
原密码: Pass@123#
编码后: Pass%40123%23
```

### Q3: Prisma 迁移失败

**解决方法**:
1. 删除 `prisma/migrations` 文件夹（如果存在）
2. 在 Supabase 控制台清空所有表
3. 重新运行 `npx prisma migrate dev --name init`

### Q4: 找不到 DATABASE_URL

**错误信息**: `Environment variable not found: DATABASE_URL`

**解决方法**:
1. 确认 `.env` 文件在项目根目录
2. 确认文件名正确（不是 `.env.txt`）
3. 重启开发服务器

## 📚 相关资源

- [Supabase 官方文档](https://supabase.com/docs)
- [Prisma 文档](https://www.prisma.io/docs)
- [NextAuth.js 文档](https://authjs.dev)

## 🎉 下一步

配置完成后，您可以：

1. 创建测试账户
2. 开始使用应用功能
3. 查看 [README.md](README.md) 了解更多功能
4. 准备部署到 Vercel（参见 [DEPLOYMENT.md](DEPLOYMENT.md)）

---

**需要帮助？** 请在 GitHub Issues 中提问。
