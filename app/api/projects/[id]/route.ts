import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { projectSchema } from "@/lib/validations"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const project = await prisma.project.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      },
      include: {
        budgets: {
          include: {
            budgetCategories: {
              include: {
                budgetItems: {
                  include: {
                    supplier: true,
                    expenses: true
                  }
                }
              }
            }
          }
        },
        expenses: {
          include: {
            item: true
          }
        },
        suppliers: true,
        _count: {
          select: {
            expenses: true,
            budgets: true,
            suppliers: true
          }
        }
      }
    })

    if (!project) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 })
    }

    return NextResponse.json({ project })
  } catch (error) {
    console.error("获取项目详情错误:", error)
    return NextResponse.json({ error: "获取项目详情失败" }, { status: 500 })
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
    const data = projectSchema.partial().parse(body)

    const project = await prisma.project.updateMany({
      where: {
        id: params.id,
        userId: session.user.id
      },
      data
    })

    if (project.count === 0) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 })
    }

    const updatedProject = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        budgets: {
          include: {
            budgetCategories: {
              include: {
                budgetItems: true
              }
            }
          }
        }
      }
    })

    return NextResponse.json({ project: updatedProject })
  } catch (error) {
    console.error("更新项目错误:", error)
    return NextResponse.json({ error: "更新项目失败" }, { status: 500 })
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

    const project = await prisma.project.deleteMany({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (project.count === 0) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 })
    }

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("删除项目错误:", error)
    return NextResponse.json({ error: "删除项目失败" }, { status: 500 })
  }
}