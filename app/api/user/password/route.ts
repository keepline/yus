import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import bcrypt from "bcryptjs"
import { z } from "zod"

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "请输入当前密码"),
  newPassword: z.string().min(6, "新密码至少6位")
})

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const body = await req.json()
    const data = passwordSchema.parse(body)

    // 获取用户当前密码
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { password: true }
    })

    if (!user || !user.password) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 })
    }

    // 验证当前密码
    const isValid = await bcrypt.compare(data.currentPassword, user.password)
    if (!isValid) {
      return NextResponse.json({ error: "当前密码不正确" }, { status: 400 })
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(data.newPassword, 10)

    // 更新密码
    await prisma.user.update({
      where: { id: session.user.id },
      data: { password: hashedPassword }
    })

    return NextResponse.json({ message: "密码修改成功" })
  } catch (error: any) {
    console.error("修改密码错误:", error)
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: "修改密码失败" }, { status: 500 })
  }
}
