"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ArrowLeft, Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react"
import Link from "next/link"

const categoryTypeLabels: Record<string, string> = {
  BASIC: "基础工程",
  MAIN_MATERIAL: "主材费用",
  FURNITURE: "家具软装",
  APPLIANCE: "家电设备",
  DESIGN: "设计费用",
  OTHER: "其他费用"
}

interface BudgetItem {
  id: string
  name: string
  estimatedCost: number
  quantity: number
  unit: string
}

interface BudgetCategory {
  id: string
  name: string
  type: string
  items: BudgetItem[]
  expanded: boolean
}

export default function NewBudgetPage({
  params
}: {
  params: { id: string }
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [budgetName, setBudgetName] = useState("")
  const [categories, setCategories] = useState<BudgetCategory[]>([])

  const addCategory = () => {
    const newCategory: BudgetCategory = {
      id: `temp-cat-${Date.now()}`,
      name: "",
      type: "BASIC",
      items: [],
      expanded: true
    }
    setCategories([...categories, newCategory])
  }

  const removeCategory = (categoryId: string) => {
    setCategories(categories.filter(cat => cat.id !== categoryId))
  }

  const updateCategory = (categoryId: string, field: string, value: any) => {
    setCategories(categories.map(cat =>
      cat.id === categoryId ? { ...cat, [field]: value } : cat
    ))
  }

  const toggleCategoryExpanded = (categoryId: string) => {
    setCategories(categories.map(cat =>
      cat.id === categoryId ? { ...cat, expanded: !cat.expanded } : cat
    ))
  }

  const addItem = (categoryId: string) => {
    const newItem: BudgetItem = {
      id: `temp-item-${Date.now()}`,
      name: "",
      estimatedCost: 0,
      quantity: 1,
      unit: "项"
    }
    setCategories(categories.map(cat =>
      cat.id === categoryId ? { ...cat, items: [...cat.items, newItem] } : cat
    ))
  }

  const removeItem = (categoryId: string, itemId: string) => {
    setCategories(categories.map(cat =>
      cat.id === categoryId
        ? { ...cat, items: cat.items.filter(item => item.id !== itemId) }
        : cat
    ))
  }

  const updateItem = (categoryId: string, itemId: string, field: string, value: any) => {
    setCategories(categories.map(cat =>
      cat.id === categoryId
        ? {
          ...cat,
          items: cat.items.map(item =>
            item.id === itemId ? { ...item, [field]: value } : item
          )
        }
        : cat
    ))
  }

  const calculateTotalBudget = () => {
    return categories.reduce((total, cat) =>
      total + cat.items.reduce((catTotal, item) =>
        catTotal + (item.estimatedCost * item.quantity), 0
      ), 0
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!budgetName.trim()) {
      setError("请输入预算名称")
      return
    }

    if (categories.length === 0) {
      setError("请至少添加一个预算分类")
      return
    }

    setLoading(true)
    setError("")

    try {
      // 第一步：创建预算
      const totalBudget = calculateTotalBudget()
      const budgetResponse = await fetch(`/api/projects/${params.id}/budgets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: budgetName,
          totalBudget,
          projectId: params.id
        })
      })

      const budgetData = await budgetResponse.json()

      if (!budgetResponse.ok) {
        setError(budgetData.error || "创建预算失败")
        setLoading(false)
        return
      }

      // 第二步：创建预算分类和预算项
      for (const category of categories) {
        if (!category.name.trim()) continue

        const categoryAmount = category.items.reduce((sum, item) =>
          sum + (item.estimatedCost * item.quantity), 0
        )

        const categoryResponse = await fetch(`/api/budgets/${budgetData.budget.id}/categories`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: category.name,
            type: category.type,
            amount: categoryAmount,
            budgetId: budgetData.budget.id
          })
        })

        const categoryResponseData = await categoryResponse.json()

        if (!categoryResponse.ok) {
          console.error("创建分类失败:", categoryResponseData.error)
          continue
        }

        // 第三步：创建预算项
        for (const item of category.items) {
          if (!item.name.trim()) continue

          await fetch(`/api/budget-categories/${categoryResponseData.category.id}/items`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: item.name,
              categoryId: categoryResponseData.category.id,
              estimatedCost: item.estimatedCost,
              actualCost: 0,
              quantity: item.quantity,
              unit: item.unit,
              status: "PENDING"
            })
          })
        }
      }

      router.push(`/dashboard/projects/${params.id}`)
    } catch (error) {
      console.error("创建预算错误:", error)
      setError("创建预算失败，请重试")
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href={`/dashboard/projects/${params.id}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回项目详情
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">创建新预算</CardTitle>
          <CardDescription>
            为您的项目创建详细的预算方案
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-md border border-red-200 dark:border-red-800">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">预算名称 *</Label>
              <Input
                id="name"
                placeholder="例如：2024年装修预算方案"
                value={budgetName}
                onChange={(e) => setBudgetName(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">预算分类</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    添加不同的预算分类和预算项
                  </p>
                </div>
                <Button type="button" onClick={addCategory} variant="outline" disabled={loading}>
                  <Plus className="w-4 h-4 mr-2" />
                  添加分类
                </Button>
              </div>

              {categories.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    还没有添加任何预算分类
                  </p>
                  <Button type="button" onClick={addCategory} variant="outline" disabled={loading}>
                    <Plus className="w-4 h-4 mr-2" />
                    添加第一个分类
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {categories.map((category, catIndex) => (
                    <Card key={category.id} className="border-2">
                      <CardHeader className="pb-3">
                        <div className="flex items-start gap-4">
                          <div className="flex-1 grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>分类名称 *</Label>
                              <Input
                                placeholder="例如：基础工程"
                                value={category.name}
                                onChange={(e) => updateCategory(category.id, 'name', e.target.value)}
                                disabled={loading}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>分类类型</Label>
                              <Select
                                value={category.type}
                                onValueChange={(value) => updateCategory(category.id, 'type', value)}
                                disabled={loading}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {Object.entries(categoryTypeLabels).map(([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                      {label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleCategoryExpanded(category.id)}
                              disabled={loading}
                            >
                              {category.expanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeCategory(category.id)}
                              disabled={loading}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>

                      {category.expanded && (
                        <CardContent className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label>预算项</Label>
                            <Button
                              type="button"
                              onClick={() => addItem(category.id)}
                              variant="outline"
                              size="sm"
                              disabled={loading}
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              添加项目
                            </Button>
                          </div>

                          {category.items.length === 0 ? (
                            <div className="text-center py-6 border border-dashed rounded">
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                还没有添加预算项
                              </p>
                              <Button
                                type="button"
                                onClick={() => addItem(category.id)}
                                variant="ghost"
                                size="sm"
                                disabled={loading}
                              >
                                添加预算项
                              </Button>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {category.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg"
                                >
                                  <div className="flex-1 grid grid-cols-4 gap-2">
                                    <Input
                                      placeholder="项目名称"
                                      value={item.name}
                                      onChange={(e) =>
                                        updateItem(category.id, item.id, 'name', e.target.value)
                                      }
                                      disabled={loading}
                                    />
                                    <Input
                                      type="number"
                                      placeholder="单价"
                                      value={item.estimatedCost || ""}
                                      onChange={(e) =>
                                        updateItem(category.id, item.id, 'estimatedCost', parseFloat(e.target.value) || 0)
                                      }
                                      disabled={loading}
                                    />
                                    <Input
                                      type="number"
                                      placeholder="数量"
                                      value={item.quantity || ""}
                                      onChange={(e) =>
                                        updateItem(category.id, item.id, 'quantity', parseFloat(e.target.value) || 1)
                                      }
                                      disabled={loading}
                                    />
                                    <Input
                                      placeholder="单位"
                                      value={item.unit}
                                      onChange={(e) =>
                                        updateItem(category.id, item.id, 'unit', e.target.value)
                                      }
                                      disabled={loading}
                                    />
                                  </div>
                                  <div className="text-sm font-medium min-w-[80px] text-right">
                                    ¥{(item.estimatedCost * item.quantity).toLocaleString()}
                                  </div>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeItem(category.id, item.id)}
                                    disabled={loading}
                                  >
                                    <Trash2 className="w-4 h-4 text-red-600" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="pt-2 border-t">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">分类小计：</span>
                              <span className="text-lg font-bold">
                                ¥{category.items.reduce((sum, item) =>
                                  sum + (item.estimatedCost * item.quantity), 0
                                ).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold">预算总计：</span>
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    ¥{calculateTotalBudget().toLocaleString()}
                  </span>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4 pt-4">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                创建预算
              </Button>
              <Link href={`/dashboard/projects/${params.id}`} className="flex-1">
                <Button type="button" variant="outline" className="w-full" disabled={loading}>
                  取消
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
