import { Suspense } from "react";
import OrdersClient from "./orders-client";

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-600">Loading orders...</p>}>
      <OrdersClient />
    </Suspense>
  );
}
