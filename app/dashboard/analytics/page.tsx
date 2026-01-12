"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts"
import { DollarSign, TrendingUp, Wallet, Target, AlertTriangle } from "lucide-react"
import { Loader2 } from "lucide-react"

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"]

export default function AnalyticsPage() {
  const searchParams = useSearchParams()
  const projectId = searchParams.get("projectId")
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    async function fetchStats() {
      if (!projectId) {
        setLoading(false)
        return
      }

      try {
        const response = await fetch(`/api/projects/${projectId}/stats`)
        const data = await response.json()
        setStats(data)
      } catch (error) {
        console.error("获取统计数据失败:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [projectId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold mb-4">请选择一个项目查看统计数据</h2>
      </div>
    )
  }

  const pieData = stats.categoryStats.map((cat: any) => ({
    name: cat.name,
    value: cat.actual,
    type: cat.type
  }))

  const barData = stats.categoryStats.map((cat: any) => ({
    name: cat.name,
    预估: cat.estimated,
    实际: cat.actual,
    剩余: Math.max(0, cat.remaining)
  }))

  const paymentData = stats.paymentMethodStats.map((item: any) => ({
    name: item.paymentMethod,
    金额: item._sum.amount || 0
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">统计分析</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          详细的项目预算和支出数据分析
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>总预算</CardDescription>
            <CardTitle className="text-2xl">
              ¥{stats.overview.totalBudget.toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>已支出</CardDescription>
            <CardTitle className="text-2xl">
              ¥{stats.overview.totalExpense.toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>剩余预算</CardDescription>
            <CardTitle className="text-2xl">
              ¥{stats.overview.remaining.toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>预算进度</CardDescription>
            <CardTitle className="text-2xl">
              {stats.overview.progress.toFixed(1)}%
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>分类支出占比</CardTitle>
            <CardDescription>各类别支出金额分布</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => `¥${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>预估 vs 实际支出</CardTitle>
            <CardDescription>各分类预算执行情况</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value: any) => `¥${value.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="预估" fill="#3b82f6" />
                <Bar dataKey="实际" fill="#10b981" />
                <Bar dataKey="剩余" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>支付方式统计</CardTitle>
            <CardDescription>各支付方式使用情况</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={paymentData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip formatter={(value: any) => `¥${value.toLocaleString()}`} />
                <Bar dataKey="金额" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>项目概览</CardTitle>
            <CardDescription>项目整体信息统计</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <span>每平米成本</span>
              </div>
              <span className="font-bold text-blue-600">
                ¥{stats.overview.costPerSqm.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <Wallet className="w-5 h-5 text-green-600" />
                <span>总预算项数</span>
              </div>
              <span className="font-bold text-green-600">{stats.items.total} 项</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-purple-600" />
                <span>已完成</span>
              </div>
              <span className="font-bold text-purple-600">{stats.items.completed} 项</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <span>待处理</span>
              </div>
              <span className="font-bold text-yellow-600">{stats.items.pending} 项</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}