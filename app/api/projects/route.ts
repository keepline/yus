import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { projectSchema } from "@/lib/validations"
import { auth } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const projects = await prisma.project.findMany({
      where: { userId: session.user.id },
      include: {
        budgets: {
          include: {
            budgetCategories: {
              include: {
                budgetItems: true
              }
            }
          }
        },
        _count: {
          select: {
            expenses: true,
            budgets: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json({ projects })
  } catch (error) {
    console.error("获取项目错误:", error)
    return NextResponse.json({ error: "获取项目失败" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const body = await req.json()
    const data = projectSchema.parse(body)

    const project = await prisma.project.create({
      data: {
        ...data,
        userId: session.user.id,
      },
      include: {
        budgets: true,
        _count: {
          select: {
            expenses: true,
            budgets: true
          }
        }
      }
    })

    return NextResponse.json({ project }, { status: 201 })
  } catch (error) {
    console.error("创建项目错误:", error)
    return NextResponse.json({ error: "创建项目失败" }, { status: 500 })
  }
}