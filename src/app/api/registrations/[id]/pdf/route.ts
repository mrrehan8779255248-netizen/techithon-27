import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserContext } from "@/lib/auth/session";
import { FESTIVAL_EVENTS } from "@/config/festival";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getCurrentUserContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createClient();

  const { data: reg, error } = await supabase
    .from("registrations")
    .select(
      `
      id, user_id, event_slug, event_title, event_registration_code,
      participation_type, team_name, team_code, status, qr_token, created_at,
      participant:participants(registration_code, full_name, email, college, department, academic_year, city)
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !reg) {
    return NextResponse.json({ error: "Registration not found" }, { status: 404 });
  }

  if (reg.user_id !== ctx.userId && !ctx.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const participant = reg.participant as unknown as {
    registration_code: string;
    full_name: string;
    email: string;
    college: string;
    department: string;
    academic_year: string;
    city: string;
  };

  const eventInfo = FESTIVAL_EVENTS.find((e) => e.slug === reg.event_slug);

  const qrPayload = JSON.stringify({
    v: 1,
    ref: reg.qr_token,
  });
  const qrBuffer = await QRCode.toBuffer(qrPayload, {
    width: 240,
    margin: 1,
    color: { dark: "#172554", light: "#FFFFFF" },
  });

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontMono = await pdfDoc.embedFont(StandardFonts.CourierBold);

  page.drawRectangle({
    x: 0,
    y: 710,
    width: 595,
    height: 132,
    color: rgb(0.09, 0.145, 0.329),
  });

  page.drawText("TECHITHON'27", {
    x: 44,
    y: 790,
    size: 26,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("ATHARVA UNIVERSITY, MUMBAI · OFFICIAL REGISTRATION PASS", {
    x: 44,
    y: 765,
    size: 10,
    font: fontBold,
    color: rgb(0.79, 0.85, 0.96),
  });
  page.drawText(
    `${participant.registration_code} · ${reg.event_registration_code}`,
    {
      x: 44,
      y: 734,
      size: 13,
      font: fontMono,
      color: rgb(0.22, 0.74, 0.97),
    }
  );

  let y = 665;
  const rows: [string, string][] = [
    ["Participant Name", participant.full_name],
    ["Participant Pass ID", participant.registration_code],
    ["Event Registration ID", reg.event_registration_code],
    ["College / University", participant.college],
    ["Department & Year", `${participant.department} (${participant.academic_year})`],
    ["Event Track", reg.event_title],
    [
      "Schedule & Venue",
      eventInfo
        ? `${eventInfo.event_date} (${eventInfo.start_time}-${eventInfo.end_time}) · ${eventInfo.venue}`
        : "Atharva University Campus",
    ],
    [
      "Participation Type",
      reg.team_name ? `Team: ${reg.team_name} (${reg.team_code})` : "Individual",
    ],
    ["Registration Status", reg.status.toUpperCase()],
  ];

  for (const [label, value] of rows) {
    page.drawText(label.toUpperCase(), {
      x: 44,
      y,
      size: 8.5,
      font: fontBold,
      color: rgb(0.39, 0.45, 0.55),
    });
    page.drawText(value.slice(0, 72), {
      x: 44,
      y: y - 15,
      size: 11,
      font: fontRegular,
      color: rgb(0.09, 0.145, 0.329),
    });
    page.drawLine({
      start: { x: 44, y: y - 24 },
      end: { x: 375, y: y - 24 },
      thickness: 0.6,
      color: rgb(0.89, 0.91, 0.94),
    });
    y -= 42;
  }

  const qrImage = await pdfDoc.embedPng(qrBuffer);
  page.drawRectangle({
    x: 405,
    y: 500,
    width: 148,
    height: 185,
    borderColor: rgb(0.09, 0.145, 0.329),
    borderWidth: 1.5,
    color: rgb(0.97, 0.98, 1),
  });
  page.drawImage(qrImage, {
    x: 419,
    y: 545,
    width: 120,
    height: 120,
  });
  page.drawText("CHECK-IN QR PASS", {
    x: 432,
    y: 525,
    size: 8.5,
    font: fontBold,
    color: rgb(0.09, 0.145, 0.329),
  });
  page.drawText("Scan at campus desk", {
    x: 435,
    y: 512,
    size: 7.5,
    font: fontRegular,
    color: rgb(0.39, 0.45, 0.55),
  });

  page.drawText(
    "Present this confirmation pass with your valid institutional ID at the TECHITHON'27 registration desk.",
    {
      x: 44,
      y: 70,
      size: 9,
      font: fontRegular,
      color: rgb(0.39, 0.45, 0.55),
    }
  );

  const pdfBytes = await pdfDoc.save();
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${reg.event_registration_code}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
