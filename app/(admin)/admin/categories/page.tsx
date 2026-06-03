import { Suspense } from "react";
import CategoriesClient from "./categories-client";

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-600">Loading categories...</p>}>
      <CategoriesClient />
    </Suspense>
  );
}
