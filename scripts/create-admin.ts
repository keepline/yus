import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';
import 'dotenv/config';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🔧 创建管理员账户...\n');

  const email = 'redfusion@vip.qq.com';
  const password = 'S12346y';
  const name = '系统管理员';

  // 检查用户是否已存在
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  const hashedPassword = await bcrypt.hash(password, 10);

  if (existingUser) {
    // 更新为管理员
    const user = await prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        role: 'ADMIN',
        name
      }
    });

    console.log('✅ 用户已升级为管理员！');
    console.log(`   邮箱: ${user.email}`);
    console.log(`   名称: ${user.name}`);
    console.log(`   角色: ${user.role}`);
  } else {
    // 创建新管理员用户
    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: 'ADMIN'
      }
    });

    console.log('✅ 管理员账户创建成功！');
    console.log(`   邮箱: ${user.email}`);
    console.log(`   名称: ${user.name}`);
    console.log(`   角色: ${user.role}`);
  }

  console.log('\n🔐 登录信息:');
  console.log(`   邮箱: ${email}`);
  console.log(`   密码: ${password}`);
  console.log('\n✨ 您现在可以使用管理员账户登录系统！');
  
  await prisma.$disconnect();
  await pool.end();
}

main()
  .catch((e) => {
    console.error('❌ 错误:', e);
    process.exit(1);
  });
