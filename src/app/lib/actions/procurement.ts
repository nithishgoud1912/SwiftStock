"use server";

import { ratelimit } from "@/lib/ratelimit";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { revalidateTag, revalidatePath } from "next/cache";
import { getAuthorizedOrgId } from "@/lib/auth-helpers";
import { resend } from "@/app/lib/resend";
import {
  createPurchaseOrderSchema,
  updatePOStatusSchema,
  entityIdSchema,
} from "@/lib/validations";
import { getLLMClient, DEFAULT_MODEL } from "@/lib/ai/llm-client";
import {
  DEMAND_FORECAST_SYSTEM_PROMPT,
  PO_EMAIL_DRAFT_SYSTEM_PROMPT,
} from "@/lib/ai/prompts";

// ================================
// Procurement Actions — v2.0
// ================================

/**
 * Get paginated purchase orders for the organization.
 */
export async function getPurchaseOrders(params?: {
  cursor?: string;
  take?: number;
  status?: string;
  generatedBy?: string;
}) {
  const organizationId = await getAuthorizedOrgId();
  const take = params?.take ?? 20;
  const cursor = params?.cursor;

  const where: any = { organizationId };
  if (params?.status && params.status !== "ALL") {
    where.status = params.status;
  }
  if (params?.generatedBy && params.generatedBy !== "ALL") {
    where.generatedBy = params.generatedBy;
  }

  const purchaseOrders = await prisma.purchaseOrder.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: take + 1,
    cursor: cursor ? { id: cursor } : undefined,
    include: {
      product: { select: { id: true, name: true, sku: true, quantity: true } },
      supplier: { select: { id: true, name: true, email: true } },
    },
  });

  let nextCursor: string | undefined = undefined;
  if (purchaseOrders.length > take) {
    const nextItem = purchaseOrders.pop();
    nextCursor = nextItem!.id;
  }

  return { purchaseOrders, nextCursor };
}

/**
 * Manually create a purchase order (Admin only).
 * If no emailBody is provided, the LLM generates one.
 */
