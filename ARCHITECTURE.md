# 架构设计文档

本文档描述了装修预算管理系统的技术架构和设计决策。

## 系统架构

### 整体架构

```
┌─────────────┐
│   Client   │
│ (Browser)  │
└─────┬──────┘
      │ HTTPS
      ▼
┌───────────────────────────────────────┐
│         Vercel Edge               │
│  ┌─────────────────────────────┐   │
│  │   Next.js Application     │   │
│  │  (Server Components)     │   │
│  └──────────┬───────────────┘   │
│             │                     │
│  ┌──────────▼───────────────┐   │
│  │  API Routes / Actions    │   │
│  │  (Server Functions)     │   │
│  └──────────┬───────────────┘   │
└─────────────┼──────────────────────┘
              │
              │ Prisma Client
              │
              ▼
┌───────────────────────────────────────┐
│     PostgreSQL Database            │
│    (Hosted by Supabase)          │
└──────────────────────────────────────┘
```

### 技术栈分层

```
┌─────────────────────────────────────┐
│        Presentation Layer          │
│  ┌──────────┬──────────┬─────┐  │
│  │  Pages   │  Components│ UI │  │
│  │ (App Router)  │(shadcn)  │  │
│  └──────────┴──────────┴─────┘  │
├─────────────────────────────────────┤
│         Business Layer           │
│  ┌──────────┬─────────────┐   │
│  │ Server   │  API Routes│   │
│  │ Actions  │   Handlers │   │
│  └──────────┴─────────────┘   │
├─────────────────────────────────────┤
│         Data Access Layer       │
│  ┌──────────┬─────────────┐   │
│  │ Prisma  │  Zod       │   │
│  │   ORM   │ Validations │   │
│  └──────────┴─────────────┘   │
├─────────────────────────────────────┤
│         Infrastructure          │
│  ┌──────────┬─────────────┐   │
│  │ Database │  Auth       │   │
│  │   Pool  │  (NextAuth) │   │
│  └──────────┴─────────────┘   │
└─────────────────────────────────────┘
```

## 核心技术选型

### 前端框架

#### Next.js 14
- **选择理由**：
  - App Router 提供更好的路由和布局控制
  - Server Components 减少客户端 JavaScript
  - 内置 API Routes 无需额外后端
  - 优秀的开发体验和性能

- **关键特性**：
  - React Server Components (RSC)
  - Server Actions（未来扩展）
  - 优化的图片和字体加载
  - 自动代码分割

#### shadcn/ui
- **选择理由**：
  - 基于 Radix UI（无障碍性好）
  - 完全可定制（不是黑盒）
  - Tailwind CSS 友好
  - 现代化设计系统

- **关键组件**：
  - Button, Card, Input, Label
  - Dialog, Dropdown Menu, Tabs
  - Table, Avatar, Badge, Progress

#### Recharts
- **选择理由**：
  - React 生态最佳图表库
  - 声明式 API，易于使用
  - 良好的响应式支持
  - 丰富的图表类型

### 后端技术

#### Next.js API Routes
- **选择理由**：
  - 前后端统一技术栈
  - Serverless 部署友好
  - 类型安全的 API 开发
  - 内置 CORS 和中间件

#### Prisma ORM
- **选择理由**：
  - 类型安全的数据库访问
  - 优秀的 TypeScript 支持
  - 自动数据库迁移
  - 跨数据库兼容性

- **关键特性**：
  - Schema-first 设计
  - 关系型数据建模
  - 连接池管理
  - 查询优化

#### NextAuth.js v5
- **选择理由**：
  - Next.js 原生集成
  - 支持多种认证方式
  - 会话管理简单
  - 安全可靠

### 数据库

#### PostgreSQL
- **选择理由**：
  - 成熟的 ACID 支持
  - 复杂查询能力强
  - 优秀的性能表现
  - 活跃的社区

- **托管选择**：Supabase
  - 免费额度充足
  - 内置备份和监控
  - 实时订阅（未来扩展）
  - Edge Functions

## 数据库设计

### ER 图

```
User (用户)
  │
  ├── Account (账户)
  ├── Session (会话)
  ├── Project (项目)
  │   ├── Budget (预算)
  │   │   └── BudgetCategory (预算分类)
  │   │       └── BudgetItem (预算项)
  │   │           ├── Expense (支出)
  │   │           └── Invoice (发票)
  │   └── Supplier (供应商)
  └── Notification (通知)
```

### 关键设计决策

