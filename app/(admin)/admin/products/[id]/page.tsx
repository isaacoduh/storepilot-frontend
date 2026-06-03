"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ProductForm from "../product-form";
import { getAdminProduct } from "@/lib/admin-products";
import type { Product } from "@/lib/products";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadProduct() {
      setLoading(true);
      setError(null);

      try {
        const response = await getAdminProduct(params.id);

        if (!ignore) {
          setProduct(response);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load product"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      ignore = true;
    };
  }, [params.id]);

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
          Edit product
        </h1>
      </div>

      {loading ? <p className="text-sm text-slate-600">Loading product...</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {product ? <ProductForm product={product} /> : null}
    </section>
  );
}
