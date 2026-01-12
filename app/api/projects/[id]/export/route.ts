import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import * as XLSX from "xlsx"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    // 获取项目完整数据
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
          },
          orderBy: { date: "desc" }
        },
        suppliers: true
      }
    })

    if (!project) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 })
    }

    // 创建工作簿
    const workbook = XLSX.utils.book_new()

    // 1. 项目概览表
    const projectOverview = [
      ["装修预算管理系统 - 项目报表"],
      [],
      ["项目名称", project.name],
      ["项目地址", project.address || ""],
      ["房屋面积", `${project.area}㎡`],
      ["项目状态", project.status],
      ["创建时间", new Date(project.createdAt).toLocaleDateString()],
    ]

    const wsOverview = XLSX.utils.aoa_to_sheet(projectOverview)
    XLSX.utils.book_append_sheet(workbook, wsOverview, "项目概览")

    // 2. 预算明细表
    const budgetDetails: any[][] = [
      ["预算明细表"],
      [],
      ["预算方案", "分类", "分类类型", "预算项", "单价", "数量", "单位", "预估金额", "实际成本", "供应商", "状态", "备注"]
    ]

    project.budgets.forEach(budget => {
      budget.budgetCategories.forEach(category => {
        category.budgetItems.forEach(item => {
          budgetDetails.push([
            budget.name,
            category.name,
            category.type,
            item.name,
            item.estimatedCost,
            item.quantity,
            item.unit || "",
            item.estimatedCost * item.quantity,
            item.actualCost,
            item.supplier?.name || "",
            item.status,
            item.notes || ""
          ])
        })
      })
    })

    const wsBudget = XLSX.utils.aoa_to_sheet(budgetDetails)
    XLSX.utils.book_append_sheet(workbook, wsBudget, "预算明细")

    // 3. 支出记录表
    const expenseDetails: any[][] = [
      ["支出记录表"],
      [],
      ["日期", "金额", "支付方式", "说明", "关联预算项", "关联分类"]
    ]

    project.expenses.forEach(expense => {
      expenseDetails.push([
        new Date(expense.date).toLocaleDateString(),
        expense.amount,
        expense.paymentMethod,
        expense.description || "",
        expense.item?.name || "",
        ""
      ])
    })

    const wsExpense = XLSX.utils.aoa_to_sheet(expenseDetails)
    XLSX.utils.book_append_sheet(workbook, wsExpense, "支出记录")

    // 4. 供应商列表
    const supplierList: any[][] = [
      ["供应商列表"],
      [],
      ["供应商名称", "联系人", "电话", "邮箱", "地址"]
    ]

    project.suppliers.forEach(supplier => {
      supplierList.push([
        supplier.name,
        supplier.contact || "",
        supplier.phone || "",
        supplier.email || "",
        supplier.address || ""
      ])
    })

    const wsSupplier = XLSX.utils.aoa_to_sheet(supplierList)
    XLSX.utils.book_append_sheet(workbook, wsSupplier, "供应商")

    // 5. 统计汇总表
    const totalBudget = project.budgets.reduce((sum, b) => sum + b.totalBudget, 0)
    const totalExpense = project.expenses.reduce((sum, e) => sum + e.amount, 0)
    const remaining = totalBudget - totalExpense
    const progress = totalBudget > 0 ? (totalExpense / totalBudget) * 100 : 0

    const summary: any[][] = [
      ["统计汇总"],
      [],
      ["指标", "金额/数值"],
      ["总预算", totalBudget],
      ["已支出", totalExpense],
      ["剩余预算", remaining],
      ["预算进度", `${progress.toFixed(2)}%`],
      ["每平米成本", project.area > 0 ? (totalExpense / project.area).toFixed(2) : 0],
      [],
      ["预算方案数", project.budgets.length],
      ["预算项总数", project.budgets.reduce((sum, b) => sum + b.budgetCategories.reduce((s, c) => s + c.budgetItems.length, 0), 0)],
      ["支出笔数", project.expenses.length],
      ["供应商数", project.suppliers.length]
    ]

    const wsSummary = XLSX.utils.aoa_to_sheet(summary)
    XLSX.utils.book_append_sheet(workbook, wsSummary, "统计汇总")

    // 生成 Excel 文件
    const excelBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" })

    // 返回文件
    return new NextResponse(excelBuffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(project.name)}_预算报表_${new Date().toISOString().split('T')[0]}.xlsx"`
      }
    })
  } catch (error) {
    console.error("导出Excel错误:", error)
    return NextResponse.json({ error: "导出失败" }, { status: 500 })
  }
}
