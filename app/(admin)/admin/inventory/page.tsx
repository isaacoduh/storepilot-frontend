"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  createInventoryAdjustment,
  getInventoryMovements,
  getLowStockProducts,
  type InventoryMovement,
} from "@/lib/admin-inventory";
import { getAdminProducts } from "@/lib/admin-products";
import type { Product } from "@/lib/products";

const movementTypes = [
  "manual_adjustment",
  "order_purchase",
  "order_cancelled",
  "refund_restock",
];

export default function AdminInventoryPage() {
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [lowStockTotal, setLowStockTotal] = useState(0);
  const [lowStockPage, setLowStockPage] = useState(1);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [movementTotal, setMovementTotal] = useState(0);
  const [movementPage, setMovementPage] = useState(1);
  const [movementType, setMovementType] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState("");
  const [quantityDelta, setQuantityDelta] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 20;

  const lowStockParams = useMemo(
    () =>
      new URLSearchParams({
        page: String(lowStockPage),
        page_size: String(pageSize),
      }),
    [lowStockPage]
  );

  const movementParams = useMemo(() => {
    const next = new URLSearchParams({
      page: String(movementPage),
      page_size: String(pageSize),
    });

    if (movementType) {
      next.set("movement_type", movementType);
    }

    return next;
  }, [movementPage, movementType]);

  useEffect(() => {
    let ignore = false;

    async function loadProducts() {
      const response = await getAdminProducts(
        new URLSearchParams({ page: "1", page_size: "100", status: "active" })
      );

      if (!ignore) {
        setProducts(response.items);
      }
    }

    loadProducts().catch(() => undefined);

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadInventory() {
      setLoading(true);
      setError(null);

      try {
        const [lowStockResponse, movementResponse] = await Promise.all([
          getLowStockProducts(lowStockParams),
          getInventoryMovements(movementParams),
        ]);

        if (!ignore) {
          setLowStockProducts(lowStockResponse.items);
          setLowStockTotal(lowStockResponse.total);
          setMovements(movementResponse.items);
          setMovementTotal(movementResponse.total);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load inventory"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadInventory();

    return () => {
      ignore = true;
    };
  }, [lowStockParams, movementParams]);

  async function submitAdjustment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const delta = Number(quantityDelta);

      await createInventoryAdjustment({
        product_id: productId,
        quantity_delta: delta,
        reason: reason.trim(),
      });

      setQuantityDelta("");
      setReason("");
      setMessage("Inventory adjustment saved.");
      setLowStockPage(1);
      setMovementPage(1);

      const [lowStockResponse, movementResponse] = await Promise.all([
        getLowStockProducts(
          new URLSearchParams({ page: "1", page_size: String(pageSize) })
        ),
        getInventoryMovements(
          new URLSearchParams({ page: "1", page_size: String(pageSize) })
        ),
      ]);

      setLowStockProducts(lowStockResponse.items);
      setLowStockTotal(lowStockResponse.total);
      setMovements(movementResponse.items);
      setMovementTotal(movementResponse.total);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save inventory adjustment"
      );
    } finally {
      setSaving(false);
    }
  }

  const lowStockPageCount = Math.max(1, Math.ceil(lowStockTotal / pageSize));
  const movementPageCount = Math.max(1, Math.ceil(movementTotal / pageSize));

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Inventory</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track stock pressure, review movement history, and adjust quantities.
        </p>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      <section className="rounded-md border border-slate-200 bg-white p-4">
        <h2 className="font-semibold text-slate-900">Manual adjustment</h2>
        <form
          onSubmit={submitAdjustment}
          className="mt-4 grid gap-3 md:grid-cols-[1fr_140px_1.5fr_auto]"
        >
          <select
            required
            value={productId}
            onChange={(event) => setProductId(event.target.value)}
            className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
          >
            <option value="">Select product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} ({product.sku})
              </option>
            ))}
          </select>
          <input
            required
            type="number"
            value={quantityDelta}
            onChange={(event) => setQuantityDelta(event.target.value)}
            placeholder="Delta"
            className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
          />
          <input
            required
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Reason"
            className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
          />
          <button
            type="submit"
            disabled={saving || !productId || !quantityDelta || !reason.trim()}
            className="h-10 rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Adjust"}
          </button>
        </form>
      </section>

      <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="font-semibold text-slate-900">Low-stock products</h2>
        </div>
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium">Threshold</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={5}>
                  Loading low-stock products...
                </td>
              </tr>
            ) : lowStockProducts.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={5}>
                  No low-stock products.
                </td>
              </tr>
            ) : (
              lowStockProducts.map((product) => (
                <tr key={product.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {product.name}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{product.sku}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {product.stock_quantity}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {product.low_stock_threshold}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="text-sm font-medium text-slate-900 underline-offset-2 hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <Pagination
          page={lowStockPage}
          pageCount={lowStockPageCount}
          total={lowStockTotal}
          onPrevious={() => setLowStockPage((current) => Math.max(1, current - 1))}
          onNext={() =>
            setLowStockPage((current) => Math.min(lowStockPageCount, current + 1))
          }
        />
      </section>

      <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3 md:flex-row md:items-center md:justify-between">
          <h2 className="font-semibold text-slate-900">Movement history</h2>
          <select
            value={movementType}
            onChange={(event) => {
              setMovementPage(1);
              setMovementType(event.target.value);
            }}
            className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
          >
            <option value="">All movement types</option>
            {movementTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <table className="w-full min-w-[940px] border-collapse text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Delta</th>
              <th className="px-4 py-3 font-medium">Stock after</th>
              <th className="px-4 py-3 font-medium">Reason</th>
              <th className="px-4 py-3 font-medium">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={6}>
                  Loading movements...
                </td>
              </tr>
            ) : movements.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={6}>
                  No inventory movements found.
                </td>
              </tr>
            ) : (
              movements.map((movement) => (
                <tr key={movement.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {movement.product_name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {movement.product_sku}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {movement.movement_type}
                  </td>
                  <td
                    className={
                      movement.quantity_delta > 0
                        ? "px-4 py-3 font-medium text-emerald-700"
                        : "px-4 py-3 font-medium text-red-700"
                    }
                  >
                    {movement.quantity_delta > 0 ? "+" : ""}
                    {movement.quantity_delta}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {movement.stock_after}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {movement.reason ?? "None"}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {new Date(movement.created_at).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <Pagination
          page={movementPage}
          pageCount={movementPageCount}
          total={movementTotal}
          onPrevious={() => setMovementPage((current) => Math.max(1, current - 1))}
          onNext={() =>
            setMovementPage((current) => Math.min(movementPageCount, current + 1))
          }
        />
      </section>
    </section>
  );
}

function Pagination({
  page,
  pageCount,
  total,
  onPrevious,
  onNext,
}: {
  page: number;
  pageCount: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
      <span>
        Page {page} of {pageCount} · {total} items
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={onPrevious}
          className="h-9 rounded-md border border-slate-300 px-3 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= pageCount}
          onClick={onNext}
          className="h-9 rounded-md border border-slate-300 px-3 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
