"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getAdminOrders } from "@/lib/admin-orders";
import type { AdminOrder } from "@/lib/admin-orders";
import { formatMoney } from "@/lib/format";

const orderStatuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

const paymentStatuses = [
  "unpaid",
  "pending",
  "paid",
  "failed",
  "refunded",
  "partially_refunded",
];

export default function AdminOrdersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "");
  const [paymentStatus, setPaymentStatus] = useState(
    searchParams.get("payment_status") ?? ""
  );

  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = 20;

  const params = useMemo(() => {
    const next = new URLSearchParams();
    next.set("page", String(page));
    next.set("page_size", String(pageSize));

    for (const key of ["search", "status", "payment_status"]) {
      const value = searchParams.get(key);

      if (value) {
        next.set(key, value);
      }
    }

    return next;
  }, [page, searchParams]);

  useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      setLoading(true);
      setError(null);

      try {
        const response = await getAdminOrders(params);

        if (!ignore) {
          setOrders(response.items);
          setTotal(response.total);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error ? loadError.message : "Unable to load orders"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      ignore = true;
    };
  }, [params]);

  function applyFilters(nextPage = 1) {
    const next = new URLSearchParams();
    next.set("page", String(nextPage));

    if (search.trim()) {
      next.set("search", search.trim());
    }

    if (status) {
      next.set("status", status);
    }

    if (paymentStatus) {
      next.set("payment_status", paymentStatus);
    }

    router.push(`/admin/orders?${next.toString()}`);
  }

  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Orders</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review customer orders and advance fulfillment status.
        </p>
      </div>

      <div className="grid gap-3 rounded-md border border-slate-200 bg-white p-4 md:grid-cols-[1fr_180px_180px_auto]">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search order, email, or customer"
          className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
        />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
        >
          <option value="">All orders</option>
          {orderStatuses.map((orderStatus) => (
            <option key={orderStatus} value={orderStatus}>
              {orderStatus}
            </option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(event) => setPaymentStatus(event.target.value)}
          className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
        >
          <option value="">All payments</option>
          {paymentStatuses.map((nextPaymentStatus) => (
            <option key={nextPaymentStatus} value={nextPaymentStatus}>
              {nextPaymentStatus}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => applyFilters()}
          className="h-10 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Apply
        </button>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Order status</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Created</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={7}>
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={7}>
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.order_id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {order.order_number}
                    </div>
                    <div className="text-xs text-slate-500">{order.order_id}</div>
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
                  <td className="px-4 py-3 text-slate-700">{order.status}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {order.payment_status}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.order_id}`}
                      className="text-sm font-medium text-slate-900 underline-offset-2 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          Page {page} of {pageCount} · {total} orders
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => applyFilters(page - 1)}
            className="h-9 rounded-md border border-slate-300 px-3 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= pageCount}
            onClick={() => applyFilters(page + 1)}
            className="h-9 rounded-md border border-slate-300 px-3 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
