import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { budgetItemSchema } from "@/lib/validations"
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
    const data = budgetItemSchema.parse(body)

    // 验证分类是否属于当前用户
    const category = await prisma.budgetCategory.findFirst({
      where: {
        id: params.id,
        budget: {
          project: {
            userId: session.user.id
          }
        }
      }
    })

    if (!category) {
      return NextResponse.json({ error: "预算分类不存在" }, { status: 404 })
    }

    const item = await prisma.budgetItem.create({
      data: {
        name: data.name,
        categoryId: params.id,
        supplierId: data.supplierId,
        estimatedCost: data.estimatedCost,
        actualCost: data.actualCost,
        quantity: data.quantity,
        unit: data.unit,
        status: data.status,
        notes: data.notes
      }
    })

    return NextResponse.json({ item }, { status: 201 })
  } catch (error) {
    console.error("创建预算项错误:", error)
    return NextResponse.json({ error: "创建预算项失败" }, { status: 500 })
  }
}
