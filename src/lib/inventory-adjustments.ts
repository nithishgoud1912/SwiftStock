import type { Prisma } from "@prisma/client";

type Decision = "APPROVED" | "REJECTED";
type AdjustmentStore = Pick<Prisma.TransactionClient, "inventoryAdjustment">;
type StockStore = Pick<Prisma.TransactionClient, "product">;

/** A single conditional write prevents competing decisions from both succeeding. */
export async function decidePendingAdjustment(
  tx: AdjustmentStore,
  adjustmentId: string,
  organizationId: string,
  userId: string,
  status: Decision,
) {
  const adjustment = await tx.inventoryAdjustment.findFirst({
    where: { id: adjustmentId, product: { organizationId } },
  });
  if (!adjustment) {
    throw new Error("Adjustment not found in your organization.");
  }

  const decision = await tx.inventoryAdjustment.updateMany({
    where: { id: adjustmentId, status: "PENDING", product: { organizationId } },
    data: { status, approvedById: userId, approvedAt: new Date() },
  });
  if (decision.count !== 1) {
    throw new Error("This adjustment has already been decided.");
  }
  return adjustment;
}

/** Call inside the decision transaction so an invalid removal rolls it back. */
export async function applyApprovedAdjustment(
  tx: StockStore,
  productId: string,
  quantityChange: number,
) {
  // Use the current quantity at write time, not the quantity shown on the approval screen.
  const result = await tx.product.updateMany({
    where: {
      id: productId,
      ...(quantityChange < 0 ? { quantity: { gte: -quantityChange } } : {}),
    },
    data: { quantity: { increment: quantityChange } },
  });
  if (result.count !== 1) {
    throw new Error("Insufficient stock. The adjustment is still pending.");
  }
  return tx.product.findUniqueOrThrow({ where: { id: productId } });
}
