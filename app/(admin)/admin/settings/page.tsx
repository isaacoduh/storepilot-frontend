"use client";

import { useEffect, useState } from "react";
import {
  getAdminStoreSettings,
  updateAdminStoreSettings,
} from "@/lib/admin-store-settings";
import type { StoreSettings } from "@/lib/store-settings";

type SettingsForm = {
  store_name: string;
  support_email: string;
  currency: string;
  flat_shipping_fee: string;
  free_shipping_threshold: string;
};

const emptyForm: SettingsForm = {
  store_name: "",
  support_email: "",
  currency: "USD",
  flat_shipping_fee: "0.00",
  free_shipping_threshold: "",
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [form, setForm] = useState<SettingsForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadSettings() {
      setLoading(true);
      setError(null);

      try {
        const response = await getAdminStoreSettings();

        if (!ignore) {
          setSettings(response);
          setForm({
            store_name: response.store_name,
            support_email: response.support_email,
            currency: response.currency,
            flat_shipping_fee: response.flat_shipping_fee,
            free_shipping_threshold: response.free_shipping_threshold ?? "",
          });
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load store settings"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      ignore = true;
    };
  }, []);

  async function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const updated = await updateAdminStoreSettings({
        store_name: form.store_name.trim(),
        support_email: form.support_email.trim().toLowerCase(),
        currency: form.currency.trim().toUpperCase(),
        flat_shipping_fee: form.flat_shipping_fee,
        free_shipping_threshold: form.free_shipping_threshold.trim()
          ? form.free_shipping_threshold
          : null,
      });

      setSettings(updated);
      setForm({
        store_name: updated.store_name,
        support_email: updated.support_email,
        currency: updated.currency,
        flat_shipping_fee: updated.flat_shipping_fee,
        free_shipping_threshold: updated.free_shipping_threshold ?? "",
      });
      setMessage("Store settings saved.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save store settings"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Edit store identity, support contact, currency, and shipping defaults.
        </p>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      {loading ? (
        <p className="text-sm text-slate-600">Loading settings...</p>
      ) : (
        <form
          onSubmit={saveSettings}
          className="space-y-6 rounded-md border border-slate-200 bg-white p-6"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Store name
              </span>
              <input
                required
                value={form.store_name}
                onChange={(event) =>
                  setForm({ ...form, store_name: event.target.value })
                }
                className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Support email
              </span>
              <input
                required
                type="email"
                value={form.support_email}
                onChange={(event) =>
                  setForm({ ...form, support_email: event.target.value })
                }
                className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Currency
              </span>
              <input
                required
                minLength={3}
                maxLength={3}
                value={form.currency}
                onChange={(event) =>
                  setForm({ ...form, currency: event.target.value })
                }
                className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm uppercase outline-none focus:border-slate-500"
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Flat shipping fee
              </span>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.flat_shipping_fee}
                onChange={(event) =>
                  setForm({ ...form, flat_shipping_fee: event.target.value })
                }
                className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
              />
            </label>

            <label className="space-y-1 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">
                Free shipping threshold
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.free_shipping_threshold}
                onChange={(event) =>
                  setForm({
                    ...form,
                    free_shipping_threshold: event.target.value,
                  })
                }
                placeholder="No threshold"
                className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
            <p className="text-xs text-slate-500">
              Last updated{" "}
              {settings ? new Date(settings.updated_at).toLocaleString() : "never"}
            </p>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save settings"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
