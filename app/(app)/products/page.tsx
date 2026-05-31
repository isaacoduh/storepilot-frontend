import Link from "next/link";
import { getProducts } from "@/lib/products";
import { formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
          Catalog
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">Products</h1>
        <p className="max-w-2xl text-slate-600">
          Live product catalog loaded from the StorePilot backend.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => {
          const isLowStock =
            product.stock_quantity <= product.low_stock_threshold;

          const description =
            product.short_description ??
            product.description ??
            "No description available";
          const price = formatMoney(product.price, product.currency);

          return (
            <article
              key={product.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="aspect-[4/3] bg-slate-100">
                <img
                  src={
                    product.image_url ??
                    "https://placehold.co/800x800?text=Product"
                  }
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-slate-500">SKU: {product.sku}</p>
                    <h2 className="text-xl font-semibold text-slate-900">
                      {product.name}
                    </h2>
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {product.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <p className="text-sm leading-6 text-slate-600">
                  {description}
                </p>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-slate-900">
                      {price}
                    </p>
                    <p
                      className={
                        isLowStock
                          ? "text-sm font-medium text-amber-700"
                          : "text-sm text-slate-500"
                      }
                    >
                      {product.stock_quantity} in stock
                    </p>
                  </div>

                  <Link
                    href={`/products/${product.slug}`}
                    className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
                  >
                    View details
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
