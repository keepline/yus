import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2 } from "lucide-react"
import Link from "next/link"

const statusLabels: Record<string, string> = {
  PLANNING: "规划中",
  DESIGNING: "设计中",
  CONSTRUCTING: "施工中",
  INSPECTING: "验收中",
  COMPLETED: "已完成",
  ARCHIVED: "已归档"
}

const statusColors: Record<string, string> = {
  PLANNING: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  DESIGNING: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  CONSTRUCTING: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  INSPECTING: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  COMPLETED: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  ARCHIVED: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
}

export default async function ProjectsPage() {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  const projects = await prisma.project.findMany({
    where: { userId: session.user.id },
    include: {
      budgets: {
        include: {
          budgetCategories: {
            include: {
              budgetItems: true
            }
          }
        }
      },
      _count: {
        select: {
          expenses: true,
          budgets: true
        }
      }
    },
    orderBy: { createdAt: "desc" }
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">项目管理</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            管理您的所有装修项目
          </p>
        </div>
        <Link href="/dashboard/projects/new">
          <Button size="lg">
            <Plus className="w-4 h-4 mr-2" />
            新建项目
          </Button>
        </Link>
      </div>

      {projects.length === 0 ? (
        <Card className="py-16">
          <CardContent className="text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">还没有任何项目</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              创建您的第一个装修项目开始使用
            </p>
            <Link href="/dashboard/projects/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                创建项目
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const totalBudget = project.budgets.reduce((sum, budget) => sum + budget.totalBudget, 0)
            const totalItems = project.budgets.reduce(
              (sum, budget) => sum + budget.budgetCategories.reduce((s, cat) => s + cat.budgetItems.length, 0),
              0
            )

            return (
              <Card key={project.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl">{project.name}</CardTitle>
                      <CardDescription className="mt-2">
                        {project.area > 0 && `${project.area}㎡`}
                        {project.area > 0 && project.address && " • "}
                        {project.address}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge className={statusColors[project.status]}>
                      {statusLabels[project.status]}
                    </Badge>
                    {project.template === "ROUGHCAST" && (
                      <Badge variant="outline">毛坯房</Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-gray-600 dark:text-gray-400">总预算</div>
                      <div className="font-semibold">
                        ¥{totalBudget.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-600 dark:text-gray-400">预算项</div>
                      <div className="font-semibold">{totalItems} 项</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>{project._count.expenses} 笔支出</span>
                    <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/dashboard/projects/${project.id}`} className="flex-1">
                      <Button variant="outline" className="w-full" size="sm">
                        查看
                      </Button>
                    </Link>
                    <Link href={`/dashboard/projects/${project.id}/edit`} className="flex-1">
                      <Button variant="outline" className="w-full" size="sm">
                        <Edit className="w-4 h-4 mr-1" />
                        编辑
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}