import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { GalleryRow } from "@/lib/services/festival-data";

export function HighlightsSection({ items }: { items: GalleryRow[] }) {
  return (
    <section className="border-b border-[#E5E7EB] bg-[#F8FAFC] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#64748B]">
            06 · Festival Highlights
          </p>
          <h2 className="font-heading text-3xl font-bold text-[#172554] sm:text-4xl">
            Exhibitions, Arenas &amp; Campus Showcase
          </h2>
          <p className="max-w-2xl text-sm text-[#64748B] sm:text-base">
            Planned technical zones and visual placeholders for TECHITHON&apos;27. Official campus
            photographs can be uploaded cleanly via the Admin Gallery Manager.
          </p>
        </div>

        {items.length === 0 ? (
          <EmptyState
            title="No highlights published yet"
            description="Festival highlights and approved campus imagery will appear here once uploaded."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="minimal-card minimal-card-hover overflow-hidden rounded-lg bg-[#FFFFFF]"
              >
                <div className="relative aspect-[16/10] bg-[#F8FAFC] border-b border-[#E5E7EB]">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <Badge className="absolute top-3 left-3 rounded border border-[#CBD5E1] bg-[#FFFFFF]/95 text-[#172554] font-mono text-[10px]">
                    {item.category}
                  </Badge>
                </div>
                <div className="p-4 space-y-1.5">
                  <h3 className="font-heading text-base font-semibold text-[#172554]">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="text-xs leading-relaxed text-[#64748B]">
                      {item.caption}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
