import { Suspense } from "react";
import ProductsClient from "./products-client";

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-600">Loading products...</p>}>
      <ProductsClient />
    </Suspense>
  );
}
