import type { Metadata } from "next";
import Link from "next/link";
import { inter } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "Admin — Srinivasa Jewellery & Works",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-stone-50 font-sans text-stone-900 antialiased">
        <header className="border-b border-stone-200 bg-white px-6 py-4">
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <span className="text-sm font-semibold text-stone-900">
              Srinivasa Jewellery & Works — Admin (English-Only)
            </span>
            <Link
              href="/en"
              className="text-xs font-medium text-stone-600 underline hover:text-stone-900"
            >
              Return to Public Site
            </Link>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
