import Link from "next/link";
import CartCount from "@/components/cart-count";

export default function PublicHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
        <Link href="/" className="text-lg font-semibold text-slate-900">
          StorePilot
        </Link>

        <nav className="flex flex-wrap items-center justify-end gap-4 text-sm">
          <Link href="/" className="text-slate-600 hover:text-slate-900">
            Store
          </Link>
          <Link href="/products" className="text-slate-600 hover:text-slate-900">
            Shop
          </Link>
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900"
          >
            Cart
            <CartCount />
          </Link>
          <Link href="/login" className="text-slate-500 hover:text-slate-900">
            Login
          </Link>
          <Link href="/admin" className="text-slate-500 hover:text-slate-900">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
