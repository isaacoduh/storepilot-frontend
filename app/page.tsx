import Link from "next/link";
import ProductCard from "@/components/product-card";
import PublicHeader from "@/components/public-header";
import { getCategories } from "@/lib/categories";
import { getProducts } from "@/lib/products";
import { getStoreSettings } from "@/lib/store-settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories, settings] = await Promise.all([
    getProducts(),
    getCategories(),
    getStoreSettings(),
  ]);

  const categoriesById = new Map(
    categories.map((category) => [category.id, category])
  );
  const featuredProducts = products.slice(0, 8);

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicHeader />

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-10">
        <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
              {settings.store_name}
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-900">
              Shop available products
            </h1>
            <p className="max-w-2xl text-slate-600">
              Browse live inventory, add items to cart, and checkout as a guest.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/products"
                className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                Shop all products
              </Link>
              <Link
                href="/cart"
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-white"
              >
                View cart
              </Link>
            </div>
          </div>

          <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Categories
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {categories.slice(0, 12).map((category) => (
                <Link
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:border-slate-900 hover:text-slate-900"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </aside>
        </section>

        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">
                Available now
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Products are loaded from the backend catalog.
              </p>
            </div>
            <Link
              href="/products"
              className="text-sm font-medium text-slate-700 hover:text-slate-900"
            >
              View all
            </Link>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">
              No products are available yet.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  category={categoriesById.get(product.category_id)}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
