import Link from "next/link";

export default function AdminAuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <header className="border-b border-stone-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <span className="text-sm font-semibold text-stone-900">
            Srinivas Jewellery & Works — Owner Portal (English-Only)
          </span>
          <Link
            href="/en"
            className="text-xs font-medium text-stone-700 underline underline-offset-2 hover:text-stone-950"
          >
            Return to Public Site
          </Link>
        </div>
      </header>
      {children}
    </>
  );
}

