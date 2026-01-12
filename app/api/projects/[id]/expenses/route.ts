import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { expenseSchema } from "@/lib/validations"
import { auth } from "@/lib/auth"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const expenses = await prisma.expense.findMany({
      where: {
        projectId: params.id,
        project: {
          userId: session.user.id
        }
      },
      include: {
        item: true
      },
      orderBy: { date: "desc" }
    })

    return NextResponse.json({ expenses })
  } catch (error) {
    console.error("获取支出错误:", error)
    return NextResponse.json({ error: "获取支出失败" }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const body = await req.json()
    const data = expenseSchema.parse(body)

    const project = await prisma.project.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!project) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 })
    }

    const expense = await prisma.expense.create({
      data: {
        ...data,
        projectId: params.id
      },
      include: {
        item: true
      }
    })

    return NextResponse.json({ expense }, { status: 201 })
  } catch (error) {
    console.error("创建支出错误:", error)
    return NextResponse.json({ error: "创建支出失败" }, { status: 500 })
  }
}