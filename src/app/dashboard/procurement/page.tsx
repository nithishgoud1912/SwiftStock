import type { Metadata } from "next";
import { getPurchaseOrders } from "@/app/lib/actions/procurement";
import ProcurementClient from "@/components/dashboard/procurement/ProcurementClient";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Procurement | SwiftStock",
  description:
    "AI-powered purchase order management and supplier procurement.",
};

export default async function ProcurementPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const data = await getPurchaseOrders();

  return (
    <div className="p-6 space-y-6">
      <header>
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Procurement
          </h1>
          <span className="px-2 py-0.5 text-xs font-semibold bg-gradient-to-r from-[#6c47ff] to-[#a855f7] text-white rounded-full">
            AI
          </span>
        </div>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          AI-generated and manual purchase orders for your supply chain.
        </p>
      </header>
      <ProcurementClient initialData={data as any} />
    </div>
  );
}
