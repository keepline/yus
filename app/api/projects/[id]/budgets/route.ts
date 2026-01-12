import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { budgetSchema } from "@/lib/validations"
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

    const budgets = await prisma.budget.findMany({
      where: {
        projectId: params.id,
        project: {
          userId: session.user.id
        }
      },
      include: {
        budgetCategories: {
          include: {
            budgetItems: true
          }
        }
      }
    })

    return NextResponse.json({ budgets })
  } catch (error) {
    console.error("获取预算错误:", error)
    return NextResponse.json({ error: "获取预算失败" }, { status: 500 })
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
    const data = budgetSchema.parse(body)

    const project = await prisma.project.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!project) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 })
    }

    const budget = await prisma.budget.create({
      data: {
        ...data,
        projectId: params.id
      },
      include: {
        budgetCategories: {
          include: {
            budgetItems: true
          }
        }
      }
    })

    return NextResponse.json({ budget }, { status: 201 })
  } catch (error) {
    console.error("创建预算错误:", error)
    return NextResponse.json({ error: "创建预算失败" }, { status: 500 })
  }
}