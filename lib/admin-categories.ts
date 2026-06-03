import { apiGet, apiPatch, apiPost } from "@/lib/api";
import type { AdminList } from "@/lib/admin-products";
import type { Category } from "@/lib/categories";

export type AdminCategoryPayload = {
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

export function getAdminCategories(params: URLSearchParams) {
  const query = params.toString();
  return apiGet<AdminList<Category>>(
    query ? `/admin/categories?${query}` : "/admin/categories"
  );
}

export function getAdminCategory(id: string) {
  return apiGet<Category>(`/admin/categories/${id}`);
}

export function createAdminCategory(payload: AdminCategoryPayload) {
  return apiPost<Category, AdminCategoryPayload>("/admin/categories", payload);
}

export function updateAdminCategory(
  id: string,
  payload: Partial<AdminCategoryPayload>
) {
  return apiPatch<Category, Partial<AdminCategoryPayload>>(
    `/admin/categories/${id}`,
    payload
  );
}

export function updateAdminCategoryStatus(id: string, isActive: boolean) {
  return apiPatch<Category, { is_active: boolean }>(
    `/admin/categories/${id}/status`,
    { is_active: isActive }
  );
}
