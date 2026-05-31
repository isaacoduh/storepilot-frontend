import type { Product } from "@/lib/products";

export type CartItem = {
  product_id: string;
  quantity: number;
};

export type HydratedCartItem = CartItem & {
  product: Product;
  line_total: number;
};
