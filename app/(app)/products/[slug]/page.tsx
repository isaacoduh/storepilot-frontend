import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";
import { getProductBySlug } from "@/lib/products";
import { formatMoney } from "@/lib/format";
import AddToCartButton from "./add-to-cart-button";

export const dynamic = "force-dynamic";

type ProductDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;

  let product;

  try {
    product = await getProductBySlug(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock =
    !isOutOfStock && product.stock_quantity <= product.low_stock_threshold;
  const description = product.description ?? "No description available.";
  const price = formatMoney(product.price, product.currency);

  return (
    <section className="space-y-8">
      <div>
        <Link
          href="/products"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back to products
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="aspect-[4/3] bg-slate-100">
            <img
              src={
                product.image_url ?? "https://placehold.co/800x800?text=Product"
              }
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-sm text-slate-500">SKU: {product.sku}</p>
            <h1 className="text-3xl font-semibold text-slate-900">
              {product.name}
            </h1>
            <p className="text-slate-600">{description}</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              {isOutOfStock ? "Out of stock" : "In stock"}
            </span>
            {isLowStock ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                Low stock
              </span>
            ) : null}
          </div>

          <div className="space-y-1">
            <p className="text-3xl font-semibold text-slate-900">{price}</p>
            <p className="text-sm text-slate-500">
              {product.stock_quantity} units currently in stock
            </p>
          </div>

          <AddToCartButton
            productId={product.id}
            maxQuantity={product.stock_quantity}
            disabled={!product.is_active || isOutOfStock}
          />
        </div>
      </div>
    </section>
  );
}
