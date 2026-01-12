import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { supplierSchema } from "@/lib/validations"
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

    const suppliers = await prisma.supplier.findMany({
      where: {
        projectId: params.id,
        project: {
          userId: session.user.id
        }
      },
      include: {
        _count: {
          select: {
            items: true,
            invoices: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json({ suppliers })
  } catch (error) {
    console.error("获取供应商错误:", error)
    return NextResponse.json({ error: "获取供应商失败" }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const body = await req.json()
    const data = supplierSchema.parse(body)

    const project = await prisma.project.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!project) {
      return NextResponse.json({ error: "项目不存在" }, { status: 404 })
    }

    const supplier = await prisma.supplier.create({
      data: {
        name: data.name,
        contact: data.contact,
        phone: data.phone,
        email: data.email,
        address: data.address,
        projectId: params.id
      }
    })

    return NextResponse.json({ supplier }, { status: 201 })
  } catch (error) {
    console.error("创建供应商错误:", error)
    return NextResponse.json({ error: "创建供应商失败" }, { status: 500 })
  }
}
