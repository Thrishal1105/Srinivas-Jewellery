import { Link } from "@/i18n/navigation";

export default function LocaleNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F0] px-4 text-center text-[#141210]">
      <p className="text-xs font-semibold tracking-widest text-[#9A742E] uppercase">
        404
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold">
        Page Not Found
      </h1>
      <Link
        href="/"
        className="mt-6 rounded-md bg-[#141210] px-5 py-2.5 text-sm font-medium text-[#FAF7F0] hover:bg-[#2a2622]"
      >
        Return Home
      </Link>
    </main>
  );
}
