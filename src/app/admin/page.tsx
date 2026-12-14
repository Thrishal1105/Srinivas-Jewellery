export default function AdminPhaseOnePlaceholderPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-xs">
        <h1 className="text-xl font-semibold text-stone-900">
          Admin Panel Placeholder (Phase 1)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          This route confirms that <code>/admin</code> is excluded from{" "}
          <code>next-intl</code> bilingual locale routing and stays strictly
          English-only with <code>noindex, nofollow</code>. Authentication, TOTP
          MFA, and admin modules will be implemented in Phases 3 and 4.
        </p>
      </div>
    </main>
  );
}
