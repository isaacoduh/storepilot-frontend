"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getAdminCategories } from "@/lib/admin-categories";
import { getAdminProducts, updateAdminProductStatus } from "@/lib/admin-products";
import type { Category } from "@/lib/categories";
import type { Product } from "@/lib/products";
import { formatMoney } from "@/lib/format";

export default function AdminProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [categories, setCategories] = useState<Category[]>([]);

  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = 20;

  const params = useMemo(() => {
    const next = new URLSearchParams();
    next.set("page", String(page));
    next.set("page_size", String(pageSize));

    for (const key of ["search", "status", "category"]) {
      const value = searchParams.get(key);

      if (value) {
        next.set(key, value);
      }
    }

    return next;
  }, [page, searchParams]);

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      const response = await getAdminCategories(
        new URLSearchParams({ page: "1", page_size: "100" })
      );

      if (!ignore) {
        setCategories(response.items);
      }
    }

    loadCategories().catch(() => undefined);

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadProducts() {
      setLoading(true);
      setError(null);

      try {
        const response = await getAdminProducts(params);

        if (!ignore) {
          setProducts(response.items);
          setTotal(response.total);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load products"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadProducts();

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

    if (category) {
      next.set("category", category);
    }

    router.push(`/admin/products?${next.toString()}`);
  }

  async function toggleStatus(product: Product) {
    const updated = await updateAdminProductStatus(product.id, !product.is_active);
    setProducts((current) =>
      current.map((item) => (item.id === updated.id ? updated : item))
    );
  }

  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Products</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage catalog items, pricing, stock, and availability.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex h-10 items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
        >
          New product
        </Link>
      </div>

      <div className="grid gap-3 rounded-md border border-slate-200 bg-white p-4 md:grid-cols-[1fr_180px_180px_auto]">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, slug, or SKU"
          className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
        />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
        >
          <option value="">All categories</option>
          {categories.map((nextCategory) => (
            <option key={nextCategory.id} value={nextCategory.id}>
              {nextCategory.name}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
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
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={6}>
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={6}>
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{product.name}</div>
                    <div className="text-xs text-slate-500">{product.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{product.sku}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {formatMoney(product.price, product.currency)}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {product.stock_quantity}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        product.is_active
                          ? "text-sm font-medium text-emerald-700"
                          : "text-sm font-medium text-slate-500"
                      }
                    >
                      {product.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="text-sm font-medium text-slate-900 underline-offset-2 hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleStatus(product)}
                        className="text-sm text-slate-600 underline-offset-2 hover:underline"
                      >
                        {product.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          Page {page} of {pageCount} · {total} products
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
