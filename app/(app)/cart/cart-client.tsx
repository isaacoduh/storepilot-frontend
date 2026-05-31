"use client";
import { useEffect, useMemo, useState } from "react";
import { getCartSubtotal, hydrateCartItems } from "@/lib/cart";
import { useCartStore } from "@/lib/cart-store";
import { createCheckout } from "@/lib/checkout";
import { formatMoney } from "@/lib/format";
import { getProducts, type Product } from "@/lib/products";

export default function CartClient() {
  const { items, updateQuantity, removeItem, clearCart } = useCartStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    getProducts()
      .then((data) => {
        if (mounted) setProducts(data);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const hydratedItems = useMemo(
    () => hydrateCartItems(items, products),
    [items, products]
  );

  const subtotal = getCartSubtotal(hydratedItems);
  const currency = hydratedItems[0]?.product.currency ?? "GBP";

  async function handleCheckout() {
    setIsCheckingOut(true);
    setMessage(null);

    try {
      const result = await createCheckout({
        items,
        coupon_code: null,
        customer_email: "guest@example.com",
        shipping_address: {
          full_name: "Guest customer",
          line1: "10 high street",
          line2: null,
          city: "London",
          state: null,
          postal_code: "SW1A 1AA",
          country: "GB",
        },
      });
      clearCart();
      setMessage(`Order ${result.order_number} created.`);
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
        <h1 className="text-3xl font-semibold text-slate-900">Cart</h1>
        <p className="max-w-2xl text-slate-600">
          Prices and stock are reloaded from the backend before checkout.
        </p>
      </div>
      {hydratedItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-slate-600">Your cart is empty.</div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr-360px]">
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
                      {formatMoney(item.product.price, item.product.currency)} /{" "}
                      {item.product.unit}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.product_id)}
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
                      updateQuantity(
                        item.product_id,
                        Number(event.target.value)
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

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-semibold text-slate-900">
                {formatMoney(subtotal, currency)}
              </span>
            </div>

            <button
              type="button"
              disabled={isCheckingOut || items.length === 0}
              onClick={handleCheckout}
              className="mt-6 w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isCheckingOut ? "Creating order..." : "Create pending order"}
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
