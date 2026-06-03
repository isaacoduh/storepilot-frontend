import type { CartItem, HydratedCartItem } from "./cart-types";
import type { ProductLookupItem } from "./products";

export function hydrateCartItems(
  cartItems: CartItem[],
  products: ProductLookupItem[]
): HydratedCartItem[] {
  const productsById = new Map(
    products.map((product) => [product.id, product])
  );

  return cartItems
    .map((item) => {
      const product = productsById.get(item.product_id);

      if (!product) {
        return null;
      }

      return {
        ...item,
        product,
        line_total: Number(product.price) * item.quantity,
      };
    })
    .filter((item): item is HydratedCartItem => item !== null);
}

export function getCartSubtotal(items: HydratedCartItem[]) {
  return items.reduce((total, item) => total + item.line_total, 0);
}
