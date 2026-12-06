import Papa from "papaparse";

type InventoryCsvProduct = {
  name: string;
  sku: string;
  category?: { name: string } | null;
  quantity: number;
  lowStockThreshold: number;
  costPrice: number;
  sellingPrice: number;
};

export function buildInventoryCsv(products: readonly InventoryCsvProduct[]) {
  const fields = [
    "Product Name",
    "SKU",
    "Category",
    "Quantity",
    "Low Stock Threshold",
    "Cost Price",
    "Selling Price",
  ];
  const rows = products.map((product) => [
    product.name,
    product.sku,
    product.category?.name || "Uncategorized",
    product.quantity,
    product.lowStockThreshold,
    product.costPrice,
    product.sellingPrice,
  ]);
  const totals = products.reduce(
    (sum, product) => ({
      quantity: sum.quantity + product.quantity,
      cost: sum.cost + Number(product.costPrice) * product.quantity,
      selling: sum.selling + Number(product.sellingPrice) * product.quantity,
    }),
    { quantity: 0, cost: 0, selling: 0 },
  );

  // Keep the summary row the same width as the header for re-import.
  rows.push(["TOTALS", "", "", totals.quantity, "", totals.cost, totals.selling]);
  return Papa.unparse({ fields, data: rows });
}
