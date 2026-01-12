"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ArrowLeft, Trash2 } from "lucide-react"
import Link from "next/link"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export default function EditProjectPage({
  params
}: {
  params: { id: string }
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    area: 0,
    address: "",
    status: "PLANNING" as const,
    template: "ROUGHCAST" as const
  })

  useEffect(() => {
    async function fetchProject() {
      try {
        const response = await fetch(`/api/projects/${params.id}`)
        const data = await response.json()

        if (!response.ok) {
          setError(data.error || "获取项目失败")
        } else {
          setFormData({
            name: data.project.name,
            description: data.project.description || "",
            area: data.project.area,
            address: data.project.address || "",
            status: data.project.status,
            template: data.project.template
          })
        }
      } catch (error) {
        setError("获取项目失败，请重试")
      } finally {
        setLoading(false)
      }
    }

    fetchProject()
  }, [params.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")

    try {
      const response = await fetch(`/api/projects/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "更新项目失败")
      } else {
        router.push(`/dashboard/projects/${params.id}`)
      }
    } catch (error) {
      setError("更新项目失败，请重试")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    setError("")

    try {
      const response = await fetch(`/api/projects/${params.id}`, {
        method: "DELETE"
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "删除项目失败")
        setDeleting(false)
        setShowDeleteDialog(false)
      } else {
        router.push("/dashboard/projects")
      }
    } catch (error) {
      setError("删除项目失败，请重试")
      setDeleting(false)
      setShowDeleteDialog(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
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
          <CardTitle className="text-2xl">编辑项目</CardTitle>
          <CardDescription>
            修改项目信息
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
              <Label htmlFor="name">项目名称 *</Label>
              <Input
                id="name"
                placeholder="例如：幸福家园 3栋 201室 装修"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">项目描述</Label>
              <Textarea
                id="description"
                placeholder="简要描述您的装修项目..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                disabled={saving}
                rows={3}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="area">房屋面积 (㎡)</Label>
                <Input
                  id="area"
                  type="number"
                  placeholder="120"
                  value={formData.area || ""}
                  onChange={(e) => setFormData({ ...formData, area: parseFloat(e.target.value) || 0 })}
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">地址</Label>
                <Input
                  id="address"
                  placeholder="例如：北京市朝阳区..."
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="template">项目模板</Label>
                <Select
                  value={formData.template}
                  onValueChange={(value: any) => setFormData({ ...formData, template: value })}
                  disabled={saving}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ROUGHCAST">毛坯房</SelectItem>
                    <SelectItem value="HARDCOVER">精装房</SelectItem>
                    <SelectItem value="PARTIAL">局部改造</SelectItem>
                    <SelectItem value="RENOVATION">二手房翻新</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">项目状态</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                  disabled={saving}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PLANNING">规划中</SelectItem>
                    <SelectItem value="DESIGNING">设计中</SelectItem>
                    <SelectItem value="CONSTRUCTING">施工中</SelectItem>
                    <SelectItem value="INSPECTING">验收中</SelectItem>
                    <SelectItem value="COMPLETED">已完成</SelectItem>
                    <SelectItem value="ARCHIVED">已归档</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" className="flex-1" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                保存更改
              </Button>
              <Link href={`/dashboard/projects/${params.id}`} className="flex-1">
                <Button type="button" variant="outline" className="w-full" disabled={saving}>
                  取消
                </Button>
              </Link>
            </div>
          </form>

          <div className="mt-8 pt-8 border-t">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-red-600">危险区域</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                删除项目将永久删除所有相关的预算、支出记录等数据，此操作不可恢复。
              </p>
              <Button
                variant="destructive"
                onClick={() => setShowDeleteDialog(true)}
                disabled={saving || deleting}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                删除项目
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除项目</DialogTitle>
            <DialogDescription>
              您确定要删除这个项目吗？此操作将永久删除：
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>项目的所有预算方案</li>
                <li>所有支出记录</li>
                <li>关联的供应商信息</li>
                <li>所有相关数据</li>
              </ul>
              <p className="mt-2 font-semibold text-red-600">此操作不可恢复！</p>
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
              onClick={handleDelete}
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
