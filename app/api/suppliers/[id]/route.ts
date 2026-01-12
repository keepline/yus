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

    const supplier = await prisma.supplier.findFirst({
      where: {
        id: params.id,
        project: {
          userId: session.user.id
        }
      },
      include: {
        items: true,
        invoices: true,
        _count: {
          select: {
            items: true,
            invoices: true
          }
        }
      }
    })

    if (!supplier) {
      return NextResponse.json({ error: "供应商不存在" }, { status: 404 })
    }

    return NextResponse.json({ supplier })
  } catch (error) {
    console.error("获取供应商详情错误:", error)
    return NextResponse.json({ error: "获取供应商详情失败" }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const body = await req.json()
    const data = supplierSchema.partial().parse(body)

    const supplier = await prisma.supplier.updateMany({
      where: {
        id: params.id,
        project: {
          userId: session.user.id
        }
      },
      data
    })

    if (supplier.count === 0) {
      return NextResponse.json({ error: "供应商不存在" }, { status: 404 })
    }

    const updatedSupplier = await prisma.supplier.findUnique({
      where: { id: params.id }
    })

    return NextResponse.json({ supplier: updatedSupplier })
  } catch (error) {
    console.error("更新供应商错误:", error)
    return NextResponse.json({ error: "更新供应商失败" }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const supplier = await prisma.supplier.deleteMany({
      where: {
        id: params.id,
        project: {
          userId: session.user.id
        }
      }
    })

    if (supplier.count === 0) {
      return NextResponse.json({ error: "供应商不存在" }, { status: 404 })
    }

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("删除供应商错误:", error)
    return NextResponse.json({ error: "删除供应商失败" }, { status: 500 })
  }
}
