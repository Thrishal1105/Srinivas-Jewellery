import Link from "next/link";
import { Coins, Gem, Images, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminSharedUi";

export default function AdminHelpPage() {
  const guides = [
    {
      icon: Gem,
      title: "Add or update jewellery",
      steps: [
        "Open Jewellery and click Add jewellery.",
        "Upload 1 to 5 clear photos (and optionally 1 short video). Mark your favourite photo as primary.",
        "Enter the name, material, category, purity and weight. Save as Draft to review, or click Publish to show it live.",
      ],
      href: "/admin/products",
      linkLabel: "Open Jewellery",
    },
    {
      icon: Images,
      title: "Upload photos from your phone",
      steps: [
        "Tap the menu button on your phone and open Media library.",
        "Tap Add photos to pick one or multiple photos straight from your gallery or camera.",
        "Tap any photo card to edit its title, see where it is used, copy its link, or safely delete unused files.",
      ],
      href: "/admin/media",
      linkLabel: "Open Media library",
    },
    {
      icon: Coins,
      title: "Update daily gold & silver rates",
      steps: [
        "Open Metal rates, choose 22K (916) Gold, 24K Gold or Silver.",
        "Enter the new per-gram rate in INR and click Update rate.",
        "Your homepage announcement bar refreshes immediately.",
      ],
      href: "/admin/metal-rates",
      linkLabel: "Open Metal rates",
    },
    {
      icon: MapPin,
      title: "Google Maps & review links",
      steps: [
        "In Business settings, Directions link, Embed map URL, and Google review link are three separate fields.",
        "For the interactive map, paste either the https://www.google.com/maps/embed?... link or Google's full <iframe> embed snippet.",
        "Never mix your review link into the directions or map embed field.",
      ],
      href: "/admin/settings",
      linkLabel: "Open Business settings",
    },
    {
      icon: MessageCircle,
      title: "Telugu translations & WhatsApp",
      steps: [
        "Use Generate Telugu translation on any item or inside Website content → Translations.",
        "Always read the Telugu draft carefully before marking it Approved.",
        "Every jewellery item links directly to your WhatsApp Business number with no prices shown publicly.",
      ],
      href: "/admin/translations",
      linkLabel: "Open Translations",
    },
    {
      icon: ShieldCheck,
      title: "Account safety",
      steps: [
        "Keep your authenticator app backed up safely on your phone.",
        "Always click Sign out when finished on a shared computer.",
        "Manage your password and sign-in details inside Business settings → Advanced settings.",
      ],
      href: "/admin/security",
      linkLabel: "Open Security & sign-in",
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Help & support"
        description="Quick guides for everyday tasks inside your Srinivas Jewellery & Works workspace."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {guides.map((g) => {
          const Icon = g.icon;
          return (
            <article
              key={g.title}
              className="flex flex-col rounded-2xl border border-[#E8E1D5] bg-white p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3ECE0] text-[#8A6520]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-3 font-display text-lg font-semibold text-[#141210]">
                {g.title}
              </h2>
              <ol className="mt-2.5 flex-1 space-y-1.5 text-xs leading-relaxed text-[#4A433D]">
                {g.steps.map((step, i) => (
                  <li key={step}>
                    <span className="font-semibold text-[#141210]">{i + 1}.</span> {step}
                  </li>
                ))}
              </ol>
              <Link
                href={g.href}
                className="mt-4 inline-flex text-xs font-semibold text-[#722F37] underline underline-offset-2 hover:text-[#141210]"
              >
                {g.linkLabel}
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
