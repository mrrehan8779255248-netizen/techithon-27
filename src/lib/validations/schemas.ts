import { z } from "zod";

export const teamMemberSchema = z.object({
  name: z.string().trim().min(2, "Member name must be at least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid member email"),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,16}$/, "Enter a valid mobile number")
    .optional()
    .or(z.literal("")),
});

export const registrationSchema = z
  .object({
    eventSlug: z.string().trim().min(2, "Please select a valid event").max(80),
    fullName: z.string().trim().min(2, "Full name is required").max(120),
    email: z.string().trim().email("Valid email address is required"),
    mobile: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s]{10,16}$/, "Enter a valid 10–15 digit mobile number"),
    college: z.string().trim().min(2, "College/University name is required").max(160),
    department: z.string().trim().min(2, "Department is required").max(100),
    academicYear: z.enum([
      "FE / 1st Year",
      "SE / 2nd Year",
      "TE / 3rd Year",
      "BE / Final Year",
      "PG / Masters",
      "Other",
    ]),
    city: z.string().trim().min(2, "City is required").max(80),
    participationType: z.enum(["individual", "team"]),
    teamName: z.string().trim().max(80).optional(),
    teamMembers: z.array(teamMemberSchema).max(6).optional(),
    customAnswers: z.record(z.string(), z.string().max(400)).optional(),
    consentAccepted: z.literal(true, {
      error: "You must accept the privacy notice and festival rules",
    }),
  })
  .refine(
    (data) => {
      if (data.participationType === "team") {
        return Boolean(data.teamName && data.teamName.trim().length >= 2);
      }
      return true;
    },
    {
      message: "Team name is required for team registrations",
      path: ["teamName"],
    }
  );

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Valid email address is required"),
  subject: z.string().trim().min(3, "Subject is required").max(140),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
  website: z.string().max(0).optional(),
});

export const gameSubmitSchema = z.object({
  attemptId: z.string().min(8),
  answers: z.record(z.string(), z.union([z.string(), z.number()])),
});

export const adminRegistrationStatusSchema = z.object({
  registrationId: z.string().uuid(),
  status: z.enum(["pending", "confirmed", "waitlisted", "cancelled", "rejected"]),
  notes: z.string().max(500).optional(),
});

export const qrCheckinSchema = z.object({
  qrToken: z.string().uuid("Invalid QR token format"),
});
