"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"

interface BudgetItem {
  id: string
  name: string
}

interface AddExpenseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  expense?: any
  onSuccess?: () => void
}

const paymentMethodLabels: Record<string, string> = {
  CASH: "现金",
  CREDIT_CARD: "信用卡",
  TRANSFER: "银行转账",
  WECHAT: "微信支付",
  ALIPAY: "支付宝",
  INSTALLMENT: "分期付款",
  OTHER: "其他"
}

export function AddExpenseDialog({
  open,
  onOpenChange,
  projectId,
  expense,
  onSuccess
}: AddExpenseDialogProps) {
  const [loading, setLoading] = useState(false)
  const [loadingItems, setLoadingItems] = useState(false)
  const [error, setError] = useState("")
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([])
  const [formData, setFormData] = useState({
    amount: 0,
    paymentMethod: "CASH" as const,
    date: new Date().toISOString().split('T')[0],
    description: "",
    itemId: ""
  })

  useEffect(() => {
    if (open) {
      fetchBudgetItems()
      if (expense) {
        setFormData({
          amount: expense.amount,
          paymentMethod: expense.paymentMethod,
          date: new Date(expense.date).toISOString().split('T')[0],
          description: expense.description || "",
          itemId: expense.itemId || ""
        })
      } else {
        setFormData({
          amount: 0,
          paymentMethod: "CASH",
          date: new Date().toISOString().split('T')[0],
          description: "",
          itemId: ""
        })
      }
    }
  }, [open, projectId, expense])

  const fetchBudgetItems = async () => {
    setLoadingItems(true)
    try {
      const response = await fetch(`/api/projects/${projectId}/budget-items`)
      const data = await response.json()
      if (response.ok) {
        setBudgetItems(data.items || [])
      }
    } catch (error) {
      console.error("获取预算项失败:", error)
    } finally {
      setLoadingItems(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const url = expense
        ? `/api/expenses/${expense.id}`
        : `/api/projects/${projectId}/expenses`
      
      const method = expense ? "PATCH" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: formData.amount,
          paymentMethod: formData.paymentMethod,
          date: new Date(formData.date),
          description: formData.description,
          itemId: formData.itemId && formData.itemId !== "none" ? formData.itemId : undefined,
          projectId
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || `${expense ? '更新' : '创建'}支出记录失败`)
      } else {
        onOpenChange(false)
        onSuccess?.()
      }
    } catch (error) {
      setError("创建支出记录失败，请重试")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{expense ? "编辑支出记录" : "添加支出记录"}</DialogTitle>
          <DialogDescription>
            {expense ? "修改支出记录信息" : "记录一笔新的支出"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-md border border-red-200 dark:border-red-800">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="amount">金额 *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.amount || ""}
              onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">支出日期 *</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentMethod">支付方式 *</Label>
            <Select
              value={formData.paymentMethod}
              onValueChange={(value: any) => setFormData({ ...formData, paymentMethod: value })}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(paymentMethodLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="itemId">关联预算项（可选）</Label>
            <Select
              value={formData.itemId}
              onValueChange={(value) => setFormData({ ...formData, itemId: value })}
              disabled={loading || loadingItems}
            >
              <SelectTrigger>
                <SelectValue placeholder="选择预算项（可选）" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">不关联预算项</SelectItem>
                {budgetItems.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">说明</Label>
            <Textarea
              id="description"
              placeholder="简要说明这笔支出..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={loading}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {expense ? "保存" : "添加支出"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
