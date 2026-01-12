import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';
import 'dotenv/config';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🔐 更新管理员密码...\n');

  const email = 'redfusion@vip.qq.com';
  const newPassword = 'S123456y';

  // 检查用户是否存在
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    console.error('❌ 错误: 未找到该用户');
    process.exit(1);
  }

  // 加密新密码
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // 更新密码
  await prisma.user.update({
    where: { email },
    data: {
      password: hashedPassword
    }
  });

  console.log('✅ 密码更新成功！');
  console.log(`   用户: ${user.name}`);
  console.log(`   邮箱: ${user.email}`);
  console.log(`   角色: ${user.role}`);
  console.log('\n🔐 新登录信息:');
  console.log(`   邮箱: ${email}`);
  console.log(`   密码: ${newPassword}`);
  console.log('\n✨ 请使用新密码重新登录！');
  
  await prisma.$disconnect();
  await pool.end();
}

main()
  .catch((e) => {
    console.error('❌ 错误:', e);
    process.exit(1);
  });
