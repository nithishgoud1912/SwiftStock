"use client";

import { useState } from "react";
import {
  approvePurchaseOrder,
  updatePurchaseOrderStatus,
} from "@/app/lib/actions/procurement";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import {
  FileText,
  Send,
  CheckCircle2,
  XCircle,
  Bot,
  User,
  ChevronDown,
  ChevronUp,
  Clock,
  Package,
} from "lucide-react";

interface PurchaseOrder {
  id: string;
  quantity: number;
  status: string;
  generatedBy: string;
  emailBodyDraft: string | null;
  createdAt: string;
  product: { id: string; name: string; sku: string; quantity: number };
  supplier: { id: string; name: string; email: string };
}

const STATUS_STYLES: Record<string, string> = {
  DRAFT:
    "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/20",
  SENT: "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/20",
  FULFILLED:
    "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/20",
  CANCELLED:
    "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 border-red-200 dark:border-red-500/20",
};

export default function ProcurementClient({
  initialData,
}: {
  initialData: { purchaseOrders: PurchaseOrder[]; nextCursor?: string };
}) {
  const router = useRouter();
  const [orders] = useState(initialData.purchaseOrders);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [genFilter, setGenFilter] = useState("ALL");
  const [isActing, setIsActing] = useState<string | null>(null);

  const filteredOrders = orders.filter((po) => {
    if (statusFilter !== "ALL" && po.status !== statusFilter) return false;
    if (genFilter !== "ALL" && po.generatedBy !== genFilter) return false;
    return true;
  });

  const handleApprove = async (id: string) => {
    setIsActing(id);
    try {
      await approvePurchaseOrder(id);
      toast.success("Purchase order approved & email sent!");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to approve PO.");
    } finally {
      setIsActing(null);
    }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    setIsActing(id);
    try {
      await updatePurchaseOrderStatus(id, status);
      toast.success(
        `Purchase order ${status === "FULFILLED" ? "marked as fulfilled" : "cancelled"}.`,
      );
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to update PO.");
    } finally {
      setIsActing(null);
    }
  };

  return (
    <>
      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-3">
        <div className="flex rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-800">
          {["ALL", "DRAFT", "SENT", "FULFILLED", "CANCELLED"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 text-xs font-medium transition-colors ${
                statusFilter === s
                  ? "bg-[#6c47ff] text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              {s === "ALL" ? "All Status" : s}
            </button>
          ))}
        </div>
        <div className="flex rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-800">
          {["ALL", "AI", "MANUAL"].map((g) => (
            <button
              key={g}
              onClick={() => setGenFilter(g)}
              className={`px-3 py-2 text-xs font-medium transition-colors flex items-center gap-1 ${
                genFilter === g
                  ? "bg-[#6c47ff] text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              {g === "AI" && <Bot size={12} />}
              {g === "MANUAL" && <User size={12} />}
              {g === "ALL" ? "All Sources" : g}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col items-center justify-center py-16 text-gray-500 dark:text-gray-400">
            <FileText size={48} className="mb-4 opacity-30" />
            <p className="text-lg font-medium">No purchase orders</p>
            <p className="text-sm mt-1">
              POs will appear here when AI detects low stock or you create them
              manually.
            </p>
          </div>
        ) : (
          filteredOrders.map((po) => (
            <div
              key={po.id}
              className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden"
            >
              {/* Main Row */}
              <div className="flex items-center justify-between px-6 py-4 gap-4">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  {/* Generated By Icon */}
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      po.generatedBy === "AI"
                        ? "bg-gradient-to-br from-[#6c47ff]/20 to-purple-500/20"
                        : "bg-gray-100 dark:bg-gray-700"
                    }`}
                  >
                    {po.generatedBy === "AI" ? (
                      <Bot size={16} className="text-[#6c47ff]" />
                    ) : (
                      <User size={16} className="text-gray-500" />
                    )}
                  </div>

                  {/* Product + Supplier Info */}
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white text-sm truncate">
                      {po.product.name}{" "}
                      <span className="text-gray-400 font-normal">
                        ({po.product.sku})
                      </span>
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      → {po.supplier.name} · {po.quantity} units
                    </p>
                  </div>
                </div>

                {/* Status + Actions */}
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg border ${STATUS_STYLES[po.status] || ""}`}
                  >
                    {po.status}
                  </span>

                  {po.status === "DRAFT" && (
                    <button
                      onClick={() => handleApprove(po.id)}
                      disabled={isActing === po.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                    >
                      <Send size={12} />
                      Approve & Send
                    </button>
                  )}

                  {po.status === "SENT" && (
                    <button
                      onClick={() =>
                        handleStatusUpdate(po.id, "FULFILLED")
                      }
                      disabled={isActing === po.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                    >
                      <CheckCircle2 size={12} />
                      Fulfilled
                    </button>
                  )}

                  {(po.status === "DRAFT" || po.status === "SENT") && (
                    <button
                      onClick={() =>
                        handleStatusUpdate(po.id, "CANCELLED")
                      }
                      disabled={isActing === po.id}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-gray-400 hover:text-red-600 transition-colors disabled:opacity-50"
                      title="Cancel PO"
                    >
                      <XCircle size={16} />
                    </button>
                  )}

                  {/* Expand Toggle */}
                  {po.emailBodyDraft && (
                    <button
                      onClick={() =>
                        setExpandedId(
                          expandedId === po.id ? null : po.id,
                        )
                      }
                      className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 transition-colors"
                    >
                      {expandedId === po.id ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Date + Meta */}
              <div className="px-6 pb-3 flex items-center gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Clock size={10} />
                  {new Date(po.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span className="flex items-center gap-1">
                  <Package size={10} />
                  Current stock: {po.product.quantity}
                </span>
              </div>

              {/* Expanded Email Draft Preview */}
              {expandedId === po.id && po.emailBodyDraft && (
                <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 px-6 py-4">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                    <Bot size={12} className="text-[#6c47ff]" />
                    AI-Generated Email Draft
                  </p>
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300 leading-relaxed font-sans">
                    {po.emailBodyDraft}
                  </pre>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
}
