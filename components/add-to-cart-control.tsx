"use client";

import Link from "next/link";
import { useState } from "react";
import { useCartStore } from "@/lib/cart-store";

type AddToCartControlProps = {
  productId: string;
  maxQuantity: number;
  disabled?: boolean;
  compact?: boolean;
};

export default function AddToCartControl({
  productId,
  maxQuantity,
  disabled = false,
  compact = false,
}: AddToCartControlProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const isDisabled = disabled || maxQuantity <= 0;

  function handleAdd() {
    addItem(productId, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className={compact ? "flex items-center gap-2" : "space-y-3"}>
      {!compact ? (
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-700">Quantity</span>
          <input
            type="number"
            min="1"
            max={maxQuantity}
            value={quantity}
            onChange={(event) => {
              const next = Number(event.target.value);

              if (Number.isFinite(next)) {
                setQuantity(
                  Math.min(maxQuantity, Math.max(1, Math.floor(next)))
                );
              }
            }}
            className="w-28 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
      ) : null}

      <button
        type="button"
        disabled={isDisabled}
        onClick={handleAdd}
        className={
          compact
            ? "rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            : "w-full rounded-md bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        }
      >
        {added ? "Added" : "Add to cart"}
      </button>

      {!compact && added ? (
        <Link
          href="/cart"
          className="block text-sm font-medium text-slate-700 hover:text-slate-900"
        >
          View cart
        </Link>
      ) : null}
    </div>
  );
}