export async function createPurchaseOrder(data: {
  productId: string;
  supplierId: string;
  quantity: number;
  emailBody?: string;
}) {
  const validated = createPurchaseOrderSchema.parse(data);

  const { userId, orgRole, orgId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  if (orgId && orgRole !== "org:admin") {
    throw new Error("Only administrators can create purchase orders.");
  }

  let rateLimitOk = true;
  try {
    const limitResult = await ratelimit.limit(userId);
    rateLimitOk = limitResult.success;
  } catch (err) {
    console.warn("[RateLimit] Upstash connection failed, failing open:", err);
  }
  if (!rateLimitOk)
    throw new Error("Too many requests. Please try again later.");

  const organizationId = await getAuthorizedOrgId();

  // Verify product and supplier belong to org
  const product = await prisma.product.findUnique({
    where: { id: validated.productId },
    select: {
      organizationId: true,
      name: true,
      sku: true,
      description: true,
      quantity: true,
      dynamicThreshold: true,
    },
  });
  if (!product || product.organizationId !== organizationId) {
    throw new Error("Product not found or unauthorized.");
  }

  const supplier = await prisma.supplier.findUnique({
    where: { id: validated.supplierId },
    select: { organizationId: true, name: true, email: true },
  });
  if (!supplier || supplier.organizationId !== organizationId) {
    throw new Error("Supplier not found or unauthorized.");
  }

  // Generate email body via LLM if not provided
  let emailBodyDraft = validated.emailBody || null;
  if (!emailBodyDraft) {
    emailBodyDraft = await generatePOEmailDraft(
      supplier.name,
      product.name,
      product.sku,
      product.description || "",
      product.quantity,
      product.dynamicThreshold,
      validated.quantity,
    );
  }

  const purchaseOrder = await prisma.purchaseOrder.create({
    data: {
      organizationId,
      supplierId: validated.supplierId,
      productId: validated.productId,
      quantity: validated.quantity,
      status: "DRAFT",
      generatedBy: "MANUAL",
      emailBodyDraft,
    },
  });

  revalidateTag(`procurement-${organizationId}`, "default" as any);
  revalidatePath("/dashboard/procurement");
  return { success: true, purchaseOrder };
}

/**
 * Approve and dispatch a purchase order email (Admin only).
 * Changes status from DRAFT → SENT and sends email via Resend.
 */
export async function approvePurchaseOrder(id: string) {
  const poId = entityIdSchema.parse(id);

  const { userId, orgRole, orgId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  if (orgId && orgRole !== "org:admin") {
    throw new Error("Only administrators can approve purchase orders.");
  }

  const organizationId = await getAuthorizedOrgId();

  const po = await prisma.purchaseOrder.findUnique({
    where: { id: poId },
    include: {
      supplier: { select: { name: true, email: true } },
      product: { select: { name: true, sku: true } },
    },
  });

  if (!po || po.organizationId !== organizationId) {
    throw new Error("Purchase order not found or unauthorized.");
  }
  if (po.status !== "DRAFT") {
    throw new Error("Only DRAFT purchase orders can be approved.");
  }

  // Update status to SENT
  await prisma.purchaseOrder.update({
    where: { id: poId },
    data: { status: "SENT" },
  });

  // Dispatch email via Resend
  if (po.emailBodyDraft && po.supplier.email) {
    try {
      await resend.emails.send({
        from: "SwiftStock Procurement <onboarding@resend.dev>",
        to: po.supplier.email,
        subject: `Purchase Order: ${po.product.name} (SKU: ${po.product.sku})`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background-color: #6c47ff; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">SwiftStock Purchase Order</h1>
            </div>
            <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
              <pre style="white-space: pre-wrap; font-family: sans-serif; line-height: 1.6; color: #374151;">${po.emailBodyDraft}</pre>
            </div>
            <p style="text-align: center; color: #9ca3af; font-size: 12px; margin-top: 20px;">
              Automated purchase order from SwiftStock Inventory Management System.
            </p>
          </div>
        `,
      });
    } catch (err) {
      console.error("[Procurement] Failed to send PO email:", err);
    }
  }

  revalidateTag(`procurement-${organizationId}`, "default" as any);
  revalidatePath("/dashboard/procurement");
  return { success: true, message: "Purchase order approved and sent to supplier." };
}

/**
 * Update PO status (FULFILLED or CANCELLED). Admin only.
 */
export async function updatePurchaseOrderStatus(id: string, status: string) {
  const validated = updatePOStatusSchema.parse({ id, status });

  const { userId, orgRole, orgId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  if (orgId && orgRole !== "org:admin") {
    throw new Error("Only administrators can update purchase orders.");
  }

  const organizationId = await getAuthorizedOrgId();

  const po = await prisma.purchaseOrder.findUnique({
    where: { id: validated.id },
  });
  if (!po || po.organizationId !== organizationId) {
    throw new Error("Purchase order not found or unauthorized.");
  }

  // Validate legal status transitions
  if (validated.status === "FULFILLED" && po.status !== "SENT") {
    throw new Error("Only SENT purchase orders can be marked as FULFILLED.");
  }
  if (
    validated.status === "CANCELLED" &&
    po.status !== "DRAFT" &&
    po.status !== "SENT"
  ) {
    throw new Error("Only DRAFT or SENT purchase orders can be cancelled.");
  }

  await prisma.purchaseOrder.update({
    where: { id: validated.id },
    data: { status: validated.status },
  });

  revalidateTag(`procurement-${organizationId}`, "default" as any);
  revalidatePath("/dashboard/procurement");
  return { success: true };
}

/**
 * Trigger an AI demand forecast for a specific product (Admin only).
 * Returns the AI's analysis directly.
 */
export async function triggerManualForecast(productId: string) {
  const validatedId = entityIdSchema.parse(productId);

  const { userId, orgRole, orgId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  if (orgId && orgRole !== "org:admin") {
    throw new Error("Only administrators can trigger AI forecasts.");
  }

  const organizationId = await getAuthorizedOrgId();

  const product = await prisma.product.findUnique({
    where: { id: validatedId },
    select: {
      id: true,
      name: true,
      sku: true,
      quantity: true,
      dynamicThreshold: true,
      organizationId: true,
    },
  });
  if (!product || product.organizationId !== organizationId) {
    throw new Error("Product not found or unauthorized.");
  }

  // Fetch 30-day transaction history
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const transactions = await prisma.stockTransaction.findMany({
    where: {
      productId: validatedId,
      createdAt: { gte: thirtyDaysAgo },
    },
    orderBy: { createdAt: "asc" },
  });

  // Calculate velocity metrics
  const dailyData = calculateDailyMetrics(transactions);
  const totalSold = transactions
    .filter((t) => t.type === "OUT")
    .reduce((sum, t) => sum + t.quantity, 0);
  const avgDailyConsumption = totalSold / 30;

  // Call LLM
  const result = await callDemandForecast(
    product.name,
    product.sku,
    product.quantity,
    product.dynamicThreshold,
    dailyData,
    totalSold,
    avgDailyConsumption,
  );

  if (!result) {
    return { success: false, error: "AI forecast failed. Please try again." };
  }

  // Update product and create log
  const previousThreshold = product.dynamicThreshold;
  await prisma.product.update({
    where: { id: validatedId },
    data: { dynamicThreshold: result.suggestedThreshold },
  });

  await prisma.aIPredictionLog.create({
    data: {
      productId: validatedId,
      previousLimit: previousThreshold,
      newLimit: result.suggestedThreshold,
      reasoning: result.reasoning,
    },
  });

  revalidateTag(`inventory-${organizationId}`, "default" as any);
  return {
    success: true,
    previousThreshold,
    newThreshold: result.suggestedThreshold,
    reasoning: result.reasoning,
    confidence: result.confidence,
  };
}

// ================================
// AI Helper Functions
// ================================

interface DailyMetric {
  date: string;
  added: number;
  removed: number;
}

function calculateDailyMetrics(
  transactions: Array<{
    type: string;
    quantity: number;
    createdAt: Date;
  }>,
): DailyMetric[] {
  const dailyMap: Record<string, { added: number; removed: number }> = {};

  for (const tx of transactions) {
    const dateKey = tx.createdAt.toISOString().split("T")[0];
    if (!dailyMap[dateKey]) {
      dailyMap[dateKey] = { added: 0, removed: 0 };
    }
    if (tx.type === "IN") {
      dailyMap[dateKey].added += tx.quantity;
    } else {
      dailyMap[dateKey].removed += tx.quantity;
    }
  }

  return Object.entries(dailyMap)
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

async function callDemandForecast(
  productName: string,
  sku: string,
  currentQty: number,
  currentThreshold: number,
  dailyData: DailyMetric[],
  totalSold: number,
  avgDailyConsumption: number,
): Promise<{
  suggestedThreshold: number;
  reasoning: string;
  confidence: string;
} | null> {
  try {
    const client = getLLMClient();

    const userMessage = JSON.stringify({
      product: { name: productName, sku, currentStock: currentQty },
      currentThreshold,
      transactionHistory: dailyData,
      metrics: {
        totalUnitsSold30d: totalSold,
        avgDailyConsumption: Math.round(avgDailyConsumption * 100) / 100,
        activeTradingDays: dailyData.length,
      },
    });

    const response = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: "system", content: DEMAND_FORECAST_SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 500,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content);

    // Validate the response
    if (
      typeof parsed.suggestedThreshold !== "number" ||
      parsed.suggestedThreshold < 1 ||
      !Number.isInteger(parsed.suggestedThreshold)
    ) {
      console.error("[AI] Invalid suggestedThreshold:", parsed);
      return null;
    }

    return {
      suggestedThreshold: parsed.suggestedThreshold,
      reasoning: parsed.reasoning || "No reasoning provided.",
      confidence: parsed.confidence || "MEDIUM",
    };
  } catch (err) {
    console.error("[AI] Demand forecast LLM call failed:", err);
    return null;
  }
}

export async function generatePOEmailDraft(
  supplierName: string,
  productName: string,
  productSku: string,
  productDescription: string,
  currentStock: number,
  dynamicThreshold: number,
  orderQuantity: number,
): Promise<string | null> {
  try {
    const client = getLLMClient();

    const userMessage = JSON.stringify({
      supplier: { name: supplierName },
      product: {
        name: productName,
        sku: productSku,
        description: productDescription,
      },
      currentStock,
      dynamicThreshold,
      orderQuantity,
    });

    const response = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: "system", content: PO_EMAIL_DRAFT_SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      response_format: { type: "json_object" },
      temperature: 0.5,
      max_tokens: 800,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content);
    return parsed.emailBody || null;
  } catch (err) {
    console.error("[AI] PO email draft generation failed:", err);
    return null;
  }
}
