import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';
import 'dotenv/config';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 开始初始化数据库...');

  // 创建测试用户
  const hashedPassword = await bcrypt.hash('123456', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name: '演示用户',
      password: hashedPassword,
    },
  });

  console.log('✅ 创建演示用户:', user.email);

  // 创建演示项目
  const project = await prisma.project.upsert({
    where: { id: 'demo-project-001' },
    update: {},
    create: {
      id: 'demo-project-001',
      name: '三室两厅装修',
      description: '新房装修项目，毛坯房全包装修',
      area: 120.5,
      address: '北京市朝阳区某小区3号楼101室',
      status: 'PLANNING',
      template: 'ROUGHCAST',
      userId: user.id,
    },
  });

  console.log('✅ 创建演示项目:', project.name);

  // 创建预算方案
  const budget = await prisma.budget.create({
    data: {
      name: '2024年装修预算方案',
      projectId: project.id,
      totalBudget: 200000,
      isDefault: true,
    },
  });

  console.log('✅ 创建预算方案:', budget.name);

  // 创建预算分类 - 基础工程
  const basicCategory = await prisma.budgetCategory.create({
    data: {
      name: '基础工程',
      budgetId: budget.id,
      type: 'BASIC',
      amount: 50000,
    },
  });

  // 创建预算项 - 水电改造
  await prisma.budgetItem.create({
    data: {
      name: '水电改造',
      categoryId: basicCategory.id,
      estimatedCost: 15000,
      actualCost: 0,
      unit: '项',
      quantity: 1,
      status: 'PENDING',
      notes: '包含强弱电、给排水全部改造',
    },
  });

  // 创建预算项 - 泥瓦工程
  await prisma.budgetItem.create({
    data: {
      name: '泥瓦工程',
      categoryId: basicCategory.id,
      estimatedCost: 20000,
      actualCost: 0,
      unit: '㎡',
      quantity: 120.5,
      status: 'PENDING',
      notes: '包含地面找平、墙面抹灰、瓷砖铺贴',
    },
  });

  // 创建预算分类 - 主材费用
  const materialCategory = await prisma.budgetCategory.create({
    data: {
      name: '主材费用',
      budgetId: budget.id,
      type: 'MAIN_MATERIAL',
      amount: 80000,
    },
  });

  // 创建预算项 - 地板
  await prisma.budgetItem.create({
    data: {
      name: '实木复合地板',
      categoryId: materialCategory.id,
      estimatedCost: 25000,
      actualCost: 0,
      unit: '㎡',
      quantity: 80,
      status: 'PENDING',
      notes: '客厅、卧室使用，品牌：圣象',
    },
  });

  // 创建预算项 - 瓷砖
  await prisma.budgetItem.create({
    data: {
      name: '地砖墙砖',
      categoryId: materialCategory.id,
      estimatedCost: 18000,
      actualCost: 0,
      unit: '㎡',
      quantity: 40,
      status: 'PENDING',
      notes: '厨房、卫生间使用，品牌：马可波罗',
    },
  });

  // 创建预算分类 - 家具软装
  const furnitureCategory = await prisma.budgetCategory.create({
    data: {
      name: '家具软装',
      budgetId: budget.id,
      type: 'FURNITURE',
      amount: 40000,
    },
  });

  // 创建预算项 - 沙发
  await prisma.budgetItem.create({
    data: {
      name: '布艺沙发',
      categoryId: furnitureCategory.id,
      estimatedCost: 8000,
      actualCost: 0,
      unit: '套',
      quantity: 1,
      status: 'PENDING',
      notes: '客厅3+2+1组合沙发',
    },
  });

  // 创建预算分类 - 家电设备
  const applianceCategory = await prisma.budgetCategory.create({
    data: {
      name: '家电设备',
      budgetId: budget.id,
      type: 'APPLIANCE',
      amount: 30000,
    },
  });

  // 创建预算项 - 空调
  await prisma.budgetItem.create({
    data: {
      name: '中央空调',
      categoryId: applianceCategory.id,
      estimatedCost: 18000,
      actualCost: 0,
      unit: '套',
      quantity: 1,
      status: 'PENDING',
      notes: '一拖四风管机',
    },
  });

  // 创建供应商
  const supplier = await prisma.supplier.create({
    data: {
      name: '建材家装城',
      contact: '张经理',
      phone: '13800138000',
      email: 'zhang@jiancai.com',
      address: '北京市朝阳区建材市场A区',
      projectId: project.id,
    },
  });

  console.log('✅ 创建供应商:', supplier.name);

  // 创建一些支出记录
  await prisma.expense.create({
    data: {
      amount: 5000,
      paymentMethod: 'TRANSFER',
      date: new Date('2024-01-15'),
      description: '水电改造预付款',
      projectId: project.id,
    },
  });

  await prisma.expense.create({
    data: {
      amount: 8000,
      paymentMethod: 'WECHAT',
      date: new Date('2024-01-20'),
      description: '主材订金',
      projectId: project.id,
    },
  });

  console.log('✅ 创建支出记录');

  // 创建通知
  await prisma.notification.create({
    data: {
      userId: user.id,
      projectId: project.id,
      type: 'PROJECT_UPDATE',
      title: '欢迎使用装修预算管理系统',
      message: '您的演示项目已创建，可以开始体验各项功能了！',
      read: false,
    },
  });

  console.log('✅ 创建通知');

  console.log('🎉 数据库初始化完成！');
  console.log('\n📝 演示账户信息：');
  console.log('   邮箱: demo@example.com');
  console.log('   密码: 123456');
  console.log('\n👉 访问 http://localhost:3000 开始使用');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ 数据库初始化失败:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
