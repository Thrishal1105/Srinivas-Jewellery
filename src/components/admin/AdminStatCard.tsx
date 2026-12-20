import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function AdminStatCard({
  href,
  icon: Icon,
  label,
  value,
  hint,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3.5 rounded-2xl border border-[#E8E1D5] bg-white px-4 py-4 transition-colors hover:border-[#C5A059] hover:bg-[#FFFDF9]"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F3ECE0] text-[#8A6520]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-[#5C534A]">{label}</p>
        <p className="mt-0.5 truncate text-xl font-semibold tracking-tight text-[#141210]">
          {value}
        </p>
        {hint && <p className="truncate text-[11px] text-[#6B6157]">{hint}</p>}
      </div>
      <ArrowUpRight
        className="h-4 w-4 shrink-0 text-[#8A6520]/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141210]"
        aria-hidden="true"
      />
    </Link>
  );
}
