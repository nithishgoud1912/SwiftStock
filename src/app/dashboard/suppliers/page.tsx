import type { Metadata } from "next";
import { getSuppliers } from "@/app/lib/actions/suppliers";
import SuppliersClient from "@/components/dashboard/suppliers/SuppliersClient";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Suppliers | SwiftStock",
  description: "Manage your supplier profiles for automated procurement.",
};

export default async function SuppliersPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const suppliers = await getSuppliers();

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Suppliers
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Manage supplier profiles for AI-powered procurement.
        </p>
      </header>
      <SuppliersClient initialSuppliers={suppliers as any} />
    </div>
  );
}
