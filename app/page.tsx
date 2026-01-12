import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, Calculator, FileText, Shield, TrendingUp, Wallet } from "lucide-react"

export default async function Home() {
  const session = await auth()

  if (session?.user) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              装修预算管理系统
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              专业的装修预算规划与统计平台，让装修预算更透明、更可控
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" onClick={() => redirect("/register")} className="text-lg px-8">
                立即开始
              </Button>
              <Button size="lg" variant="outline" onClick={() => redirect("/login")} className="text-lg px-8">
                登录
              </Button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            <Card className="border-2 hover:border-blue-300 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-6 h-6 text-blue-600" />
                  预算管理
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  创建详细的装修预算，支持多分类、多方案对比，实时计算预算vs实际支出
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-green-300 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                  数据分析
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  可视化图表展示预算趋势、分类占比、支出分析，帮助您做出明智决策
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-purple-300 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                  统计报表
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  生成专业的预算报告，支持导出Excel和PDF格式，方便存档和分享
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-orange-300 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-6 h-6 text-orange-600" />
                  支出追踪
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  记录每一笔支出，支持多种支付方式，关联预算项，清晰掌控资金流向
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-cyan-300 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-6 h-6 text-cyan-600" />
                  凭据管理
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  上传和管理发票、合同等重要文件，随时查看和下载
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-red-300 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-6 h-6 text-red-600" />
                  数据安全
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  企业级数据加密，多重安全防护，确保您的隐私和数据安全
                </CardDescription>
              </CardContent>
            </Card>
          </div>

          <div className="text-center text-gray-600 dark:text-gray-400">
            <p className="mb-4">
              支持毛坯房装修模板，涵盖基础工程、主材、家具、家电等全品类预算
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <span className="px-4 py-2 bg-blue-100 dark:bg-blue-900 rounded-full">Next.js 14</span>
              <span className="px-4 py-2 bg-green-100 dark:bg-green-900 rounded-full">PostgreSQL</span>
              <span className="px-4 py-2 bg-purple-100 dark:bg-purple-900 rounded-full">shadcn/ui</span>
              <span className="px-4 py-2 bg-orange-100 dark:bg-orange-900 rounded-full">Recharts</span>
              <span className="px-4 py-2 bg-cyan-100 dark:bg-cyan-900 rounded-full">Vercel</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}