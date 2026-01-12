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

    const expense = await prisma.expense.findFirst({
      where: {
        id: params.id,
        project: {
          userId: session.user.id
        }
      },
      include: {
        item: true
      }
    })

    if (!expense) {
      return NextResponse.json({ error: "支出记录不存在" }, { status: 404 })
    }

    return NextResponse.json({ expense })
  } catch (error) {
    console.error("获取支出详情错误:", error)
    return NextResponse.json({ error: "获取支出详情失败" }, { status: 500 })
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
    const data = expenseSchema.partial().parse(body)

    const expense = await prisma.expense.updateMany({
      where: {
        id: params.id,
        project: {
          userId: session.user.id
        }
      },
      data
    })

    if (expense.count === 0) {
      return NextResponse.json({ error: "支出记录不存在" }, { status: 404 })
    }

    const updatedExpense = await prisma.expense.findUnique({
      where: { id: params.id },
      include: {
        item: true
      }
    })

    return NextResponse.json({ expense: updatedExpense })
  } catch (error) {
    console.error("更新支出错误:", error)
    return NextResponse.json({ error: "更新支出失败" }, { status: 500 })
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

    const expense = await prisma.expense.deleteMany({
      where: {
        id: params.id,
        project: {
          userId: session.user.id
        }
      }
    })

    if (expense.count === 0) {
      return NextResponse.json({ error: "支出记录不存在" }, { status: 404 })
    }

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("删除支出错误:", error)
    return NextResponse.json({ error: "删除支出失败" }, { status: 500 })
  }
}
