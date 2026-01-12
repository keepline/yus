import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { budgetCategorySchema } from "@/lib/validations"
import { auth } from "@/lib/auth"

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
    const data = budgetCategorySchema.parse(body)

    // 验证预算是否属于当前用户
    const budget = await prisma.budget.findFirst({
      where: {
        id: params.id,
        project: {
          userId: session.user.id
        }
      }
    })

    if (!budget) {
      return NextResponse.json({ error: "预算不存在" }, { status: 404 })
    }

    const category = await prisma.budgetCategory.create({
      data: {
        name: data.name,
        type: data.type,
        amount: data.amount,
        budgetId: params.id
      },
      include: {
        budgetItems: true
      }
    })

    return NextResponse.json({ category }, { status: 201 })
  } catch (error) {
    console.error("创建预算分类错误:", error)
    return NextResponse.json({ error: "创建预算分类失败" }, { status: 500 })
  }
}
