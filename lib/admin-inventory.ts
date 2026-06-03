import { apiGet, apiPost } from "@/lib/api";
import type { AdminList } from "@/lib/admin-products";
import type { Product } from "@/lib/products";

export type InventoryMovement = {
  id: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  order_id: string | null;
  movement_type: string;
  quantity_delta: number;
  stock_after: number;
  reason: string | null;
  created_at: string;
};

export type InventoryAdjustmentPayload = {
  product_id: string;
  quantity_delta: number;
  reason: string;
};

export function getInventoryMovements(params: URLSearchParams) {
  const query = params.toString();
  return apiGet<AdminList<InventoryMovement>>(
    query ? `/admin/inventory/movements?${query}` : "/admin/inventory/movements"
  );
}

export function getLowStockProducts(params: URLSearchParams) {
  const query = params.toString();
  return apiGet<AdminList<Product>>(
    query ? `/admin/inventory/low-stock?${query}` : "/admin/inventory/low-stock"
  );
}

export function createInventoryAdjustment(payload: InventoryAdjustmentPayload) {
  return apiPost<InventoryMovement, InventoryAdjustmentPayload>(
    "/admin/inventory/adjustments",
    payload
  );
}
