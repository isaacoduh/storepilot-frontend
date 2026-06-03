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

export type CheckoutResponse = CheckoutPreviewResponse & {
  order_id: string;
  order_number: string;
  status: string;
  payment_status: string;
};

export type CheckoutItemResponse = {
  product_id: string;
  product_name: string;
  product_sku: string;
  quantity: number;
  unit_price: string;
  line_total: string;
};

export type CheckoutPreviewResponse = {
  currency: string;
  subtotal: string;
  discount_total: string;
  shipping_total: string;
  tax_total: string;
  grand_total: string;
  items: CheckoutItemResponse[];
};

export type StripeCheckoutSessionRequest = {
  order_id: string;
};

export type StripeCheckoutSessionResponse = {
  checkout_url: string;
  stripe_checkout_session_id: string;
};

export function createCheckout(request: CheckoutRequest) {
  return apiPost<CheckoutResponse, CheckoutRequest>("/checkout", request);
}

export function previewCheckout(request: CheckoutRequest) {
  return apiPost<CheckoutPreviewResponse, CheckoutRequest>(
    "/checkout/preview",
    request
  );
}

export function createStripeCheckoutSession(orderId: string) {
  return apiPost<StripeCheckoutSessionResponse, StripeCheckoutSessionRequest>(
    "/checkout/stripe-session",
    { order_id: orderId }
  );
}
