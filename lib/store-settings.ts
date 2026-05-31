import { apiGet } from "@/lib/api";

export type StoreSettings = {
  id: string;
  store_name: string;
  support_email: string;
  currency: string;
  flat_shipping_fee: string;
  free_shipping_threshold: string | null;
  created_at: string;
  updated_at: string;
};

export function getStoreSettings() {
  return apiGet<StoreSettings>("/store-settings");
}
