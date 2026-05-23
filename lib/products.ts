import { apiGet } from "@/lib/api";

export type Product = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: string;
  stock_quantity: number;
  low_stock_threshold: number;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export function getProducts() {
  return apiGet<Product[]>("/products");
}

export function getProductBySlug(slug: string) {
  return apiGet<Product>(`/products/${slug}`);
}
