import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { RegistrationForm } from "@/components/registration/registration-form";
import { LoadingState } from "@/components/ui/loading-state";
import { requireUserContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { getEvents, getSiteSettings } from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Event Registration",
  description:
    "Register for TECHITHON'27 competitions and claim your unique server-generated TECH27 participant ID and REG27 event pass.",
};

async function RegisterContent({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const params = await searchParams;
  const ctx = await requireUserContext(
    params.event ? `/register?event=${params.event}` : "/register"
  );
  const [settings, events] = await Promise.all([getSiteSettings(), getEvents()]);

  const supabase = await createClient();
  let existingEventSlugs: string[] = [];
  if (ctx.participant) {
    const { data: regs } = await supabase
      .from("registrations")
      .select("event_slug, status")
      .eq("participant_id", ctx.participant.id)
      .in("status", ["pending", "confirmed", "waitlisted"]);
    existingEventSlugs = (regs ?? []).map((r) => r.event_slug);
  }

  return (
    <RegistrationForm
      events={events}
      customFields={settings.registration_custom_fields}
      profile={ctx.profile}
      participant={ctx.participant}
      defaultEmail={ctx.email}
      initialEventSlug={params.event}
      existingEventSlugs={existingEventSlugs}
    />
  );
}

export default async function RegisterPage(props: {
  searchParams: Promise<{ event?: string }>;
}) {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 bg-[#F8FAFC] py-12 sm:py-16 outline-none">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3">
            <Badge
              variant="outline"
              className="rounded border-blue-200 bg-blue-50 text-[#1E40AF] font-mono text-[11px]"
            >
              GOOGLE OAUTH VERIFIED REGISTRATION
            </Badge>
            <h1 className="font-heading text-3xl font-bold text-[#172554] sm:text-4xl">
              TECHITHON&apos;27 Participant Registration
            </h1>
            <p className="text-sm text-[#64748B]">
              Complete your participant profile and select a competition track to generate your
              unique{" "}
              <code className="rounded bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-xs text-[#172554] border border-[#E5E7EB]">
                TECH27-XXXXXX
              </code>{" "}
              pass and{" "}
              <code className="rounded bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-xs text-[#172554] border border-[#E5E7EB]">
                REG27-XXXXXX
              </code>{" "}
              registration ID.
            </p>
          </div>

          <Suspense
            fallback={<LoadingState title="Preparing registration form..." rows={6} />}
          >
            <RegisterContent searchParams={props.searchParams} />
          </Suspense>
        </div>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
