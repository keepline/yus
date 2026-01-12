# API 文档

本文档描述了装修预算管理系统的 API 接口。

## 基础信息

- **Base URL**: `/api`
- **Content-Type**: `application/json`
- **认证**: 通过 NextAuth Session

## 认证接口

### 注册用户

创建新用户账户。

**请求:**
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "张三",
  "email": "zhangsan@example.com",
  "password": "password123"
}
```

**响应:**
```json
{
  "user": {
    "id": "clxxx...",
    "name": "张三",
    "email": "zhangsan@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "注册成功"
}
```

**错误响应:**
```json
{
  "error": "该邮箱已被注册"
}
```

## 项目接口

### 获取项目列表

获取当前用户的所有项目。

**请求:**
```http
GET /api/projects
```

**响应:**
```json
{
  "projects": [
    {
      "id": "clxxx...",
      "name": "幸福家园装修",
      "description": "毛坯房装修",
      "area": 120,
      "address": "北京市朝阳区...",
      "status": "PLANNING",
      "template": "ROUGHCAST",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "_count": {
        "expenses": 5,
        "budgets": 2
      }
    }
  ]
}
```

### 创建项目

创建新的装修项目。

**请求:**
```http
POST /api/projects
Content-Type: application/json

{
  "name": "幸福家园装修",
  "description": "毛坯房装修",
  "area": 120,
  "address": "北京市朝阳区...",
  "status": "PLANNING",
  "template": "ROUGHCAST"
}
```

**响应:**
```json
{
  "project": {
    "id": "clxxx...",
    "name": "幸福家园装修",
    "description": "毛坯房装修",
    "area": 120,
    "address": "北京市朝阳区...",
    "status": "PLANNING",
    "template": "ROUGHCAST",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 获取项目详情

获取指定项目的详细信息。

**请求:**
```http
GET /api/projects/{id}
```

**响应:**
```json
{
  "project": {
    "id": "clxxx...",
    "name": "幸福家园装修",
    "description": "毛坯房装修",
    "area": 120,
    "address": "北京市朝阳区...",
    "status": "PLANNING",
    "template": "ROUGHCAST",
    "budgets": [
      {
        "id": "clxxx...",
        "name": "主预算",
        "totalBudget": 150000,
        "budgetCategories": [
          {
            "id": "clxxx...",
            "name": "基础工程",
            "type": "BASIC",
            "amount": 50000,
            "budgetItems": [
              {
                "id": "clxxx...",
                "name": "拆改工程",
                "estimatedCost": 10000,
                "actualCost": 0,
                "quantity": 1,
                "status": "PENDING"
              }
            ]
          }
        ]
      }
    ],
    "expenses": [...],
    "suppliers": [...],
    "_count": {
      "expenses": 5,
      "budgets": 2,
      "suppliers": 3
    }
  }
}
```

### 更新项目

更新项目信息。

**请求:**
```http
PATCH /api/projects/{id}
Content-Type: application/json

{
  "name": "更新后的项目名称",
  "status": "CONSTRUCTING"
}
```

**响应:**
```json
{
  "project": {
    "id": "clxxx...",
    "name": "更新后的项目名称",
    "status": "CONSTRUCTING",
    ...
  }
}
```

### 删除项目

删除指定项目。

**请求:**
```http
DELETE /api/projects/{id}
```

**响应:**
```json
{
  "message": "删除成功"
}
```

## 预算接口

### 获取项目预算

获取指定项目的所有预算。

**请求:**
```http
GET /api/projects/{id}/budgets
```

**响应:**
```json
{
  "budgets": [
    {
      "id": "clxxx...",
      "name": "主预算",
      "totalBudget": 150000,
      "isDefault": true,
      "budgetCategories": [
        {
          "id": "clxxx...",
          "name": "基础工程",
          "type": "BASIC",
          "amount": 50000,
          "budgetItems": [...]
        }
      ]
    }
  ]
}
```

### 创建预算

为项目创建新预算。

**请求:**
```http
POST /api/projects/{id}/budgets
Content-Type: application/json

{
  "name": "主预算",
  "totalBudget": 150000
}
```

**响应:**
```json
{
  "budget": {
    "id": "clxxx...",
    "name": "主预算",
    "totalBudget": 150000,
    "isDefault": false,
    "budgetCategories": []
  }
}
```

## 支出接口

### 获取项目支出

获取指定项目的所有支出记录。

**请求:**
```http
GET /api/projects/{id}/expenses
```

**响应:**
```json
{
  "expenses": [
    {
      "id": "clxxx...",
      "amount": 5000,
      "paymentMethod": "TRANSFER",
      "date": "2024-01-15T00:00:00.000Z",
      "description": "瓷砖首付款",
      "item": {
        "id": "clxxx...",
        "name": "瓷砖"
      }
    }
  ]
}
```

### 创建支出

记录新的支出。

**请求:**
```http
POST /api/projects/{id}/expenses
Content-Type: application/json

{
  "amount": 5000,
  "paymentMethod": "TRANSFER",
  "date": "2024-01-15T00:00:00.000Z",
  "description": "瓷砖首付款",
  "itemId": "clxxx..."
}
```

**响应:**
```json
{
  "expense": {
    "id": "clxxx...",
    "amount": 5000,
    "paymentMethod": "TRANSFER",
    "date": "2024-01-15T00:00:00.000Z",
    "description": "瓷砖首付款",
    "item": {
      "id": "clxxx...",
      "name": "瓷砖"
    }
  }
}
```

## 统计接口

### 获取项目统计

获取项目的详细统计数据。

**请求:**
```http
GET /api/projects/{id}/stats
```

**响应:**
```json
{
  "overview": {
    "totalBudget": 150000,
    "totalExpense": 45000,
    "remaining": 105000,
    "progress": 30.0,
    "area": 120,
    "costPerSqm": 375.0
  },
  "categoryStats": [
    {
      "category": "基础工程",
      "type": "BASIC",
      "estimated": 50000,
      "actual": 25000,
      "remaining": 25000
    }
  ],
  "paymentMethodStats": [
    {
      "paymentMethod": "TRANSFER",
      "_sum": {
        "amount": 40000
      }
    }
  ],
  "monthlyExpenses": [
    {
      "month": "2024-01-01T00:00:00.000Z",
      "total": 45000
    }
  ],
  "items": {
    "total": 20,
    "pending": 8,
    "completed": 10,
    "inProgress": 2
  }
}
```

## 数据模型

### ProjectStatus
```typescript
enum ProjectStatus {
  PLANNING = "PLANNING",         // 规划中
  DESIGNING = "DESIGNING",       // 设计中
  CONSTRUCTING = "CONSTRUCTING", // 施工中
  INSPECTING = "INSPECTING",     // 验收中
  COMPLETED = "COMPLETED",       // 已完成
  ARCHIVED = "ARCHIVED"          // 已归档
}
```

### ProjectTemplate
```typescript
enum ProjectTemplate {
  ROUGHCAST = "ROUGHCAST",       // 毛坯房
  HARDCOVER = "HARDCOVER",     // 精装房
  PARTIAL = "PARTIAL",         // 局部改造
  RENOVATION = "RENOVATION"    // 二手房翻新
}
```

### CategoryType
```typescript
enum CategoryType {
  BASIC = "BASIC",              // 基础工程
  MAIN_MATERIAL = "MAIN_MATERIAL", // 主材费用
  FURNITURE = "FURNITURE",      // 家具软装
  APPLIANCE = "APPLIANCE",     // 家电设备
  DESIGN = "DESIGN",           // 设计费用
  OTHER = "OTHER"              // 其他费用
}
```

### ItemStatus
```typescript
enum ItemStatus {
  PENDING = "PENDING",         // 待开始
  IN_PROGRESS = "IN_PROGRESS",  // 进行中
  COMPLETED = "COMPLETED",      // 已完成
  CANCELLED = "CANCELLED"      // 已取消
}
```

### PaymentMethod
```typescript
enum PaymentMethod {
  CASH = "CASH",             // 现金
  CREDIT_CARD = "CREDIT_CARD", // 信用卡
  TRANSFER = "TRANSFER",       // 银行转账
  WECHAT = "WECHAT",         // 微信支付
  ALIPAY = "ALIPAY",        // 支付宝
  INSTALLMENT = "INSTALLMENT",  // 分期
  OTHER = "OTHER"            // 其他
}
```

## 错误码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

## 错误响应格式

```json
{
  "error": "错误描述信息"
}
```

## 速率限制

API 请求限制：
- 每分钟最多 100 次请求
- 超过限制将返回 429 状态码

## 注意事项

1. 所有 API 都需要认证（除了注册接口）
2. 用户只能访问自己的数据
3. 所有金额以人民币元为单位
4. 日期格式为 ISO 8601
5. ID 使用 cuid 格式

---

**如有问题，请查看源代码或提交 GitHub Issue。**