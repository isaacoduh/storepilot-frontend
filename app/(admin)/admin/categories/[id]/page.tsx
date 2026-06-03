"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import CategoryForm from "../category-form";
import { getAdminCategory } from "@/lib/admin-categories";
import type { Category } from "@/lib/categories";

export default function EditCategoryPage() {
  const params = useParams<{ id: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadCategory() {
      setLoading(true);
      setError(null);

      try {
        const response = await getAdminCategory(params.id);

        if (!ignore) {
          setCategory(response);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load category"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadCategory();

    return () => {
      ignore = true;
    };
  }, [params.id]);

  return (
    <section className="space-y-6">
      <div>
        <Link
          href="/admin/categories"
          className="text-sm font-medium text-slate-600 underline-offset-2 hover:underline"
        >
          Back to categories
        </Link>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900">
          Edit category
        </h1>
      </div>

      {loading ? <p className="text-sm text-slate-600">Loading category...</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {category ? <CategoryForm category={category} /> : null}
    </section>
  );
}
