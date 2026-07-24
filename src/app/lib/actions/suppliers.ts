"use server";

import { ratelimit } from "@/lib/ratelimit";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { revalidateTag } from "next/cache";
import { getAuthorizedOrgId } from "@/lib/auth-helpers";
import {
  addSupplierSchema,
  updateSupplierSchema,
  entityIdSchema,
} from "@/lib/validations";

// ================================
// Supplier CRUD — v2.0
// ================================

/**
 * Get all suppliers for the authenticated organization.
 * Includes count of linked products per supplier.
 */
export async function getSuppliers() {
  const organizationId = await getAuthorizedOrgId();

  const suppliers = await prisma.supplier.findMany({
    where: { organizationId },
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { products: true, purchaseOrders: true },
      },
    },
  });

  return suppliers;
}

/**
 * Create a new supplier profile.
 * Admin only in organization context.
 */
export async function addSupplier(data: {
  name: string;
  email: string;
  phone?: string;
}) {
  const validated = addSupplierSchema.parse(data);

  const { userId, orgRole, orgId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // Admin check for org context
  if (orgId && orgRole !== "org:admin") {
    throw new Error("Only administrators can manage suppliers.");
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

  const supplier = await prisma.supplier.create({
    data: {
      organizationId,
      name: validated.name,
      email: validated.email,
      phone: validated.phone || null,
    },
  });

  revalidateTag(`suppliers-${organizationId}`, "default" as any);
  return { success: true, supplier };
}

/**
 * Update an existing supplier's details.
 * Admin only.
 */
export async function updateSupplier(
  id: string,
  data: { name: string; email: string; phone?: string },
) {
  const supplierId = entityIdSchema.parse(id);
  const validated = updateSupplierSchema.parse(data);

  const { userId, orgRole, orgId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (orgId && orgRole !== "org:admin") {
    throw new Error("Only administrators can manage suppliers.");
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

  // Cross-tenant check
  const existing = await prisma.supplier.findUnique({
    where: { id: supplierId },
  });
  if (!existing || existing.organizationId !== organizationId) {
    throw new Error("Supplier not found or unauthorized.");
  }

  const supplier = await prisma.supplier.update({
    where: { id: supplierId },
    data: {
      name: validated.name,
      email: validated.email,
      phone: validated.phone || null,
    },
  });

  revalidateTag(`suppliers-${organizationId}`, "default" as any);
  return { success: true, supplier };
}

/**
 * Delete a supplier profile.
 * Products linked to this supplier will have supplierId set to null (onDelete: SetNull).
 * Admin only.
 */
export async function deleteSupplier(id: string) {
  const supplierId = entityIdSchema.parse(id);

  const { userId, orgRole, orgId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (orgId && orgRole !== "org:admin") {
    throw new Error("Only administrators can manage suppliers.");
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

  const existing = await prisma.supplier.findUnique({
    where: { id: supplierId },
  });
  if (!existing || existing.organizationId !== organizationId) {
    throw new Error("Supplier not found or unauthorized.");
  }

  await prisma.supplier.delete({ where: { id: supplierId } });

  revalidateTag(`suppliers-${organizationId}`, "default" as any);
  revalidateTag(`inventory-${organizationId}`, "default" as any);
  return { success: true };
}

/**
 * Link or unlink a supplier to a product.
 * Admin only.
 */
export async function linkSupplierToProduct(
  productId: string,
  supplierId: string | null,
) {
  const { userId, orgRole, orgId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (orgId && orgRole !== "org:admin") {
    throw new Error("Only administrators can link suppliers.");
  }

  const organizationId = await getAuthorizedOrgId();

  // Verify product belongs to org
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { organizationId: true },
  });
  if (!product || product.organizationId !== organizationId) {
    throw new Error("Product not found or unauthorized.");
  }

  // Verify supplier belongs to org (if linking)
  if (supplierId) {
    const supplier = await prisma.supplier.findUnique({
      where: { id: supplierId },
      select: { organizationId: true },
    });
    if (!supplier || supplier.organizationId !== organizationId) {
      throw new Error("Supplier not found or unauthorized.");
    }
  }

  await prisma.product.update({
    where: { id: productId },
    data: { supplierId },
  });

  revalidateTag(`inventory-${organizationId}`, "default" as any);
  return { success: true };
}
