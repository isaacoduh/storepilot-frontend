import type { ProductLookupItem } from "@/lib/products";

export type CartItem = {
  product_id: string;
  quantity: number;
};

export type HydratedCartItem = CartItem & {
  product: ProductLookupItem;
  line_total: number;
};
