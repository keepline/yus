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

    const budget = await prisma.budget.findFirst({
      where: {
        id: params.id,
        project: {
          userId: session.user.id
        }
      },
      include: {
        budgetCategories: {
          include: {
            budgetItems: {
              include: {
                supplier: true
              }
            }
          }
        }
      }
    })

    if (!budget) {
      return NextResponse.json({ error: "预算不存在" }, { status: 404 })
    }

    return NextResponse.json({ budget })
  } catch (error) {
    console.error("获取预算详情错误:", error)
    return NextResponse.json({ error: "获取预算详情失败" }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const body = await req.json()
    const data = budgetSchema.partial().parse(body)

    const budget = await prisma.budget.updateMany({
      where: {
        id: params.id,
        project: {
          userId: session.user.id
        }
      },
      data
    })

    if (budget.count === 0) {
      return NextResponse.json({ error: "预算不存在" }, { status: 404 })
    }

    const updatedBudget = await prisma.budget.findUnique({
      where: { id: params.id },
      include: {
        budgetCategories: {
          include: {
            budgetItems: true
          }
        }
      }
    })

    return NextResponse.json({ budget: updatedBudget })
  } catch (error) {
    console.error("更新预算错误:", error)
    return NextResponse.json({ error: "更新预算失败" }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const budget = await prisma.budget.deleteMany({
      where: {
        id: params.id,
        project: {
          userId: session.user.id
        }
      }
    })

    if (budget.count === 0) {
      return NextResponse.json({ error: "预算不存在" }, { status: 404 })
    }

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("删除预算错误:", error)
    return NextResponse.json({ error: "删除预算失败" }, { status: 500 })
  }
}
