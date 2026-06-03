import { apiGet, apiPost } from "@/lib/api";


export type Product = {
  id: string;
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
  is_active: boolean;
  category_id: string;
  created_at: string;
  updated_at: string;
};

export type ProductLookupItem = Pick<
  Product,
  | "id"
  | "name"
  | "slug"
  | "sku"
  | "price"
  | "currency"
  | "stock_quantity"
  | "image_url"
  | "is_active"
  | "unit"
>;

export function getProducts(categorySlug?: string) {
  const searchParams = new URLSearchParams();

  if (categorySlug) {
    searchParams.set("category", categorySlug);
  }

  const queryString = searchParams.toString();

  return apiGet<Product[]>(
    queryString ? `/products?${queryString}` : "/products"
  );
}

export function getProductBySlug(slug: string) {
  return apiGet<Product>(`/products/${slug}`);
}

export function lookupProducts(productIds: string[]) {
  return apiPost<ProductLookupItem[], { product_ids: string[] }>(
    "/products/lookup",
    { product_ids: productIds }
  );
}
