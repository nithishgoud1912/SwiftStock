import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getLLMClient, DEFAULT_MODEL } from "@/lib/ai/llm-client";
import { DEMAND_FORECAST_SYSTEM_PROMPT } from "@/lib/ai/prompts";

/**
 * GET /api/cron/ai-forecast
 *
 * Daily AI Demand Forecasting Cron Job (v2.0)
 * Authenticated via CRON_SECRET bearer token.
 *
 * For each organization, analyzes 30-day transaction velocity per product
 * and updates the dynamicThreshold using Groq LLM predictions.
 */
export async function GET(request: Request) {
  // 1. Authenticate the cron request
  const authHeader = request.headers.get("authorization");
  if (
    process.env.NODE_ENV !== "development" &&
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // 2. Get all organizations
    const organizations = await prisma.organization.findMany({
      select: { id: true, name: true },
    });

    let totalProductsAnalyzed = 0;
    let totalUpdated = 0;
    let totalErrors = 0;

    for (const org of organizations) {
      // 3. Get all products with recent transactions for this org
      const products = await prisma.product.findMany({
        where: { organizationId: org.id },
        select: {
          id: true,
          name: true,
          sku: true,
          quantity: true,
          dynamicThreshold: true,
          transactions: {
            where: { createdAt: { gte: thirtyDaysAgo } },
            select: { type: true, quantity: true, createdAt: true },
            orderBy: { createdAt: "asc" },
          },
        },
      });

      for (const product of products) {
        // Skip products with no recent transactions
        if (product.transactions.length === 0) continue;

        totalProductsAnalyzed++;

        try {
          // 4. Calculate daily metrics
          const dailyData = calculateDailyMetrics(product.transactions);
          const totalSold = product.transactions
            .filter((t) => t.type === "OUT")
            .reduce((sum, t) => sum + t.quantity, 0);
          const avgDailyConsumption = totalSold / 30;

          // 5. Call LLM for demand forecast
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
            totalErrors++;
            continue;
          }

          // 6. Update product and create prediction log
          const previousThreshold = product.dynamicThreshold;

          // Only update if threshold actually changed
          if (result.suggestedThreshold !== previousThreshold) {
            await prisma.product.update({
              where: { id: product.id },
              data: { dynamicThreshold: result.suggestedThreshold },
            });

            await prisma.aIPredictionLog.create({
              data: {
                productId: product.id,
                previousLimit: previousThreshold,
                newLimit: result.suggestedThreshold,
                reasoning: result.reasoning,
              },
            });

            totalUpdated++;
            console.log(
              `[AI Forecast] ${product.name} (${product.sku}): ${previousThreshold} → ${result.suggestedThreshold} | ${result.confidence}`,
            );
          }
        } catch (err) {
          totalErrors++;
          console.error(
            `[AI Forecast] Failed for product ${product.name}:`,
            err,
          );
          // Continue to next product — don't let one failure block others
        }
      }
    }

    return NextResponse.json({
      success: true,
      summary: {
        organizationsScanned: organizations.length,
        productsAnalyzed: totalProductsAnalyzed,
        thresholdsUpdated: totalUpdated,
        errors: totalErrors,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("[AI Forecast] Cron job failed:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 },
    );
  }
}

// ================================
// Helper Functions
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

    if (
      typeof parsed.suggestedThreshold !== "number" ||
      parsed.suggestedThreshold < 1 ||
      !Number.isInteger(parsed.suggestedThreshold)
    ) {
      console.error("[AI Forecast] Invalid LLM response:", parsed);
      return null;
    }

    return {
      suggestedThreshold: parsed.suggestedThreshold,
      reasoning: parsed.reasoning || "No reasoning provided.",
      confidence: parsed.confidence || "MEDIUM",
    };
  } catch (err) {
    console.error("[AI Forecast] LLM call failed:", err);
    return null;
  }
}
