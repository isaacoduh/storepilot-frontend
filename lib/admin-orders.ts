import { apiGet, apiPatch } from "@/lib/api";
import type { AdminList } from "@/lib/admin-products";

export type AdminOrderItem = {
  product_id: string | null;
  product_name: string;
  product_sku: string;
  product_unit: string;
  quantity: number;
  unit_price: string;
  line_total: string;
};

export type AdminOrder = {
  order_id: string;
  order_number: string;
  status: string;
  payment_status: string;
  customer_email: string;
  customer_name: string | null;
  shipping_address: Record<string, unknown>;
  currency: string;
  subtotal: string;
  discount_total: string;
  shipping_total: string;
  tax_total: string;
  grand_total: string;
  coupon_code: string | null;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  notes: string | null;
  placed_at: string | null;
  created_at: string;
  updated_at: string;
  items: AdminOrderItem[];
};

export function getAdminOrders(params: URLSearchParams) {
  const query = params.toString();
  return apiGet<AdminList<AdminOrder>>(
    query ? `/admin/orders?${query}` : "/admin/orders"
  );
}

export function getAdminOrder(id: string) {
  return apiGet<AdminOrder>(`/admin/orders/${id}`);
}

export function updateAdminOrderStatus(id: string, status: string) {
  return apiPatch<AdminOrder, { status: string }>(
    `/admin/orders/${id}/status`,
    { status }
  );
}
