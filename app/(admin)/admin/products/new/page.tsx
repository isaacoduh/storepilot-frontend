import Link from "next/link";
import ProductForm from "../product-form";

export default function NewProductPage() {
  return (
    <section className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-sm font-medium text-slate-600 underline-offset-2 hover:underline"
        >
          Back to products
        </Link>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900">
          New product
        </h1>
      </div>

      <ProductForm />
    </section>
  );
}
