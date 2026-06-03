"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  type AdminCategoryPayload,
  createAdminCategory,
  updateAdminCategory,
} from "@/lib/admin-categories";
import type { Category } from "@/lib/categories";

type CategoryFormProps = {
  category?: Category;
};

const emptyForm: AdminCategoryPayload = {
  name: "",
  slug: "",
  description: null,
  image_url: null,
  sort_order: 0,
  is_active: true,
};

export default function CategoryForm({ category }: CategoryFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<AdminCategoryPayload>(
    category
      ? {
          name: category.name,
          slug: category.slug,
          description: category.description,
          image_url: category.image_url,
          sort_order: category.sort_order,
          is_active: category.is_active,
        }
      : emptyForm
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload = normalizePayload(form);

      if (category) {
        await updateAdminCategory(category.id, payload);
      } else {
        await createAdminCategory(payload);
      }

      router.push("/admin/categories");
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Unable to save category"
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
        <TextField
          label="Sort order"
          type="number"
          value={String(form.sort_order)}
          onChange={(sortOrder) =>
            setForm({ ...form, sort_order: Number(sortOrder) })
          }
          required
        />
        <TextField
          label="Image URL"
          value={form.image_url ?? ""}
          onChange={(image_url) => setForm({ ...form, image_url })}
        />
      </div>

      <TextArea
        label="Description"
        value={form.description ?? ""}
        onChange={(description) => setForm({ ...form, description })}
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
          {saving ? "Saving..." : "Save category"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/categories")}
          className="h-10 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function normalizePayload(payload: AdminCategoryPayload): AdminCategoryPayload {
  return {
    ...payload,
    description: emptyToNull(payload.description),
    image_url: emptyToNull(payload.image_url),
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
