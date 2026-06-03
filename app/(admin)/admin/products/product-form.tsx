"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  type AdminProductPayload,
  createAdminProduct,
  updateAdminProduct,
} from "@/lib/admin-products";
import { getAdminCategories } from "@/lib/admin-categories";
import type { Category } from "@/lib/categories";
import type { Product } from "@/lib/products";

type ProductFormProps = {
  product?: Product;
};

const emptyForm: AdminProductPayload = {
  name: "",
  slug: "",
  sku: "",
  description: null,
  short_description: null,
  price: "0.00",
  compare_at_price: null,
  currency: "USD",
  stock_quantity: 0,
  low_stock_threshold: 5,
  image_url: null,
  unit: "each",
  category_id: "",
  is_active: true,
};

export default function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<AdminProductPayload>(
    product
      ? {
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          description: product.description,
          short_description: product.short_description,
          price: product.price,
          compare_at_price: product.compare_at_price,
          currency: product.currency,
          stock_quantity: product.stock_quantity,
          low_stock_threshold: product.low_stock_threshold,
          image_url: product.image_url,
          unit: product.unit,
          category_id: product.category_id,
          is_active: product.is_active,
        }
      : emptyForm
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      const params = new URLSearchParams({ page: "1", page_size: "100" });
      const response = await getAdminCategories(params);

      if (!ignore) {
        setCategories(response.items);

        if (!product && !form.category_id && response.items[0]) {
          setForm((current) => ({
            ...current,
            category_id: response.items[0].id,
          }));
        }
      }
    }

    loadCategories().catch((loadError) => {
      if (!ignore) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load categories"
        );
      }
    });

    return () => {
      ignore = true;
    };
  }, [form.category_id, product]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload = normalizePayload(form);

      if (product) {
        await updateAdminProduct(product.id, payload);
      } else {
        await createAdminProduct(payload);
      }

      router.push("/admin/products");
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Unable to save product"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <TextField label="Name" value={form.name} onChange={(name) => setForm({ ...form, name })} required />
        <TextField label="Slug" value={form.slug} onChange={(slug) => setForm({ ...form, slug })} required />
        <TextField label="SKU" value={form.sku} onChange={(sku) => setForm({ ...form, sku })} required />
        <TextField label="Unit" value={form.unit} onChange={(unit) => setForm({ ...form, unit })} required />
        <TextField label="Price" value={form.price} onChange={(price) => setForm({ ...form, price })} required />
        <TextField
          label="Compare at price"
          value={form.compare_at_price ?? ""}
          onChange={(compare_at_price) =>
            setForm({ ...form, compare_at_price })
          }
        />
        <TextField label="Currency" value={form.currency} onChange={(currency) => setForm({ ...form, currency })} required />
        <TextField
          label="Stock quantity"
          type="number"
          value={String(form.stock_quantity)}
          onChange={(stock) =>
            setForm({ ...form, stock_quantity: Number(stock) })
          }
          required
        />
        <TextField
          label="Low stock threshold"
          type="number"
          value={String(form.low_stock_threshold)}
          onChange={(threshold) =>
            setForm({ ...form, low_stock_threshold: Number(threshold) })
          }
          required
        />
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Category</span>
          <select
            value={form.category_id}
            onChange={(event) =>
              setForm({ ...form, category_id: event.target.value })
            }
            required
            className="h-10 w-full rounded-md border border-slate-300 px-3 outline-none focus:border-slate-500"
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <TextArea
        label="Short description"
        value={form.short_description ?? ""}
        onChange={(short_description) =>
          setForm({ ...form, short_description })
        }
      />
      <TextArea
        label="Description"
        value={form.description ?? ""}
        onChange={(description) => setForm({ ...form, description })}
      />
      <TextField
        label="Image URL"
        value={form.image_url ?? ""}
        onChange={(image_url) => setForm({ ...form, image_url })}
      />

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(event) =>
            setForm({ ...form, is_active: event.target.checked })
          }
          className="h-4 w-4"
        />
        Active
      </label>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="h-10 rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="h-10 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function normalizePayload(payload: AdminProductPayload): AdminProductPayload {
  return {
    ...payload,
    description: emptyToNull(payload.description),
    short_description: emptyToNull(payload.short_description),
    compare_at_price: emptyToNull(payload.compare_at_price),
    image_url: emptyToNull(payload.image_url),
    currency: payload.currency.toUpperCase(),
  };
}

function emptyToNull(value: string | null) {
  if (value === null) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function TextField({
  label,
  value,
  onChange,
  required,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="space-y-1 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        className="h-10 w-full rounded-md border border-slate-300 px-3 outline-none focus:border-slate-500"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="space-y-1 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-500"
      />
    </label>
  );
}
