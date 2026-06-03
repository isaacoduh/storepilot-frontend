import Link from "next/link";
import CategoryForm from "../category-form";

export default function NewCategoryPage() {
  return (
    <section className="space-y-6">
      <div>
        <Link
          href="/admin/categories"
          className="text-sm font-medium text-slate-600 underline-offset-2 hover:underline"
        >
          Back to categories
        </Link>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900">
          New category
        </h1>
      </div>

      <CategoryForm />
    </section>
  );
}
