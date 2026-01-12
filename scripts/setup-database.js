#!/usr/bin/env node

/**
 * 数据库配置向导脚本
 * 帮助用户快速配置 Supabase 数据库连接
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('\n🎨 装修预算管理系统 - 数据库配置向导\n');
console.log('=' .repeat(60));

// 检查 .env 文件
const envPath = path.join(process.cwd(), '.env');
const envExamplePath = path.join(process.cwd(), '.env.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    console.log('📋 正在创建 .env 文件...');
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env 文件已创建\n');
  } else {
    console.error('❌ 错误: 找不到 .env.example 文件');
    process.exit(1);
  }
}

// 读取当前 .env 内容
let envContent = fs.readFileSync(envPath, 'utf-8');

// 检查是否已配置
const isConfigured = 
  envContent.includes('supabase.co') && 
  !envContent.includes('YOUR_PASSWORD') &&
  !envContent.includes('YOUR-PROJECT-REF');

if (isConfigured) {
  console.log('✅ 数据库连接已配置');
  console.log('\n当前配置:');
  
  const dbUrl = envContent.match(/DATABASE_URL="([^"]+)"/)?.[1] || '';
  if (dbUrl) {
    const urlObj = new URL(dbUrl.replace('postgresql://', 'http://'));
    console.log(`   主机: ${urlObj.host}`);
    console.log(`   数据库: postgres`);
  }
  
  console.log('\n如需重新配置，请手动编辑 .env 文件');
} else {
  console.log('⚠️  数据库连接尚未配置\n');
  console.log('请按照以下步骤配置 Supabase 数据库：\n');
  
  console.log('📖 步骤 1: 创建 Supabase 项目');
  console.log('   1. 访问 https://supabase.com');
  console.log('   2. 注册/登录账户');
  console.log('   3. 创建新项目（New Project）');
  console.log('   4. 设置项目名称和数据库密码');
  console.log('   5. 选择区域（推荐: Tokyo 或 Singapore）\n');
  
  console.log('📖 步骤 2: 获取数据库连接字符串');
  console.log('   1. 进入项目 Dashboard');
  console.log('   2. 点击 Settings → Database');
  console.log('   3. 找到 Connection string → URI');
  console.log('   4. 复制连接字符串\n');
  
  console.log('📖 步骤 3: 配置环境变量');
  console.log(`   编辑文件: ${envPath}`);
  console.log('   将 DATABASE_URL 替换为您的连接字符串\n');
}

// 检查并生成 NEXTAUTH_SECRET
if (envContent.includes('generate-your-secret-key') || envContent.includes('your-secret-key-here')) {
  console.log('\n🔑 生成 NextAuth 密钥...');
  const secret = crypto.randomBytes(32).toString('base64');
  
  envContent = envContent.replace(
    /NEXTAUTH_SECRET="[^"]+"/,
    `NEXTAUTH_SECRET="${secret}"`
  );
  
  fs.writeFileSync(envPath, envContent, 'utf-8');
  console.log('✅ NEXTAUTH_SECRET 已生成并保存');
}

console.log('\n' + '='.repeat(60));
console.log('\n📚 完整配置指南: SUPABASE_SETUP.md');
console.log('\n🚀 配置完成后，运行以下命令初始化数据库:\n');
console.log('   npm install');
console.log('   npx prisma migrate dev --name init');
console.log('   npx prisma db seed');
console.log('   npm run dev\n');

console.log('💡 提示: 配置过程中如遇问题，请参考 SUPABASE_SETUP.md\n');
