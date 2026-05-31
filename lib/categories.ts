import { apiGet } from "@/lib/api";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export function getCategories() {
  return apiGet<Category[]>("/categories");
}

export function getCategoryBySlug(slug: string) {
  return apiGet<Category>(`/categories/${slug}`);
}
