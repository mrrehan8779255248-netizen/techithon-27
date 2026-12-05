import { describe, expect, it } from "vitest";
import {
  adminRegistrationStatusSchema,
  contactInquirySchema,
  gameSubmitSchema,
  qrCheckinSchema,
  registrationSchema,
  winnerCreateSchema,
} from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/utils/rate-limit";

describe("TECHITHON'27 validation schemas", () => {
  const validUuid = "11111111-1111-4111-8111-111111111111";

  it("accepts a valid individual registration", () => {
    const res = registrationSchema.safeParse({
      eventId: validUuid,
      fullName: "Aarav Kulkarni",
      email: "aarav@atharvauniversity.edu.in",
      mobile: "+91 9876543210",
      college: "Atharva University, Mumbai",
      department: "Computer Engineering",
      academicYear: "TE / 3rd Year",
      city: "Mumbai",
      participationType: "individual",
      consentAccepted: true,
    });
    expect(res.success).toBe(true);
  });

  it("rejects team registration without a team name", () => {
    const res = registrationSchema.safeParse({
      eventId: validUuid,
      fullName: "Aarav Kulkarni",
      email: "aarav@atharvauniversity.edu.in",
      mobile: "9876543210",
      college: "Atharva University",
      department: "IT",
      academicYear: "SE / 2nd Year",
      city: "Mumbai",
      participationType: "team",
      teamName: "",
      consentAccepted: true,
    });
    expect(res.success).toBe(false);
  });

  it("rejects contact inquiry when honeypot website field is populated", () => {
    const res = contactInquirySchema.safeParse({
      name: "Bot",
      email: "bot@spam.example",
      subject: "Spam offer",
      message: "Click here for automated spam links",
      website: "https://spam.example",
    });
    expect(res.success).toBe(false);
  });

  it("validates game submission payload and QR token UUIDs", () => {
    expect(
      gameSubmitSchema.safeParse({
        attemptId: validUuid,
        answers: { q1: "201 Created", moves: 12 },
      }).success
    ).toBe(true);

    expect(qrCheckinSchema.safeParse({ qrToken: "not-a-uuid" }).success).toBe(false);
    expect(qrCheckinSchema.safeParse({ qrToken: validUuid }).success).toBe(true);
  });

  it("validates admin status and winner schemas", () => {
    expect(
      adminRegistrationStatusSchema.safeParse({
        registrationId: validUuid,
        status: "confirmed",
      }).success
    ).toBe(true);

    expect(
      winnerCreateSchema.safeParse({
        eventId: validUuid,
        position: 1,
        winnerDisplayName: "Team Horizon",
        memberNames: ["Diya", "Rohan"],
        prizeTitle: "1st Place Trophy",
        status: "published",
      }).success
    ).toBe(true);
  });

  it("enforces sliding-window rate limits", () => {
    const key = `test-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });
});
