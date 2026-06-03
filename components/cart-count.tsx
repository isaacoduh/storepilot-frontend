"use client";

import { useCartStore } from "@/lib/cart-store";

export default function CartCount() {
  const items = useCartStore((state) => state.items);

  const count = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">
      {count}
    </span>
  );
}
