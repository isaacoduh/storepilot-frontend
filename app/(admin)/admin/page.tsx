"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getAdminDashboard,
  type AdminDashboard,
} from "@/lib/admin-dashboard";
import { formatMoney } from "@/lib/format";

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      setLoading(true);
      setError(null);

      try {
        const response = await getAdminDashboard();

        if (!ignore) {
          setDashboard(response);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load dashboard"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Overview</h1>
        <p className="mt-1 text-sm text-slate-600">
          Revenue, order flow, stock pressure, and recent store activity.
        </p>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {loading || !dashboard ? (
        <p className="text-sm text-slate-600">Loading dashboard...</p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Metric
              label="Paid revenue"
              value={formatMoney(dashboard.total_revenue)}
            />
            <Metric
              label="Paid orders"
              value={String(dashboard.paid_order_count)}
            />
            <Metric
              label="Pending payment"
              value={String(dashboard.pending_order_count)}
            />
            <Metric
              label="Cancelled or refunded"
              value={String(dashboard.cancelled_order_count)}
            />
            <Metric
              label="Low stock"
              value={String(dashboard.low_stock_product_count)}
              href="/admin/inventory"
            />
            <Metric
              label="Active products"
              value={String(dashboard.active_product_count)}
              href="/admin/products"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                <h2 className="font-semibold text-slate-900">Recent orders</h2>
                <Link
                  href="/admin/orders"
                  className="text-sm font-medium text-slate-700 underline-offset-2 hover:underline"
                >
                  View all
                </Link>
              </div>
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {dashboard.recent_orders.length === 0 ? (
                    <tr>
                      <td className="px-4 py-6 text-slate-500" colSpan={5}>
                        No recent orders.
                      </td>
                    </tr>
                  ) : (
                    dashboard.recent_orders.map((order) => (
                      <tr key={order.order_id}>
                        <td className="px-4 py-3">
                          <Link
                            href={`/admin/orders/${order.order_id}`}
                            className="font-medium text-slate-900 underline-offset-2 hover:underline"
                          >
                            {order.order_number}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-900">
                            {order.customer_name ?? "Guest"}
                          </div>
                          <div className="text-xs text-slate-500">
                            {order.customer_email}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {formatMoney(order.grand_total, order.currency)}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {order.status}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {new Date(order.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>

            <section className="rounded-md border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-4 py-3">
                <h2 className="font-semibold text-slate-900">Top products</h2>
              </div>
              <div className="divide-y divide-slate-200">
                {dashboard.top_products.length === 0 ? (
                  <p className="px-4 py-6 text-sm text-slate-500">
                    No paid product sales yet.
                  </p>
                ) : (
                  dashboard.top_products.map((product) => (
                    <div
                      key={`${product.product_id ?? "snapshot"}-${product.product_sku}`}
                      className="px-4 py-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="font-medium text-slate-900">
                            {product.product_name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {product.product_sku}
                          </div>
                        </div>
                        <div className="text-right text-sm">
                          <div className="font-medium text-slate-900">
                            {product.quantity_sold} sold
                          </div>
                          <div className="text-slate-500">
                            {formatMoney(product.revenue)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </section>
  );
}

function Metric({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <div className="rounded-md border border-slate-200 bg-white p-4">
      <div className="text-xs uppercase text-slate-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-slate-900">{value}</div>
    </div>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} className="block hover:bg-slate-50">
      {content}
    </Link>
  );
}
