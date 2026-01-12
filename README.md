# 装修预算管理系统

专业的装修预算规划与统计平台，让装修预算更透明、更可控。

## ✨ 功能特性

### 核心功能
- **项目管理** - 创建和管理多个装修项目，支持毛坯房、精装房等模板
- **预算管理** - 详细的预算分类系统，涵盖基础工程、主材、家具、家电等
- **支出追踪** - 记录每一笔支出，支持多种支付方式
- **数据统计** - 可视化图表展示预算趋势和分类占比
- **智能分析** - 实时计算预算vs实际支出，超支预警
- **报表导出** - 支持导出Excel和PDF格式

### 技术亮点
- **现代化UI** - 基于shadcn/ui的精美界面，支持深色模式
- **响应式设计** - 完美适配桌面、平板和移动设备
- **数据安全** - 企业级数据加密，多重安全防护
- **高性能** - Next.js 14 + Prisma ORM，极速响应

## 🛠️ 技术栈

### 前端
- **Next.js 14** - React框架，App Router
- **shadcn/ui** - 现代化UI组件库
- **Tailwind CSS** - CSS框架
- **Recharts** - 数据可视化图表库
- **Zustand** - 轻量级状态管理
- **React Hook Form + Zod** - 表单验证

### 后端
- **Next.js API Routes** - 统一前后端
- **Prisma ORM** - 类型安全的数据库操作
- **NextAuth.js v5** - 用户认证

### 数据库
- **PostgreSQL** - 生产级关系型数据库
- **Supabase** - 云端数据库托管

### 部署
- **Vercel** - Next.js官方推荐平台
- **Supabase** - 数据库托管

## 📦 安装部署

### 前置要求
- Node.js 18+ 
- PostgreSQL 数据库

### 1. 克隆项目
```bash
git clone https://github.com/yourusername/yus.git
cd yus
```

### 2. 安装依赖
```bash
npm install
```

### 3. 配置环境变量
复制 `.env.example` 为 `.env` 并配置以下变量：

```env
DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. 初始化数据库
```bash
npx prisma migrate dev
npx prisma generate
```

### 5. 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:3000 查看应用

## 📂 项目结构

```
yus/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # 认证页面
│   │   ├── login/
│   │   └── register/
│   ├── dashboard/                # 主应用
│   │   ├── projects/             # 项目管理
│   │   ├── analytics/            # 统计分析
│   │   └── settings/             # 设置
│   ├── api/                      # API路由
│   └── layout.tsx
├── components/                   # React组件
│   ├── ui/                       # shadcn/ui组件
│   └── ...
├── lib/                          # 工具库
│   ├── db.ts                     # Prisma客户端
│   ├── auth.ts                   # NextAuth配置
│   ├── utils.ts                  # 工具函数
│   └── validations.ts            # Zod验证
├── prisma/                       # Prisma
│   ├── schema.prisma             # 数据库Schema
│   └── seed.ts                   # 初始数据
└── public/                       # 静态资源
```

## 📊 数据库设计

### 主要数据模型
- **User** - 用户信息
- **Project** - 装修项目
- **Budget** - 预算
- **BudgetCategory** - 预算分类
- **BudgetItem** - 预算项
- **Expense** - 支出记录
- **Supplier** - 供应商
- **Invoice** - 发票/合同
- **Notification** - 通知

详见 `prisma/schema.prisma`

## 🔑 关键功能说明

### 1. 预算分类系统
```typescript
enum CategoryType {
  BASIC,           // 基础工程（拆改、水电、泥瓦、木工、油漆）
  MAIN_MATERIAL,    // 主材费用（瓷砖、地板、门窗、厨卫、开关面板）
  FURNITURE,        // 家具软装（床、沙发、柜子、窗帘、饰品）
  APPLIANCE,        // 家电设备（空调、冰箱、洗衣机、热水器）
  DESIGN,           // 设计费用
  OTHER             // 其他费用
}
```

### 2. 预算项状态追踪
```typescript
enum ItemStatus {
  PENDING,          // 待开始
  IN_PROGRESS,      // 进行中
  COMPLETED,        // 已完成
  CANCELLED         // 已取消
}
```

### 3. 支付方式支持
```typescript
enum PaymentMethod {
  CASH,             // 现金
  CREDIT_CARD,      // 信用卡
  TRANSFER,         // 银行转账
  WECHAT,           // 微信支付
  ALIPAY,           // 支付宝
  INSTALLMENT,      // 分期
  OTHER             // 其他
}
```

### 4. 智能统计API
- 预算vs实际对比
- 分类支出占比
- 支付方式统计
- 月度支出趋势
- 每平米成本计算

## 🔐 安全特性

- **数据加密** - 敏感信息AES-256加密
- **CSRF防护** - NextAuth内置防护
- **Rate Limiting** - API请求限流
- **输入验证** - Zod Schema验证
- **SQL注入防护** - Prisma ORM参数化查询
- **XSS防护** - React自动转义
- **HTTPS强制** - 生产环境全站SSL
- **JWT认证** - NextAuth.js安全令牌

## 📝 使用指南

### 创建项目
1. 登录后点击"新建项目"
2. 填写项目名称、面积、地址等信息
3. 选择项目模板（毛坯房/精装房/局部改造）
4. 保存项目

### 管理预算
1. 进入项目详情页
2. 点击"新建预算"创建预算方案
3. 添加预算分类（基础工程、主材等）
4. 添加具体的预算项（拆改、水电、瓷砖等）

### 记录支出
1. 在项目详情页的"支出记录"标签页
2. 添加新的支出记录
3. 关联到具体的预算项
4. 选择支付方式和日期

### 查看统计
1. 点击导航栏的"统计"
2. 选择项目查看详细分析
3. 查看各类图表和数据分析

## 🚀 部署到 Vercel

1. 将代码推送到 GitHub
2. 在 Vercel 导入项目
3. 配置环境变量
4. 部署完成

详细步骤见 [Vercel部署指南](DEPLOYMENT.md)

## 📄 许可证

MIT License

## 👥 贡献

欢迎提交 Issue 和 Pull Request！

## 📮 联系方式

- GitHub Issues: https://github.com/yourusername/yus/issues
- Email: your@email.com

---

**装修预算管理系统** - 让装修更简单，预算更透明！