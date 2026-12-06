import assert from "node:assert/strict";
import test from "node:test";
import Papa from "papaparse";
import { buildInventoryCsv } from "../src/lib/inventory-csv";

test("a SwiftStock inventory export parses with the same header and row widths", () => {
  const csv = buildInventoryCsv([{
    name: "TOTALS",
    sku: 'BOX-"A"',
    category: { name: 'Packaging, "Premium"' },
    quantity: 2,
    lowStockThreshold: 1,
    costPrice: 3,
    sellingPrice: 10,
  }]);
  const { errors, data } = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true });
  assert.deepEqual(errors, []);
  assert.deepEqual(data[0], {
    "Product Name": "TOTALS", SKU: 'BOX-"A"', Category: 'Packaging, "Premium"',
    Quantity: "2", "Low Stock Threshold": "1", "Cost Price": "3", "Selling Price": "10",
  });
  assert.equal(data[1].SKU, "");
  assert.equal(data[1]["Selling Price"], "20");
});
