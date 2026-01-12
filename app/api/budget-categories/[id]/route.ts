import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { budgetCategorySchema } from "@/lib/validations"
import { auth } from "@/lib/auth"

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
    const data = budgetCategorySchema.partial().parse(body)

    const category = await prisma.budgetCategory.updateMany({
      where: {
        id: params.id,
        budget: {
          project: {
            userId: session.user.id
          }
        }
      },
      data
    })

    if (category.count === 0) {
      return NextResponse.json({ error: "预算分类不存在" }, { status: 404 })
    }

    const updatedCategory = await prisma.budgetCategory.findUnique({
      where: { id: params.id },
      include: {
        budgetItems: true
      }
    })

    return NextResponse.json({ category: updatedCategory })
  } catch (error) {
    console.error("更新预算分类错误:", error)
    return NextResponse.json({ error: "更新预算分类失败" }, { status: 500 })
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

    const category = await prisma.budgetCategory.deleteMany({
      where: {
        id: params.id,
        budget: {
          project: {
            userId: session.user.id
          }
        }
      }
    })

    if (category.count === 0) {
      return NextResponse.json({ error: "预算分类不存在" }, { status: 404 })
    }

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("删除预算分类错误:", error)
    return NextResponse.json({ error: "删除预算分类失败" }, { status: 500 })
  }
}
