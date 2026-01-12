import { z } from "zod"

export const projectSchema = z.object({
  name: z.string().min(1, "项目名称不能为空"),
  description: z.string().optional(),
  area: z.number().min(0, "面积不能为负数"),
  address: z.string().optional(),
  status: z.enum(["PLANNING", "DESIGNING", "CONSTRUCTING", "INSPECTING", "COMPLETED", "ARCHIVED"]),
  template: z.enum(["ROUGHCAST", "HARDCOVER", "PARTIAL", "RENOVATION"]),
})

export const budgetSchema = z.object({
  name: z.string().min(1, "预算名称不能为空"),
  totalBudget: z.number().min(0, "预算不能为负数"),
  projectId: z.string().cuid(),
})

export const budgetCategorySchema = z.object({
  name: z.string().min(1, "分类名称不能为空"),
  type: z.enum(["BASIC", "MAIN_MATERIAL", "FURNITURE", "APPLIANCE", "DESIGN", "OTHER"]),
  amount: z.number().min(0, "金额不能为负数"),
  budgetId: z.string().cuid(),
})

export const budgetItemSchema = z.object({
  name: z.string().min(1, "预算项名称不能为空"),
  categoryId: z.string().cuid(),
  supplierId: z.string().cuid().optional(),
  estimatedCost: z.number().min(0, "预估成本不能为负数"),
  actualCost: z.number().min(0, "实际成本不能为负数"),
  quantity: z.number().min(0, "数量不能为负数"),
  unit: z.string().optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
  notes: z.string().optional(),
})

export const expenseSchema = z.object({
  amount: z.number().min(0, "金额不能为负数"),
  paymentMethod: z.enum(["CASH", "CREDIT_CARD", "TRANSFER", "WECHAT", "ALIPAY", "INSTALLMENT", "OTHER"]),
  date: z.coerce.date(),
  description: z.string().optional(),
  itemId: z.string().cuid().optional(),
  projectId: z.string().cuid(),
})

export const supplierSchema = z.object({
  name: z.string().min(1, "供应商名称不能为空"),
  contact: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().optional(),
  projectId: z.string().cuid(),
})

export const invoiceSchema = z.object({
  itemId: z.string().cuid(),
  supplierId: z.string().cuid(),
  amount: z.number().min(0, "金额不能为负数"),
  issueDate: z.date(),
  fileUrl: z.string().url().optional().or(z.literal("")),
  notes: z.string().optional(),
})

export const registerSchema = z.object({
  name: z.string().min(1, "姓名不能为空"),
  email: z.string().email("邮箱格式不正确"),
  password: z.string().min(6, "密码至少6位"),
})

export const loginSchema = z.object({
  email: z.string().email("邮箱格式不正确"),
  password: z.string().min(1, "密码不能为空"),
})

export type ProjectInput = z.infer<typeof projectSchema>
export type BudgetInput = z.infer<typeof budgetSchema>
export type BudgetCategoryInput = z.infer<typeof budgetCategorySchema>
export type BudgetItemInput = z.infer<typeof budgetItemSchema>
export type ExpenseInput = z.infer<typeof expenseSchema>
export type SupplierInput = z.infer<typeof supplierSchema>
export type InvoiceInput = z.infer<typeof invoiceSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>