"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Plus, TrendingUp, Wallet, FileText, PieChart, Loader2, Edit, Trash2, Download } from "lucide-react"
import Link from "next/link"
import { AddExpenseDialog } from "@/components/add-expense-dialog"
import { SupplierManagement } from "@/components/supplier-management"
import { BudgetItemEditDialog } from "@/components/budget-item-edit-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const statusLabels: Record<string, string> = {
  PLANNING: "规划中",
  DESIGNING: "设计中",
  CONSTRUCTING: "施工中",
  INSPECTING: "验收中",
  COMPLETED: "已完成",
  ARCHIVED: "已归档"
}

const categoryTypeLabels: Record<string, string> = {
  BASIC: "基础工程",
  MAIN_MATERIAL: "主材费用",
  FURNITURE: "家具软装",
  APPLIANCE: "家电设备",
  DESIGN: "设计费用",
  OTHER: "其他费用"
}

export default function ProjectDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [project, setProject] = useState<any>(null)
  const [showAddExpense, setShowAddExpense] = useState(false)
  const [showEditItem, setShowEditItem] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  const [editingCategoryId, setEditingCategoryId] = useState("")
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [deletingItem, setDeletingItem] = useState<any>(null)
  const [deleting, setDeleting] = useState(false)
  const [editingExpense, setEditingExpense] = useState<any>(null)
  const [showDeleteExpenseDialog, setShowDeleteExpenseDialog] = useState(false)
  const [deletingExpense, setDeletingExpense] = useState<any>(null)

  const fetchProject = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/projects/${resolvedParams.id}`)
      const data = await response.json()
      if (response.ok) {
        setProject(data.project)
      } else {
        console.error("获取项目失败:", data.error)
      }
    } catch (error) {
      console.error("获取项目失败:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProject()
  }, [resolvedParams.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">项目未找到</h2>
          <p className="text-muted-foreground mb-4">该项目不存在或您没有访问权限</p>
          <Link href="/dashboard/projects">
            <Button>返回项目列表</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold mb-4">项目不存在</h2>
        <Link href="/dashboard/projects">
          <Button>返回项目列表</Button>
        </Link>
      </div>
    )
  }

  const totalBudget = project.budgets.reduce((sum, b) => sum + b.totalBudget, 0)
  const totalExpense = project.expenses.reduce((sum, e) => sum + e.amount, 0)
  const progress = totalBudget > 0 ? (totalExpense / totalBudget) * 100 : 0

  const categoryStats = project.budgets.flatMap(budget =>
    budget.budgetCategories.map(cat => {
      const estimated = cat.budgetItems.reduce((sum, item) => sum + item.estimatedCost * item.quantity, 0)
      const actual = cat.budgetItems.reduce((sum, item) =>
        sum + item.expenses.reduce((s, exp) => s + exp.amount, 0), 0
      )
      return {
        name: cat.name,
        type: cat.type,
        estimated,
        actual,
        remaining: estimated - actual
      }
    })
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/projects">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{project.name}</h1>
            <div className="flex items-center gap-3 mt-2 text-gray-600 dark:text-gray-400">
              {project.area > 0 && <span>{project.area}㎡</span>}
              {project.address && <span>• {project.address}</span>}
              <Badge variant="outline">{statusLabels[project.status]}</Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => {
              window.open(`/api/projects/${project.id}/export`, "_blank")
            }}
            variant="outline"
          >
            <Download className="w-4 h-4 mr-2" />
            导出Excel
          </Button>
          <Button onClick={() => setShowAddExpense(true)} variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            添加支出
          </Button>
          <Link href={`/dashboard/projects/${project.id}/budgets/new`}>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              新建预算
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>总预算</CardDescription>
            <CardTitle className="text-2xl">
              ¥{totalBudget.toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>已支出</CardDescription>
            <CardTitle className="text-2xl">
              ¥{totalExpense.toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>剩余预算</CardDescription>
            <CardTitle className="text-2xl">
              ¥{(totalBudget - totalExpense).toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>预算进度</CardDescription>
            <CardTitle className="text-2xl">{progress.toFixed(1)}%</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={progress} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="budget" className="space-y-4">
        <TabsList>
          <TabsTrigger value="budget">预算详情</TabsTrigger>
          <TabsTrigger value="expenses">支出记录</TabsTrigger>
          <TabsTrigger value="suppliers">供应商</TabsTrigger>
          <TabsTrigger value="stats">统计分析</TabsTrigger>
        </TabsList>

        <TabsContent value="budget" className="space-y-4">
          {project.budgets.length === 0 ? (
            <Card className="py-16">
              <CardContent className="text-center">
                <Wallet className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-gray-600 dark:text-gray-400 mb-4">还没有任何预算</p>
                <Link href={`/dashboard/projects/${project.id}/budgets/new`}>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    创建预算
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {project.budgets.map((budget) => (
                <Card key={budget.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{budget.name}</CardTitle>
                        <CardDescription>
                          预算总额: ¥{budget.totalBudget.toLocaleString()}
                        </CardDescription>
                      </div>
                      <Badge variant="outline">默认</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {budget.budgetCategories.map((category) => {
                        const catEstimated = category.budgetItems.reduce((sum, item) => sum + item.estimatedCost * item.quantity, 0)
                        const catActual = category.budgetItems.reduce((sum, item) =>
                          sum + item.expenses.reduce((s, exp) => s + exp.amount, 0), 0
                        )

                        return (
                          <div key={category.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold">{category.name}</h4>
                                <Badge variant="secondary">{categoryTypeLabels[category.type]}</Badge>
                              </div>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                预估: ¥{catEstimated.toLocaleString()} / 实际: ¥{catActual.toLocaleString()}
                              </div>
                            </div>
                            <div className="space-y-2">
                              {category.budgetItems.map((item) => (
                                <div key={item.id} className="flex items-center justify-between text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                  <div className="flex-1">
                                    <span className="font-medium">{item.name}</span>
                                    <span className="text-gray-600 dark:text-gray-400 ml-2">
                                      {item.quantity > 1 && `x${item.quantity}`}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <span className="text-gray-600 dark:text-gray-400">
                                      ¥{item.estimatedCost.toLocaleString()}
                                    </span>
                                    {item.supplier && (
                                      <span className="text-xs text-blue-600">{item.supplier.name}</span>
                                    )}
                                    <div className="flex gap-1">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          setEditingItem(item)
                                          setEditingCategoryId(category.id)
                                          setShowEditItem(true)
                                        }}
                                      >
                                        <Edit className="w-3 h-3" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          setDeletingItem(item)
                                          setShowDeleteDialog(true)
                                        }}
                                      >
                                        <Trash2 className="w-3 h-3 text-red-600" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full mt-2"
                                onClick={() => {
                                  setEditingItem(null)
                                  setEditingCategoryId(category.id)
                                  setShowEditItem(true)
                                }}
                              >
                                <Plus className="w-4 h-4 mr-2" />
                                添加预算项
                              </Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          {project.expenses.length === 0 ? (
            <Card className="py-16">
              <CardContent className="text-center">
                <FileText className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-gray-600 dark:text-gray-400">还没有任何支出记录</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {project.expenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <div className="flex-1">
                        <div className="font-semibold">{expense.description || "未命名支出"}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {expense.item?.name && `关联: ${expense.item.name} • `}
                          {new Date(expense.date).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="font-semibold text-lg">
                            ¥{expense.amount.toLocaleString()}
                          </div>
                          <Badge variant="outline">{expense.paymentMethod}</Badge>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingExpense(expense)
                              setShowAddExpense(true)
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDeletingExpense(expense)
                              setShowDeleteExpenseDialog(true)
                            }}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="suppliers" className="space-y-4">
          <SupplierManagement projectId={resolvedParams.id} />
        </TabsContent>

        <TabsContent value="stats" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5" />
                  分类支出统计
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {categoryStats.map((cat, index) => (
                    <div key={`${cat.type}-${index}`} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>{cat.name}</span>
                        <span className="font-medium">
                          ¥{cat.actual.toLocaleString()} / ¥{cat.estimated.toLocaleString()}
                        </span>
                      </div>
                      <Progress
                        value={cat.estimated > 0 ? (cat.actual / cat.estimated) * 100 : 0}
                        className="h-2"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  项目概览
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">预算数量</span>
                  <span className="font-semibold">{project._count.budgets} 个</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">支出笔数</span>
                  <span className="font-semibold">{project._count.expenses} 笔</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">每平米成本</span>
                  <span className="font-semibold">
                    {project.area > 0 ? `¥${(totalExpense / project.area).toFixed(2)}` : "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">创建时间</span>
                  <span className="font-semibold">
                    {new Date(project.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <AddExpenseDialog
        open={showAddExpense}
        onOpenChange={(open) => {
          setShowAddExpense(open)
          if (!open) setEditingExpense(null)
        }}
        projectId={resolvedParams.id}
        expense={editingExpense}
        onSuccess={fetchProject}
      />

      <BudgetItemEditDialog
        open={showEditItem}
        onOpenChange={setShowEditItem}
        projectId={resolvedParams.id}
        categoryId={editingCategoryId}
        item={editingItem}
        onSuccess={fetchProject}
      />

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除预算项 "{deletingItem?.name}" 吗？此操作不可恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={deleting}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!deletingItem) return
                setDeleting(true)
                try {
                  const response = await fetch(`/api/budget-items/${deletingItem.id}`, {
                    method: "DELETE"
                  })
                  if (response.ok) {
                    setShowDeleteDialog(false)
                    setDeletingItem(null)
                    fetchProject()
                  }
                } catch (error) {
                  console.error("删除失败:", error)
                } finally {
                  setDeleting(false)
                }
              }}
              disabled={deleting}
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showDeleteExpenseDialog} onOpenChange={setShowDeleteExpenseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除支出</DialogTitle>
            <DialogDescription>
              确定要删除这笔支出记录吗？金额: ¥{deletingExpense?.amount.toLocaleString()}
              <br />
              此操作不可恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteExpenseDialog(false)}
              disabled={deleting}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!deletingExpense) return
                setDeleting(true)
                try {
                  const response = await fetch(`/api/expenses/${deletingExpense.id}`, {
                    method: "DELETE"
                  })
                  if (response.ok) {
                    setShowDeleteExpenseDialog(false)
                    setDeletingExpense(null)
                    fetchProject()
                  }
                } catch (error) {
                  console.error("删除失败:", error)
                } finally {
                  setDeleting(false)
                }
              }}
              disabled={deleting}
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}