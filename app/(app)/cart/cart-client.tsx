"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getCartSubtotal, hydrateCartItems } from "@/lib/cart";
import { useCartStore } from "@/lib/cart-store";
import {
  createCheckout,
  createStripeCheckoutSession,
  previewCheckout,
  type CheckoutPreviewResponse,
  type CheckoutRequest,
} from "@/lib/checkout";
import { formatMoney } from "@/lib/format";
import { lookupProducts, type ProductLookupItem } from "@/lib/products";

type CheckoutFormState = {
  customer_email: string;
  full_name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

const initialFormState: CheckoutFormState = {
  customer_email: "",
  full_name: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "GB",
};

export default function CartClient() {
  const { items, updateQuantity, removeItem, clearCart } = useCartStore();

  const [products, setProducts] = useState<ProductLookupItem[]>([]);
  const [form, setForm] = useState<CheckoutFormState>(initialFormState);
  const [couponCode, setCouponCode] = useState("");
  const [preview, setPreview] = useState<CheckoutPreviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const productIds = items.map((item) => item.product_id);

    if (productIds.length === 0) {
      return;
    }

    Promise.resolve()
      .then(() => {
        if (mounted) setIsLoading(true);
        return lookupProducts(productIds);
      })
      .then((data) => {
        if (mounted) setProducts(data);
      })
      .catch((error) => {
        if (mounted) {
          setProducts([]);
          setMessage(
            error instanceof Error ? error.message : "Cart refresh failed."
          );
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [items]);

  const hydratedItems = useMemo(
    () => hydrateCartItems(items, products),
    [items, products]
  );

  const subtotal = getCartSubtotal(hydratedItems);
  const currency =
    preview?.currency ?? hydratedItems[0]?.product.currency ?? "GBP";

  function updateFormField(field: keyof CheckoutFormState, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
    setPreview(null);
  }

  function handleQuantityChange(productId: string, value: string) {
    const quantity = Number(value);

    if (!Number.isFinite(quantity)) {
      return;
    }

    updateQuantity(productId, Math.max(1, Math.floor(quantity)));
    setPreview(null);
  }

  function validateCheckoutForm() {
    if (items.length === 0) {
      return "Your cart is empty.";
    }

    if (hydratedItems.length !== items.length) {
      return "Some cart items are no longer available.";
    }

    if (!form.customer_email.trim() || !form.customer_email.includes("@")) {
      return "Enter a valid email address.";
    }

    if (!form.full_name.trim()) return "Enter a shipping name.";
    if (!form.line1.trim()) return "Enter address line 1.";
    if (!form.city.trim()) return "Enter a city.";
    if (!form.postal_code.trim()) return "Enter a postal code.";

    if (form.country.trim().length !== 2) {
      return "Country must be a 2-letter code.";
    }

    if (items.some((item) => item.quantity <= 0)) {
      return "Cart quantities must be greater than zero.";
    }

    return null;
  }

  function buildCheckoutRequest(): CheckoutRequest {
    return {
      items,
      coupon_code: couponCode.trim() || null,
      customer_email: form.customer_email.trim(),
      shipping_address: {
        full_name: form.full_name.trim(),
        line1: form.line1.trim(),
        line2: form.line2.trim() || null,
        city: form.city.trim(),
        state: form.state.trim() || null,
        postal_code: form.postal_code.trim(),
        country: form.country.trim().toUpperCase(),
      },
    };
  }

  async function handlePreview() {
    const validationError = validateCheckoutForm();

    if (validationError) {
      setMessage(validationError);
      return;
    }

    setIsPreviewing(true);
    setMessage(null);

    try {
      const result = await previewCheckout(buildCheckoutRequest());
      setPreview(result);
    } catch (error) {
      setPreview(null);
      setMessage(error instanceof Error ? error.message : "Preview failed.");
    } finally {
      setIsPreviewing(false);
    }
  }

  async function handleCheckout() {
    const validationError = validateCheckoutForm();

    if (validationError) {
      setMessage(validationError);
      return;
    }

    setIsCheckingOut(true);
    setMessage(null);

    const request = buildCheckoutRequest();

    try {
      await previewCheckout(request);
      const result = await createCheckout(request);
      const stripeSession = await createStripeCheckoutSession(result.order_id);

      window.sessionStorage.setItem(
        "storepilot-last-order",
        JSON.stringify({
          order_number: result.order_number,
          customer_email: form.customer_email.trim(),
        })
      );

      clearCart();

      window.location.href = stripeSession.checkout_url;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Checkout failed.");
    } finally {
      setIsCheckingOut(false);
    }
  }

  if (isLoading) {
    return <p className="text-slate-600">Loading cart...</p>;
  }

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-slate-900">
          Cart and checkout
        </h1>
        <p className="max-w-2xl text-slate-600">
          Review your items, enter shipping details, preview server-confirmed
          totals, then pay with Stripe. No login required.
        </p>
      </div>

      {hydratedItems.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-4">
            <p className="text-slate-600">Your cart is empty.</p>
            <Link
              href="/products"
              className="inline-flex rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              Shop products
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <div className="space-y-4">
              {hydratedItems.map((item) => (
                <article
                  key={item.product_id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-slate-500">
                        SKU: {item.product.sku}
                      </p>
                      <h2 className="text-lg font-semibold text-slate-900">
                        {item.product.name}
                      </h2>
                      <p className="text-sm text-slate-600">
                        {formatMoney(item.product.price, item.product.currency)}{" "}
                        / {item.product.unit}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        removeItem(item.product_id);
                        setPreview(null);
                      }}
                      className="text-sm font-medium text-slate-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-4">
                    <input
                      type="number"
                      min="1"
                      max={item.product.stock_quantity}
                      value={item.quantity}
                      onChange={(event) =>
                        handleQuantityChange(
                          item.product_id,
                          event.target.value
                        )
                      }
                      className="w-24 rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />

                    <p className="font-semibold text-slate-900">
                      {formatMoney(item.line_total, item.product.currency)}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">
                Shipping details
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <input
                  type="email"
                  placeholder="Email"
                  value={form.customer_email}
                  onChange={(event) =>
                    updateFormField("customer_email", event.target.value)
                  }
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Full name"
                  value={form.full_name}
                  onChange={(event) =>
                    updateFormField("full_name", event.target.value)
                  }
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Address line 1"
                  value={form.line1}
                  onChange={(event) =>
                    updateFormField("line1", event.target.value)
                  }
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Address line 2 optional"
                  value={form.line2}
                  onChange={(event) =>
                    updateFormField("line2", event.target.value)
                  }
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="City"
                  value={form.city}
                  onChange={(event) =>
                    updateFormField("city", event.target.value)
                  }
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="State optional"
                  value={form.state}
                  onChange={(event) =>
                    updateFormField("state", event.target.value)
                  }
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Postal code"
                  value={form.postal_code}
                  onChange={(event) =>
                    updateFormField("postal_code", event.target.value)
                  }
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Country code"
                  maxLength={2}
                  value={form.country}
                  onChange={(event) =>
                    updateFormField("country", event.target.value.toUpperCase())
                  }
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm uppercase"
                />
              </div>
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Cart subtotal</span>
              <span className="font-semibold text-slate-900">
                {formatMoney(subtotal, currency)}
              </span>
            </div>

            <div className="mt-5">
              <label
                htmlFor="coupon-code"
                className="text-sm font-medium text-slate-700"
              >
                Coupon code
              </label>
              <input
                id="coupon-code"
                type="text"
                value={couponCode}
                onChange={(event) => {
                  setCouponCode(event.target.value);
                  setPreview(null);
                }}
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm uppercase"
              />
            </div>

            <button
              type="button"
              disabled={isPreviewing || isCheckingOut}
              onClick={handlePreview}
              className="mt-6 w-full rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              {isPreviewing ? "Refreshing totals..." : "Preview totals"}
            </button>

            {preview ? (
              <div className="mt-6 space-y-3 border-t border-slate-200 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subtotal</span>
                  <span>{formatMoney(preview.subtotal, preview.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Discount</span>
                  <span>
                    -{formatMoney(preview.discount_total, preview.currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Shipping</span>
                  <span>
                    {formatMoney(preview.shipping_total, preview.currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Tax</span>
                  <span>
                    {formatMoney(preview.tax_total, preview.currency)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
                  <span>Total</span>
                  <span>
                    {formatMoney(preview.grand_total, preview.currency)}
                  </span>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              disabled={isCheckingOut || isPreviewing || items.length === 0}
              onClick={handleCheckout}
              className="mt-6 w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isCheckingOut ? "Redirecting to payment..." : "Pay with Stripe"}
            </button>

            {message ? (
              <p className="mt-4 text-sm text-slate-600">{message}</p>
            ) : null}
          </aside>
        </div>
      )}
    </section>
  );
}
