import { apiGet } from "@/lib/api";

export type DashboardRecentOrder = {
  order_id: string;
  order_number: string;
  customer_email: string;
  customer_name: string | null;
  status: string;
  payment_status: string;
  grand_total: string;
  currency: string;
  created_at: string;
};

export type DashboardTopProduct = {
  product_id: string | null;
  product_name: string;
  product_sku: string;
  quantity_sold: number;
  revenue: string;
};

export type AdminDashboard = {
  total_revenue: string;
  paid_order_count: number;
  pending_order_count: number;
  cancelled_order_count: number;
  low_stock_product_count: number;
  active_product_count: number;
  recent_orders: DashboardRecentOrder[];
  top_products: DashboardTopProduct[];
};

export function getAdminDashboard() {
  return apiGet<AdminDashboard>("/admin/dashboard");
}
