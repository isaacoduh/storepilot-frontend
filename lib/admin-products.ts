import { apiGet, apiPatch, apiPost } from "@/lib/api";
import type { Product } from "@/lib/products";

export type AdminList<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
};

export type AdminProductPayload = {
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  short_description: string | null;
  price: string;
  compare_at_price: string | null;
  currency: string;
  stock_quantity: number;
  low_stock_threshold: number;
  image_url: string | null;
  unit: string;
  category_id: string;
  is_active: boolean;
};

export function getAdminProducts(params: URLSearchParams) {
  const query = params.toString();
  return apiGet<AdminList<Product>>(
    query ? `/admin/products?${query}` : "/admin/products"
  );
}

export function getAdminProduct(id: string) {
  return apiGet<Product>(`/admin/products/${id}`);
}

export function createAdminProduct(payload: AdminProductPayload) {
  return apiPost<Product, AdminProductPayload>("/admin/products", payload);
}

export function updateAdminProduct(
  id: string,
  payload: Partial<AdminProductPayload>
) {
  return apiPatch<Product, Partial<AdminProductPayload>>(
    `/admin/products/${id}`,
    payload
  );
}

export function updateAdminProductStatus(id: string, isActive: boolean) {
  return apiPatch<Product, { is_active: boolean }>(
    `/admin/products/${id}/status`,
    { is_active: isActive }
  );
}
