import { Badge } from "@/components/ui/badge";
import type { GalleryRow } from "@/lib/services/festival-data";

export function HighlightsSection({ items }: { items: GalleryRow[] }) {
  return (
    <section className="border-b border-white/10 bg-[#050a18] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-400">
            06 // Festival Highlights
          </p>
          <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
            Exhibitions, Arenas &amp; Campus Showcase
          </h2>
          <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
            Explore the planned technical zones, workshops, and collaborative showcases for
            TECHITHON&apos;27. Administrators can upload approved campus photographs directly in the
            Admin Gallery Manager.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass-panel glass-panel-hover overflow-hidden rounded-xl"
            >
              <div className="relative aspect-[16/10] bg-[#040814] border-b border-white/10">
                <img
                  src={item.image_url}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <Badge className="absolute top-3 left-3 border border-white/15 bg-[#040814]/85 text-cyan-300 backdrop-blur text-[10px]">
                  {item.category}
                </Badge>
              </div>
              <div className="p-4 space-y-1.5">
                <h3 className="font-heading text-base font-semibold text-white">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {item.caption}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
