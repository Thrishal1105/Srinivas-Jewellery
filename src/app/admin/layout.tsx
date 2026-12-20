import type { Metadata } from "next";
import { inter, playfairDisplay } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "Admin — Srinivas Jewellery & Works",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfairDisplay.variable}`}>
      <body className="min-h-screen bg-[#FAF7F0] font-sans text-[#141210] antialiased">
        {children}
      </body>
    </html>
  );
}
