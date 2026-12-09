import { serializeJsonLd } from "@/lib/jsonld";

/** Renders one or more JSON-LD objects (static, server-generated data; serializeJsonLd escapes "<"). */
export function JsonLd({ data }: { data: unknown[] }) {
  return (
    <>
      {data.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(d) }} />
      ))}
    </>
  );
}
