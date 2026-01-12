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

interface BudgetItemEditDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  categoryId: string
  item?: any
  onSuccess?: () => void
}

const statusLabels: Record<string, string> = {
  PENDING: "待开始",
  IN_PROGRESS: "进行中",
  COMPLETED: "已完成",
  CANCELLED: "已取消"
}

export function BudgetItemEditDialog({
  open,
  onOpenChange,
  projectId,
  categoryId,
  item,
  onSuccess
}: BudgetItemEditDialogProps) {
  const [loading, setLoading] = useState(false)
  const [loadingSuppliers, setLoadingSuppliers] = useState(false)
  const [error, setError] = useState("")
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [formData, setFormData] = useState({
    name: "",
    estimatedCost: 0,
    actualCost: 0,
    quantity: 1,
    unit: "项",
    status: "PENDING" as const,
    supplierId: "",
    notes: ""
  })

  useEffect(() => {
    if (open) {
      fetchSuppliers()
      if (item) {
        setFormData({
          name: item.name,
          estimatedCost: item.estimatedCost,
          actualCost: item.actualCost,
          quantity: item.quantity,
          unit: item.unit || "项",
          status: item.status,
          supplierId: item.supplierId || "",
          notes: item.notes || ""
        })
      } else {
        setFormData({
          name: "",
          estimatedCost: 0,
          actualCost: 0,
          quantity: 1,
          unit: "项",
          status: "PENDING",
          supplierId: "",
          notes: ""
        })
      }
    }
  }, [open, item])

  const fetchSuppliers = async () => {
    setLoadingSuppliers(true)
    try {
      const response = await fetch(`/api/projects/${projectId}/suppliers`)
      const data = await response.json()
      if (response.ok) {
        setSuppliers(data.suppliers || [])
      }
    } catch (error) {
      console.error("获取供应商失败:", error)
    } finally {
      setLoadingSuppliers(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const url = item
        ? `/api/budget-items/${item.id}`
        : `/api/budget-categories/${categoryId}/items`
      
      const method = item ? "PATCH" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          categoryId,
          supplierId: formData.supplierId || undefined
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "操作失败")
      } else {
        onOpenChange(false)
        onSuccess?.()
      }
    } catch (error) {
      setError("操作失败，请重试")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{item ? "编辑预算项" : "添加预算项"}</DialogTitle>
          <DialogDescription>
            {item ? "修改预算项信息" : "添加新的预算项"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-md border border-red-200 dark:border-red-800">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">项目名称 *</Label>
            <Input
              id="name"
              placeholder="例如：客厅瓷砖"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="estimatedCost">预估单价 *</Label>
              <Input
                id="estimatedCost"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.estimatedCost || ""}
                onChange={(e) => setFormData({ ...formData, estimatedCost: parseFloat(e.target.value) || 0 })}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">数量 *</Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                placeholder="1"
                value={formData.quantity || ""}
                onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 1 })}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">单位</Label>
              <Input
                id="unit"
                placeholder="项"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                disabled={loading}
              />
            </div>
          </div>

          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">预估总价：</span>
              <span className="text-lg font-bold text-blue-600">
                ¥{(formData.estimatedCost * formData.quantity).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="actualCost">实际成本</Label>
            <Input
              id="actualCost"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.actualCost || ""}
              onChange={(e) => setFormData({ ...formData, actualCost: parseFloat(e.target.value) || 0 })}
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">状态</Label>
              <Select
                value={formData.status}
                onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="supplierId">供应商（可选）</Label>
              <Select
                value={formData.supplierId}
                onValueChange={(value) => setFormData({ ...formData, supplierId: value })}
                disabled={loading || loadingSuppliers}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择供应商" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">无</SelectItem>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">备注</Label>
            <Textarea
              id="notes"
              placeholder="备注信息..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
              {item ? "保存" : "添加"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
