export default function AdminSettingsPage() {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-slate-900">
          Admin settings
        </h1>
        <p className="text-slate-600">
          Basic store operations settings placeholder.
        </p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-900">Store status</dt>
            <dd className="mt-1 text-slate-600">Active</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Admin access</dt>
            <dd className="mt-1 text-slate-600">Role protected</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Checkout mode</dt>
            <dd className="mt-1 text-slate-600">Guest checkout enabled</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Next milestone</dt>
            <dd className="mt-1 text-slate-600">Editable store settings</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
