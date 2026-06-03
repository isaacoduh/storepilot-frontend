"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  getAdminOrder,
  updateAdminOrderStatus,
  type AdminOrder,
} from "@/lib/admin-orders";
import { formatMoney } from "@/lib/format";

const transitions: Record<string, string[]> = {
  pending: ["cancelled"],
  confirmed: ["processing"],
  processing: ["shipped"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
  refunded: [],
};

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadOrder() {
      setLoading(true);
      setError(null);

      try {
        const response = await getAdminOrder(params.id);

        if (!ignore) {
          setOrder(response);
          setStatus(response.status);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error ? loadError.message : "Unable to load order"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      ignore = true;
    };
  }, [params.id]);

  const allowedStatuses = useMemo(() => {
    if (!order) {
      return [];
    }

    return [order.status, ...(transitions[order.status] ?? [])];
  }, [order]);

  async function saveStatus() {
    if (!order || status === order.status) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const updated = await updateAdminOrderStatus(order.order_id, status);
      setOrder(updated);
      setStatus(updated.status);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to update order status"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-600">Loading order...</p>;
  }

  if (!order) {
    return (
      <section className="space-y-4">
        <Link
          href="/admin/orders"
          className="text-sm font-medium text-slate-600 underline-offset-2 hover:underline"
        >
          Back to orders
        </Link>
        <p className="text-sm text-red-600">{error ?? "Order not found"}</p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <Link
          href="/admin/orders"
          className="text-sm font-medium text-slate-600 underline-offset-2 hover:underline"
        >
          Back to orders
        </Link>
        <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">
              {order.order_number}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {order.customer_email}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
            >
              {allowedStatuses.map((nextStatus) => (
                <option key={nextStatus} value={nextStatus}>
                  {nextStatus}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={saving || status === order.status}
              onClick={saveStatus}
              className="h-10 rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Update status"}
            </button>
          </div>
        </div>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Summary label="Order status" value={order.status} />
        <Summary label="Payment status" value={order.payment_status} />
        <Summary
          label="Grand total"
          value={formatMoney(order.grand_total, order.currency)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-md border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="font-semibold text-slate-900">Items</h2>
            </div>
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">Qty</th>
                  <th className="px-4 py-3 font-medium">Unit</th>
                  <th className="px-4 py-3 font-medium">Line total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {order.items.map((item) => (
                  <tr key={`${item.product_sku}-${item.product_id ?? "snapshot"}`}>
                    <td className="px-4 py-3 text-slate-900">
                      {item.product_name}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {item.product_sku}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {item.product_unit}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {formatMoney(item.line_total, order.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="rounded-md border border-slate-200 bg-white p-4">
            <h2 className="font-semibold text-slate-900">Totals</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Subtotal" value={formatMoney(order.subtotal, order.currency)} />
              <Row
                label="Discount"
                value={formatMoney(order.discount_total, order.currency)}
              />
              <Row
                label="Shipping"
                value={formatMoney(order.shipping_total, order.currency)}
              />
              <Row label="Tax" value={formatMoney(order.tax_total, order.currency)} />
              <Row
                label="Grand total"
                value={formatMoney(order.grand_total, order.currency)}
              />
            </dl>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-md border border-slate-200 bg-white p-4">
            <h2 className="font-semibold text-slate-900">Customer</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Name" value={order.customer_name ?? "Guest"} />
              <Row label="Email" value={order.customer_email} />
              <Row label="Coupon" value={order.coupon_code ?? "None"} />
            </dl>
          </section>

          <section className="rounded-md border border-slate-200 bg-white p-4">
            <h2 className="font-semibold text-slate-900">Shipping address</h2>
            <pre className="mt-4 whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-xs text-slate-700">
              {JSON.stringify(order.shipping_address, null, 2)}
            </pre>
          </section>

          <section className="rounded-md border border-slate-200 bg-white p-4">
            <h2 className="font-semibold text-slate-900">Stripe</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row
                label="Session"
                value={order.stripe_checkout_session_id ?? "None"}
              />
              <Row
                label="Payment intent"
                value={order.stripe_payment_intent_id ?? "None"}
              />
            </dl>
          </section>
        </aside>
      </div>
    </section>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-4">
      <div className="text-xs uppercase text-slate-500">{label}</div>
      <div className="mt-2 text-lg font-semibold text-slate-900">{value}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate-500">{label}</dt>
      <dd className="break-all text-right font-medium text-slate-900">{value}</dd>
    </div>
  );
}
