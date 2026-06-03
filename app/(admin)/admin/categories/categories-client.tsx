"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  getAdminCategories,
  updateAdminCategoryStatus,
} from "@/lib/admin-categories";
import type { Category } from "@/lib/categories";

export default function AdminCategoriesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = 50;

  const params = useMemo(() => {
    const next = new URLSearchParams();
    next.set("page", String(page));
    next.set("page_size", String(pageSize));

    if (searchParams.get("search")) {
      next.set("search", searchParams.get("search") as string);
    }

    return next;
  }, [page, searchParams]);

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      setLoading(true);
      setError(null);

      try {
        const response = await getAdminCategories(params);

        if (!ignore) {
          setCategories(response.items);
          setTotal(response.total);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load categories"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadCategories();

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

    router.push(`/admin/categories?${next.toString()}`);
  }

  async function toggleStatus(category: Category) {
    const updated = await updateAdminCategoryStatus(
      category.id,
      !category.is_active
    );
    setCategories((current) =>
      current.map((item) => (item.id === updated.id ? updated : item))
    );
  }

  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Categories</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage catalog grouping and public category visibility.
          </p>
        </div>

        <Link
          href="/admin/categories/new"
          className="inline-flex h-10 items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
        >
          New category
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-md border border-slate-200 bg-white p-4 md:flex-row">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name or slug"
          className="h-10 flex-1 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
        />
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
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Sort</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={4}>
                  Loading categories...
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={4}>
                  No categories found.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr key={category.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {category.name}
                    </div>
                    <div className="text-xs text-slate-500">{category.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {category.sort_order}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        category.is_active
                          ? "text-sm font-medium text-emerald-700"
                          : "text-sm font-medium text-slate-500"
                      }
                    >
                      {category.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/categories/${category.id}`}
                        className="text-sm font-medium text-slate-900 underline-offset-2 hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleStatus(category)}
                        className="text-sm text-slate-600 underline-offset-2 hover:underline"
                      >
                        {category.is_active ? "Deactivate" : "Activate"}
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
          Page {page} of {pageCount} · {total} categories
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
