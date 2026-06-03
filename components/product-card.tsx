import Link from "next/link";
import AddToCartControl from "@/components/add-to-cart-control";
import type { Category } from "@/lib/categories";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/products";

type ProductCardProps = {
  product: Product;
  category?: Category;
};

export default function ProductCard({ product, category }: ProductCardProps) {
  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock =
    !isOutOfStock && product.stock_quantity <= product.low_stock_threshold;

  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <Link
        href={`/products/${product.slug}`}
        className="block aspect-[4/3] bg-slate-100"
      >
        <img
          src={product.image_url ?? "https://placehold.co/800x800?text=Product"}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="space-y-4 p-5">
        <div className="space-y-1">
          {category ? (
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {category.name}
            </p>
          ) : null}
          <Link href={`/products/${product.slug}`} className="block">
            <h2 className="text-lg font-semibold text-slate-900 hover:text-slate-700">
              {product.name}
            </h2>
          </Link>
          <p className="line-clamp-2 text-sm leading-6 text-slate-600">
            {product.short_description ??
              product.description ??
              "Everyday store essential."}
          </p>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-slate-900">
              {formatMoney(product.price, product.currency)}
            </p>
            <p
              className={
                isOutOfStock
                  ? "text-sm font-medium text-red-700"
                  : isLowStock
                    ? "text-sm font-medium text-amber-700"
                    : "text-sm text-slate-500"
              }
            >
              {isOutOfStock
                ? "Out of stock"
                : `${product.stock_quantity} in stock`}
            </p>
          </div>

          <AddToCartControl
            productId={product.id}
            maxQuantity={product.stock_quantity}
            disabled={!product.is_active || isOutOfStock}
            compact
          />
        </div>
      </div>
    </article>
  );
}
