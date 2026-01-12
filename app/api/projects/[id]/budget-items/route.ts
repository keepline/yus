import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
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

    // 验证项目是否属于当前用户
    const project = await prisma.project.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!project) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 })
    }

    // 获取项目下所有预算的所有预算项
    const items = await prisma.budgetItem.findMany({
      where: {
        category: {
          budget: {
            projectId: params.id
          }
        }
      },
      select: {
        id: true,
        name: true,
        estimatedCost: true,
        category: {
          select: {
            name: true,
            budget: {
              select: {
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    // 格式化返回数据，包含完整的层级信息
    const formattedItems = items.map(item => ({
      id: item.id,
      name: `${item.category.budget.name} - ${item.category.name} - ${item.name}`,
      estimatedCost: item.estimatedCost
    }))

    return NextResponse.json({ items: formattedItems })
  } catch (error) {
    console.error("获取预算项错误:", error)
    return NextResponse.json({ error: "获取预算项失败" }, { status: 500 })
  }
}
