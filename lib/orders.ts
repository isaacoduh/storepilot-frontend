import { apiGet } from "@/lib/api";
import type { CheckoutItemResponse } from "@/lib/checkout";

export type OrderResponse = {
  order_id: string;
  order_number: string;
  status: string;
  payment_status: string;
  customer_email: string;
  shipping_address: Record<string, unknown>;
  currency: string;
  subtotal: string;
  discount_total: string;
  shipping_total: string;
  tax_total: string;
  grand_total: string;
  items: CheckoutItemResponse[];
};

export function getOrder(orderNumber: string, email: string) {
  const params = new URLSearchParams({ email });
  return apiGet<OrderResponse>(`/orders/${orderNumber}?${params.toString()}`);
}
