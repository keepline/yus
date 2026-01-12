import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { z } from "zod"

const profileSchema = z.object({
  name: z.string().min(1, "姓名不能为空").optional(),
  email: z.string().email("邮箱格式不正确").optional()
})

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    })

    if (!user) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error("获取用户信息错误:", error)
    return NextResponse.json({ error: "获取用户信息失败" }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const body = await req.json()
    const data = profileSchema.parse(body)

    // 如果更新邮箱，检查是否已被使用
    if (data.email && data.email !== session.user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email }
      })

      if (existingUser) {
        return NextResponse.json({ error: "该邮箱已被使用" }, { status: 400 })
      }
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    })

    return NextResponse.json({ user })
  } catch (error) {
    console.error("更新用户信息错误:", error)
    return NextResponse.json({ error: "更新用户信息失败" }, { status: 500 })
  }
}
