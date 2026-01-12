# 🗄️ Supabase 配置步骤（图文详解）

## 第一步：注册/登录 Supabase

1. 访问 [https://supabase.com](https://supabase.com)
2. 点击右上角 **"Start your project"** 或 **"Sign In"**
3. 选择登录方式：
   - 推荐使用 **GitHub** 账户登录（最快）
   - 或使用邮箱注册

---

## 第二步：创建新项目

1. 登录后，进入 Dashboard
2. 点击 **"New Project"** 按钮
3. 填写项目信息：

### 📝 项目配置表单

| 字段 | 填写内容 | 说明 |
|------|---------|------|
| **Organization** | 选择或创建组织 | 首次使用会自动创建 |
| **Name** | `yus-renovation` | 项目名称（可自定义） |
| **Database Password** | 设置强密码 | ⚠️ 务必保存！后面要用 |
| **Region** | 选择区域 | 见下方推荐 |
| **Pricing Plan** | Free | 免费版足够使用 |

### 🌏 区域选择推荐

根据您的位置选择最近的区域：

- 🇨🇳 **中国用户推荐**:
  - `Northeast Asia (Tokyo)` - 东京（延迟最低）
  - `Southeast Asia (Singapore)` - 新加坡
  
- 🇺🇸 **美国用户**: 
  - `West US (N. California)`
  - `East US (N. Virginia)`
  
- 🇪🇺 **欧洲用户**:
  - `West EU (Ireland)`

### ⚠️ 重要提示

**数据库密码必须保存！** 建议：
```
项目名称: yus-renovation
数据库密码: [您的密码]
创建日期: 2024-01-12
```

4. 点击 **"Create new project"**
5. 等待 2-3 分钟，项目创建中...

---

## 第三步：获取数据库连接字符串

项目创建完成后：

### 方法 1：从 Database 设置获取（推荐）

1. 点击左侧菜单 **"Settings"** (齿轮图标 ⚙️)
2. 选择 **"Database"** 选项卡
3. 向下滚动到 **"Connection string"** 部分
4. 选择 **"URI"** 标签页（不是 Session mode）
5. 选择 **"Connection Pooling"** 模式
6. 点击复制按钮 📋

**连接字符串格式示例：**
```
postgresql://postgres.xxxxxxxxxxxxx:[YOUR-PASSWORD]@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres
```

### 方法 2：从 Project Settings 获取

1. 进入 **"Settings"** → **"Database"**
2. 找到 **"Connection Info"** 部分
3. 查看以下信息：
   ```
   Host: db.xxxxxxxxxxxxx.supabase.co
   Database name: postgres
   Port: 5432
   User: postgres
   Password: [您设置的密码]
   ```

4. 手动组合连接字符串：
   ```
   postgresql://postgres:[密码]@[Host]:5432/postgres?schema=public
   ```

### ⚠️ 关键注意事项

1. **替换密码**：将 `[YOUR-PASSWORD]` 替换为您在第二步设置的密码
2. **添加 schema 参数**：确保 URL 末尾有 `?schema=public`
3. **特殊字符编码**：如果密码包含特殊字符，需要 URL 编码

**特殊字符编码表：**
| 字符 | 编码 | 示例 |
|------|------|------|
| @ | %40 | Pass@123 → Pass%40123 |
| # | %23 | Pass#123 → Pass%23123 |
| $ | %24 | Pass$123 → Pass%24123 |
| % | %25 | Pass%123 → Pass%25123 |
| & | %26 | Pass&123 → Pass%26123 |
| + | %2B | Pass+123 → Pass%2B123 |
| 空格 | %20 | Pass 123 → Pass%20123 |

---

## 第四步：配置本地环境变量

### 完整的连接字符串示例：

```env
# 正确格式（注意末尾的 ?schema=public）
DATABASE_URL="postgresql://postgres.abcdefghijk:MyPassword123@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres?schema=public"

# 如果密码是 Pass@123#，应该写成：
DATABASE_URL="postgresql://postgres.abcdefghijk:Pass%40123%23@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres?schema=public"
```

---

## 第五步：验证配置

### 在 Supabase 控制台验证

1. 进入 **"Table Editor"**（左侧菜单）
2. 确认可以看到 Database 界面（即使还没有表也正常）
3. 点击 **"SQL Editor"**
4. 运行测试查询：
   ```sql
   SELECT version();
   ```
5. 如果显示 PostgreSQL 版本信息，说明数据库正常运行

---

## 📝 配置信息记录表

请填写并保存以下信息：

```
=================================
Supabase 项目配置信息
=================================

项目名称: _______________________
项目 URL: https://_____________.supabase.co
数据库密码: _______________________
区域: _______________________
创建日期: 2024-01-12

数据库连接信息:
─────────────────────────────────
Host: db._____________.supabase.co
Port: 5432
Database: postgres
User: postgres
Password: _______________________

完整连接字符串:
─────────────────────────────────
postgresql://postgres.____________:
[密码]@aws-0-ap-northeast-1.pooler.
supabase.com:5432/postgres?schema=public

=================================
```

---

## ✅ 配置完成检查清单

- [ ] 已创建 Supabase 账户
- [ ] 已创建新项目
- [ ] 已保存数据库密码
- [ ] 已获取连接字符串
- [ ] 已确认连接字符串格式正确
- [ ] 已处理密码中的特殊字符（如有）
- [ ] 已确认末尾有 `?schema=public`
- [ ] 准备好配置 .env 文件

---

## 🎯 下一步

获取到连接字符串后，告诉 AI 助手：

**"我已获取到连接字符串，请帮我配置"**

然后提供您的连接字符串（可以隐藏部分密码，如：`MyPass***123`），AI 会帮您：
1. 更新 .env 文件
2. 测试数据库连接
3. 运行 Prisma 迁移
4. 初始化演示数据
5. 启动开发服务器

---

## ❓ 常见问题

### Q1: 忘记数据库密码怎么办？

**解决方法：**
1. 进入项目 Settings → Database
2. 点击 **"Reset Database Password"**
3. 设置新密码
4. 更新本地 .env 文件

### Q2: 项目创建失败

**可能原因：**
- 网络问题：检查网络连接
- 名称重复：更换项目名称
- 区域不可用：选择其他区域

### Q3: 找不到连接字符串

**检查步骤：**
1. 确认项目已完全创建（显示绿色状态）
2. 刷新页面
3. 按照"第三步"重新查找

### Q4: 连接字符串复制不完整

**解决方法：**
- 使用文本编辑器查看是否完整
- 确保没有多余的空格或换行
- 对照格式示例检查

---

**准备好了就开始配置吧！** 🚀
