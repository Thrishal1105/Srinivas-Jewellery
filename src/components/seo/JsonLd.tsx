export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      // Serialized schema object with `<` escaped to `\u003c` per security-checklist.md
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
