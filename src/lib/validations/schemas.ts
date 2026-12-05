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
    eventId: z.string().uuid("Please select a valid event"),
    fullName: z.string().trim().min(2, "Full name is required").max(120),
    email: z.string().trim().email("Valid email address is required"),
    mobile: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s]{10,16}$/, "Enter a valid 10–15 digit mobile number"),
    college: z.string().trim().min(2, "College/University name is required").max(160),
    department: z.string().trim().min(2, "Department is required").max(100),
    academicYear: z.enum(["FE / 1st Year", "SE / 2nd Year", "TE / 3rd Year", "BE / Final Year", "PG / Masters", "Other"]),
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
  website: z.string().max(0).optional(), // Honeypot field against spam bots
});

export const gameSubmitSchema = z.object({
  attemptId: z.string().uuid(),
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

export const eventUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  categoryId: z.string().uuid().nullable(),
  slug: z.string().trim().min(3).max(80).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(3).max(140),
  shortDescription: z.string().trim().min(10).max(280),
  description: z.string().trim().min(20).max(4000),
  rules: z.string().trim().min(10).max(4000),
  eligibility: z.string().trim().min(5).max(500),
  bannerUrl: z.string().trim().optional().nullable(),
  participationMode: z.enum(["individual", "team", "both"]),
  minTeamSize: z.number().int().min(1).max(10),
  maxTeamSize: z.number().int().min(1).max(10),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().min(4),
  endTime: z.string().min(4),
  venue: z.string().trim().min(2).max(200),
  registrationDeadline: z.string().min(10),
  capacity: z.number().int().min(1).max(5000),
  isRegistrationOpen: z.boolean(),
  isFeatured: z.boolean(),
  isArchived: z.boolean().optional(),
  organizingDepartment: z.string().trim().min(2).max(160),
  contactPerson: z.string().trim().min(2).max(120),
  contactEmail: z.string().trim().email().optional().nullable().or(z.literal("")),
  prizeFirst: z.string().trim().max(200).optional(),
  prizeSecond: z.string().trim().max(200).optional(),
  prizeThird: z.string().trim().max(200).optional(),
});

export const winnerCreateSchema = z.object({
  eventId: z.string().uuid(),
  position: z.number().int().min(1).max(3),
  winnerDisplayName: z.string().trim().min(2).max(140),
  memberNames: z.array(z.string().trim().min(1)).max(10),
  prizeTitle: z.string().trim().min(2).max(160),
  announcementText: z.string().trim().max(1000).optional(),
  photoUrl: z.string().trim().optional().nullable(),
  status: z.enum(["provisional", "published", "unpublished"]),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(3).max(160),
  content: z.string().trim().min(10).max(3000),
  category: z.enum(["notice", "registration", "schedule", "competition", "winner"]),
  isPinned: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const sponsorSchema = z.object({
  name: z.string().trim().min(2).max(120),
  category: z.enum(["Title", "Platinum", "Gold", "Silver", "Academic", "Community", "Partner"]),
  logoUrl: z.string().trim().optional().nullable(),
  websiteUrl: z.string().trim().url().optional().or(z.literal("")),
  description: z.string().trim().max(400).optional(),
  sortOrder: z.number().int().min(0).max(999).default(0),
});
