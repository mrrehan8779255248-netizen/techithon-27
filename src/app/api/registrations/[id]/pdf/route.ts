import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserContext } from "@/lib/auth/session";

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
      id, status, participation_type, qr_token, created_at,
      participant:participants(id, user_id, registration_code, full_name, email, mobile, college, department, academic_year, city),
      event:events(id, title, event_date, start_time, end_time, venue),
      team:teams(id, name, team_code)
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !reg) {
    return NextResponse.json({ error: "Registration not found" }, { status: 404 });
  }

  const participant = reg.participant as unknown as {
    user_id: string;
    registration_code: string;
    full_name: string;
    email: string;
    college: string;
    department: string;
    academic_year: string;
    city: string;
  };
  const event = reg.event as unknown as {
    title: string;
    event_date: string;
    start_time: string;
    end_time: string;
    venue: string;
  };
  const team = reg.team as unknown as { name: string; team_code: string } | null;

  if (participant.user_id !== ctx.userId && !ctx.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Generate opaque QR PNG (no PII inside QR payload)
  const qrPayload = JSON.stringify({
    v: 1,
    ref: reg.qr_token,
  });
  const qrBuffer = await QRCode.toBuffer(qrPayload, {
    width: 240,
    margin: 1,
    color: { dark: "#040814", light: "#FFFFFF" },
  });

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontMono = await pdfDoc.embedFont(StandardFonts.CourierBold);

  // Dark header block
  page.drawRectangle({
    x: 0,
    y: 710,
    width: 595,
    height: 132,
    color: rgb(0.024, 0.043, 0.098),
  });

  page.drawText("TECHITHON'27", {
    x: 44,
    y: 790,
    size: 26,
    font: fontBold,
    color: rgb(0.133, 0.827, 0.933),
  });
  page.drawText("ATHARVA UNIVERSITY, MUMBAI · OFFICIAL REGISTRATION PASS", {
    x: 44,
    y: 765,
    size: 10,
    font: fontBold,
    color: rgb(0.75, 0.82, 0.92),
  });
  page.drawText(`REGISTRATION ID: ${participant.registration_code}`, {
    x: 44,
    y: 734,
    size: 14,
    font: fontMono,
    color: rgb(1, 1, 1),
  });

  // Details card
  let y = 665;
  const rows: [string, string][] = [
    ["Participant Name", participant.full_name],
    ["Unique Registration ID", participant.registration_code],
    ["College / University", participant.college],
    ["Department & Year", `${participant.department} (${participant.academic_year})`],
    ["City", participant.city],
    ["Event Track", event.title],
    ["Event Date & Time", `${event.event_date} | ${event.start_time.slice(0, 5)} - ${event.end_time.slice(0, 5)} IST`],
    ["Venue", event.venue],
    [
      "Participation Type",
      team ? `Team: ${team.name} (${team.team_code})` : "Individual",
    ],
    ["Registration Status", reg.status.toUpperCase()],
  ];

  for (const [label, value] of rows) {
    page.drawText(label.toUpperCase(), {
      x: 44,
      y,
      size: 8.5,
      font: fontBold,
      color: rgb(0.4, 0.48, 0.6),
    });
    page.drawText(value.slice(0, 72), {
      x: 44,
      y: y - 15,
      size: 11.5,
      font: fontRegular,
      color: rgb(0.08, 0.12, 0.2),
    });
    page.drawLine({
      start: { x: 44, y: y - 24 },
      end: { x: 375, y: y - 24 },
      thickness: 0.6,
      color: rgb(0.88, 0.91, 0.95),
    });
    y -= 42;
  }

  // Embed QR code
  const qrImage = await pdfDoc.embedPng(qrBuffer);
  page.drawRectangle({
    x: 405,
    y: 500,
    width: 148,
    height: 185,
    borderColor: rgb(0.133, 0.827, 0.933),
    borderWidth: 1.5,
    color: rgb(0.97, 0.99, 1),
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
    color: rgb(0.05, 0.1, 0.2),
  });
  page.drawText("Scan at campus desk", {
    x: 435,
    y: 512,
    size: 7.5,
    font: fontRegular,
    color: rgb(0.4, 0.48, 0.6),
  });

  page.drawText(
    "Present this confirmation pass with your valid institutional ID at the TECHITHON'27 registration desk.",
    {
      x: 44,
      y: 70,
      size: 9,
      font: fontRegular,
      color: rgb(0.4, 0.48, 0.6),
    }
  );

  const pdfBytes = await pdfDoc.save();
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${participant.registration_code}-${reg.id.slice(0, 6)}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
