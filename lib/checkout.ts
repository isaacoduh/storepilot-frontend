import { apiPost } from "@/lib/api";
import type { CartItem } from "@/lib/cart-types";

export type CheckoutShippingAddress = {
  full_name: string;
  line1: string;
  line2?: string | null;
  city: string;
  state?: string | null;
  postal_code: string;
  country: string;
};

export type CheckoutRequest = {
  items: CartItem[];
  coupon_code?: string | null;
  customer_email: string;
  shipping_address: CheckoutShippingAddress;
};

export type CheckoutResponse = {
  order_id: string;
  order_number: string;
  status: string;
  payment_status: string;
  currency: string;
  subtotal: string;
  discount_total: string;
  shipping_total: string;
  tax_total: string;
  grand_total: string;
};

export function createCheckout(request: CheckoutRequest) {
  return apiPost<CheckoutResponse, CheckoutRequest>("/checkout", request);
}
