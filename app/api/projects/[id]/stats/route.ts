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

    const project = await prisma.project.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!project) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 })
    }

    const totalBudget = await prisma.budget.aggregate({
      where: { projectId: params.id },
      _sum: { totalBudget: true }
    })

    const totalExpense = await prisma.expense.aggregate({
      where: { projectId: params.id },
      _sum: { amount: true }
    })

    const expensesByCategory = await prisma.budgetCategory.findMany({
      where: {
        budget: { projectId: params.id }
      },
      include: {
        budgetItems: {
          include: {
            expenses: true
          }
        }
      }
    })

    const categoryStats = expensesByCategory.map(cat => {
      const estimated = cat.budgetItems.reduce((sum, item) => sum + item.estimatedCost * item.quantity, 0)
      const actual = cat.budgetItems.reduce((sum, item) => 
        sum + item.expenses.reduce((s, exp) => s + exp.amount, 0), 0
      )
      return {
        category: cat.name,
        type: cat.type,
        estimated,
        actual,
        remaining: estimated - actual
      }
    })

    const expensesByPaymentMethod = await prisma.expense.groupBy({
      by: ['paymentMethod'],
      where: { projectId: params.id },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } }
    })

    const monthlyExpenses = await prisma.$queryRaw`
      SELECT
        DATE_TRUNC('month', "date") as month,
        SUM(amount) as total
      FROM "Expense"
      WHERE "projectId" = ${params.id}
      GROUP BY DATE_TRUNC('month', "date")
      ORDER BY month DESC
    `

    const budgetItemsCount = await prisma.budgetItem.count({
      where: {
        category: {
          budget: { projectId: params.id }
        }
      }
    })

    const pendingItems = await prisma.budgetItem.count({
      where: {
        category: {
          budget: { projectId: params.id }
        },
        status: 'PENDING'
      }
    })

    const completedItems = await prisma.budgetItem.count({
      where: {
        category: {
          budget: { projectId: params.id }
        },
        status: 'COMPLETED'
      }
    })

    return NextResponse.json({
      overview: {
        totalBudget: totalBudget._sum.totalBudget || 0,
        totalExpense: totalExpense._sum.amount || 0,
        remaining: (totalBudget._sum.totalBudget || 0) - (totalExpense._sum.amount || 0),
        progress: totalBudget._sum.totalBudget 
          ? ((totalExpense._sum.amount || 0) / totalBudget._sum.totalBudget) * 100 
          : 0,
        area: project.area,
        costPerSqm: project.area 
          ? (totalExpense._sum.amount || 0) / project.area 
          : 0
      },
      categoryStats,
      paymentMethodStats: expensesByPaymentMethod,
      monthlyExpenses,
      items: {
        total: budgetItemsCount,
        pending: pendingItems,
        completed: completedItems,
        inProgress: budgetItemsCount - pendingItems - completedItems
      }
    })
  } catch (error) {
    console.error("获取统计数据错误:", error)
    return NextResponse.json({ error: "获取统计数据失败" }, { status: 500 })
  }
}