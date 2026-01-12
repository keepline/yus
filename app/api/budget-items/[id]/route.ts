import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { budgetItemSchema } from "@/lib/validations"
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
    const data = budgetItemSchema.partial().parse(body)

    const item = await prisma.budgetItem.updateMany({
      where: {
        id: params.id,
        category: {
          budget: {
            project: {
              userId: session.user.id
            }
          }
        }
      },
      data
    })

    if (item.count === 0) {
      return NextResponse.json({ error: "预算项不存在" }, { status: 404 })
    }

    const updatedItem = await prisma.budgetItem.findUnique({
      where: { id: params.id }
    })

    return NextResponse.json({ item: updatedItem })
  } catch (error) {
    console.error("更新预算项错误:", error)
    return NextResponse.json({ error: "更新预算项失败" }, { status: 500 })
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

    const item = await prisma.budgetItem.deleteMany({
      where: {
        id: params.id,
        category: {
          budget: {
            project: {
              userId: session.user.id
            }
          }
        }
      }
    })

    if (item.count === 0) {
      return NextResponse.json({ error: "预算项不存在" }, { status: 404 })
    }

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("删除预算项错误:", error)
    return NextResponse.json({ error: "删除预算项失败" }, { status: 500 })
  }
}
