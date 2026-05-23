import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/mock-products";

type ProductDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <section className="space-y-8">
      <div>
        <Link
          href="/products"
          className="text-sm font-medium text-slate-800 hover:text-slate-900"
        >
          Back to products
        </Link>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="aspect-4/3 bg-slate-100">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-sm text-slate-500">{product.category}</p>
            <h1 className="text-3xl font-semibold text-slate-900">
              {product.name}
            </h1>
            <p className="text-slate-600">{product.shortDescription}</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700">
              {product.status}
            </span>
            <span className="text-sm text-slate-500">SKU: {product.sku}</span>
          </div>

          <div className="space-y-1">
            <p className="text-3xl font-semibold text-slate-900">
              ${product.price}
            </p>
            <p className="text-sm text-slate-500">
              {product.inventory} units currently in stock
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              Description
            </h2>
            <p className="leading-7 text-slate-700">{product.description}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