#### 1. 预算分类体系
- **需求**：支持灵活的分类结构
- **方案**：Budget → BudgetCategory → BudgetItem 三层结构
- **优势**：
  - 支持多预算方案对比
  - 分类可自定义扩展
  - 预算项可独立管理

#### 2. 支出与预算项的关联
- **需求**：支出可以关联到具体的预算项
- **方案**：Expense.itemId (nullable)
- **优势**：
  - 支持未分类支出
  - 可追踪预算执行情况
  - 灵活的数据录入

#### 3. 供应商管理
- **需求**：管理多个供应商信息
- **方案**：Supplier 属于 Project
- **优势**：
  - 项目级别隔离
  - 可关联多个预算项
  - 便于供应商评估

#### 4. 状态管理
- **需求**：跟踪项目和预算项进度
- **方案**：使用 Enum 类型
- **优势**：
  - 类型安全
  - 易于国际化
  - 数据一致性

## 安全架构

### 认证流程

```
1. 用户注册
   ↓
2. 密码 bcrypt 加密
   ↓
3. 存储到数据库
   ↓
4. 用户登录
   ↓
5. 验证密码
   ↓
6. 生成 JWT Token
   ↓
7. 返回 Session
```

### 数据保护

| 层级 | 措施 |
|------|------|
| 网络层 | HTTPS 强制 |
| 应用层 | CSRF Token |
| API 层 | Rate Limiting |
| 数据层 | 参数化查询 |
| 加密层 | 密码 bcrypt 哈希 |

### 权限控制

```typescript
// 每个API都检查用户权限
if (!session?.user?.id) {
  return NextResponse.json({ error: "未授权" }, { status: 401 })
}

// 数据访问隔离
where: { userId: session.user.id }
```

## 性能优化

### 前端优化
1. **代码分割**
   - 动态导入大型组件
   - 路由级别的代码分割

2. **图片优化**
   - 使用 Next.js Image 组件
   - 自动 WebP 转换
   - 懒加载和预加载

3. **状态管理**
   - Server Components 减少客户端状态
   - Zustand 轻量级状态管理
   - 避免不必要的重渲染

### 后端优化
1. **数据库查询**
   - 使用 `include` 减少查询次数
   - 适当的索引策略
   - 连接池管理

2. **API 响应**
   - 只返回必要的数据
   - 使用分页
   - 响应压缩

3. **缓存策略**
   - Vercel Edge Cache
   - 数据库查询缓存
   - 静态资源 CDN

## 可扩展性设计

### 水平扩展
- Vercel Serverless 自动扩展
- 数据库读写分离（未来）
- API 网关（未来）

### 垂直扩展
- 数据库索引优化
- 查询性能调优
- 缓存层增加

### 功能扩展点

1. **实时协作**
   - Supabase Realtime
   - WebSocket 连接
   - 多用户同时编辑

2. **移动应用**
   - API 复用
   - React Native 实现
   - 离线同步

3. **AI 辅助**
   - 预算智能推荐
   - 异常支出检测
   - 自动分类

## 监控和日志

### 应用监控
- Vercel Analytics
- 错误追踪（未来：Sentry）
- 性能监控

### 日志策略
```typescript
// API 错误日志
console.error("获取项目错误:", error)

// 用户行为日志（未来）
await prisma.auditLog.create({
  userId: session.user.id,
  action: "CREATE_PROJECT",
  details: projectData
})
```

## 部署架构

### CI/CD 流程

```
Git Push
   ↓
Vercel 检测
   ↓
自动构建
   ↓
运行测试（未来）
   ↓
部署到 Preview
   ↓
合并到 Main
   ↓
部署到 Production
```

### 环境管理

| 环境 | 用途 | 数据库 |
|------|------|--------|
| Local | 开发 | 本地 SQLite |
| Preview | 预发布 | Supabase Preview |
| Production | 生产 | Supabase Production |

## 未来规划

### 短期（1-3 个月）
- [ ] Excel/PDF 导出功能
- [ ] 预算版本控制
- [ ] 通知系统
- [ ] 移动端优化

### 中期（3-6 个月）
- [ ] 多语言支持
- [ ] 数据备份/恢复
- [ ] 高级报表
- [ ] 第三方集成

### 长期（6-12 个月）
- [ ] AI 智能推荐
- [ ] 实时协作
- [ ] 移动 APP
- [ ] 开放 API

---

**版本**: 1.0.0  
**最后更新**: 2024-01-12