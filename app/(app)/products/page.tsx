import Link from "next/link";
import { mockProducts } from "@/lib/mock-products";

export default function ProductsPage() {
  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
          Catalog
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">Products</h1>
        <p className="max-w-2xl text-slate-600">
          Demo-ready catalog browsing powered by mock data for now. This page
          will later swap to `GET /products`.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {mockProducts.map((product) => (
          <article
            key={product.slug}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="apsect-[4/3] bg-slate-100">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-slate-500">{product.category}</p>
                  <h2 className="text-xl font-semibold text-slate-900">
                    {product.name}
                  </h2>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700">
                  {product.status}
                </span>
              </div>
              <p className="text-sm leading-4 text-slate-600">
                {product.shortDescription}
              </p>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold text-slate-900">
                    ${product.price}
                  </p>
                  <p className="text-sm text-slate-500">
                    {product.inventory} in stock
                  </p>
                </div>
                <Link
                  href={`/products/${product.slug}`}
                  className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
                >
                  View Details
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
