import Link from "next/link";
import ProductCard from "@/components/product-card";
import { getCategories } from "@/lib/categories";
import { getProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

type ProductsPageProps = {
  searchParams: Promise<{ category?: string }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { category } = await searchParams;

  const [products, categories] = await Promise.all([
    getProducts(category),
    getCategories(),
  ]);

  const categoriesById = new Map(categories.map((item) => [item.id, item]));
  const activeCategory = categories.find((item) => item.slug === category);

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
            Shop
          </p>
          <h1 className="text-3xl font-semibold text-slate-900">
            {activeCategory ? activeCategory.name : "All products"}
          </h1>
          <p className="max-w-2xl text-slate-600">
            Browse products, check stock, and add items to your cart.
          </p>
        </div>

        <Link
          href="/cart"
          className="w-fit rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-white"
        >
          Go to cart
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/products"
          className={
            !category
              ? "rounded-full bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
              : "rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:border-slate-900"
          }
        >
          All
        </Link>
        {categories.map((item) => (
          <Link
            key={item.id}
            href={`/products?category=${item.slug}`}
            className={
              item.slug === category
                ? "rounded-full bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
                : "rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:border-slate-900"
            }
          >
            {item.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">
          No products found for this category.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              category={categoriesById.get(product.category_id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
