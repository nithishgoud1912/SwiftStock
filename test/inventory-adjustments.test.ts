import assert from "node:assert/strict";
import test from "node:test";
import {
  applyApprovedAdjustment,
  decidePendingAdjustment,
} from "../src/lib/inventory-adjustments";

type DecisionStore = Parameters<typeof decidePendingAdjustment>[0];
type StockStore = Parameters<typeof applyApprovedAdjustment>[0];

function decisions() {
  let status = "PENDING";
  const tx = {
    inventoryAdjustment: {
      findFirst: async ({ where }: { where: { id: string; product: { organizationId: string } } }) =>
        where.id === "adjustment" && where.product.organizationId === "org"
          ? { id: "adjustment", productId: "product", status }
          : null,
      updateMany: async ({ where, data }: {
        where: { id: string; status: string; product: { organizationId: string } };
        data: { status: string };
      }) => {
        if (where.id !== "adjustment" || where.product.organizationId !== "org" || where.status !== status) {
          return { count: 0 };
        }
        status = data.status;
        return { count: 1 };
      },
    },
  } as unknown as DecisionStore;
  return { tx, getStatus: () => status };
}

function stock() {
  let quantity = 3;
  const tx = {
    product: {
      updateMany: async ({ where, data }: {
        where: { id: string; quantity?: { gte: number } };
        data: { quantity: { increment: number } };
      }) => {
        if (where.id !== "product" || quantity < (where.quantity?.gte ?? 0)) {
          return { count: 0 };
        }
        quantity += data.quantity.increment;
        return { count: 1 };
      },
      findUniqueOrThrow: async () => ({ id: "product", quantity }),
    },
  } as unknown as StockStore;
  return { tx, getQuantity: () => quantity };
}

test("an adjustment is decided only once, even when two decisions overlap", async () => {
  const { tx, getStatus } = decisions();
  const results = await Promise.allSettled([
    decidePendingAdjustment(tx, "adjustment", "org", "manager-1", "APPROVED"),
    decidePendingAdjustment(tx, "adjustment", "org", "manager-2", "REJECTED"),
  ]);
  assert.deepEqual(results.map((result) => result.status), ["fulfilled", "rejected"]);
  assert.equal(getStatus(), "APPROVED");
});

test("a normal decision cannot change an adjustment in a different organization", async () => {
  const { tx, getStatus } = decisions();
  await assert.rejects(
    decidePendingAdjustment(tx, "adjustment", "other-org", "manager", "REJECTED"),
    /not found/,
  );
  assert.equal(getStatus(), "PENDING");
});

test("stock out cannot exceed the current amount; an exact removal reaches zero", async () => {
  const { tx, getQuantity } = stock();
  await assert.rejects(applyApprovedAdjustment(tx, "product", -4), /Insufficient stock/);
  assert.equal(getQuantity(), 3);
  assert.equal((await applyApprovedAdjustment(tx, "product", -3)).quantity, 0);
  assert.equal((await applyApprovedAdjustment(tx, "product", 2)).quantity, 2);
});
