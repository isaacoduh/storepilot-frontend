import { apiGet, apiPatch } from "@/lib/api";
import type { StoreSettings } from "@/lib/store-settings";

export type AdminStoreSettingsPayload = {
  store_name?: string;
  support_email?: string;
  currency?: string;
  flat_shipping_fee?: string;
  free_shipping_threshold?: string | null;
};

export function getAdminStoreSettings() {
  return apiGet<StoreSettings>("/admin/store-settings");
}

export function updateAdminStoreSettings(payload: AdminStoreSettingsPayload) {
  return apiPatch<StoreSettings, AdminStoreSettingsPayload>(
    "/admin/store-settings",
    payload
  );
}
