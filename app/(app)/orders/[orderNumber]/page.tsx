import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { getOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

type OrderPageProps = {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ email?: string }>;
};

export default async function OrderPage({
  params,
  searchParams,
}: OrderPageProps) {
  const { orderNumber } = await params;
  const { email } = await searchParams;

  if (!email) {
    notFound();
  }

  let order;

  try {
    order = await getOrder(orderNumber, email);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
          Order confirmation
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">
          Order {order.order_number}
        </h1>
        <p className="text-slate-600">
          Payment: {order.payment_status} · Order status: {order.status}
        </p>
        <p className="max-w-2xl text-sm text-slate-600">
          A confirmation email is sent after payment is confirmed. Save this
          order number and use the checkout email address to look it up again.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Items</h2>

        <div className="mt-4 divide-y divide-slate-200">
          {order.items.map((item) => (
            <div
              key={`${item.product_id}-${item.product_sku}`}
              className="flex justify-between gap-4 py-4"
            >
              <div>
                <p className="font-medium text-slate-900">
                  {item.product_name}
                </p>
                <p className="text-sm text-slate-500">
                  SKU: {item.product_sku} · Qty: {item.quantity}
                </p>
              </div>
              <p className="font-medium text-slate-900">
                {formatMoney(item.line_total, order.currency)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatMoney(order.subtotal, order.currency)}</span>
          </div>
          <div className="flex justify-between">
            <span>Discount</span>
            <span>-{formatMoney(order.discount_total, order.currency)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{formatMoney(order.shipping_total, order.currency)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{formatMoney(order.tax_total, order.currency)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
            <span>Total</span>
            <span>{formatMoney(order.grand_total, order.currency)}</span>
          </div>
        </div>
      </aside>
    </section>
  );
}
