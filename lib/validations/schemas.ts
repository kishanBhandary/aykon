import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(7, "Valid phone number is required").max(20),
  password: z.string().min(8, "Password must be at least 8 characters"),
  accountType: z.enum(["MEMBER", "VOLUNTEER"]),
  city: z.string().trim().max(80).optional(),
  occupation: z.string().trim().max(100).optional(),
  skills: z.array(z.string().trim().max(60)).optional(),
  availability: z.string().trim().max(120).optional(),
});

export const membershipApplicationSchema = z.object({
  tier: z.enum([
    "NATUREPRENEUR",
    "GREEN_PATRON",
    "EARTH_GUARDIAN",
    "LEGACY_AMBASSADOR",
    "GLOBAL_NATURE_LEADER",
  ]),
  address: z.string().trim().min(5, "Address is required").max(250),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z.string().trim().min(4, "Pincode is required").max(12),
  occupation: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const volunteerProfileSchema = z.object({
  skills: z.array(z.string().trim().min(1).max(60)).min(1, "Select at least one skill"),
  interests: z.array(z.string().trim().min(1).max(60)).optional().default([]),
  availability: z.string().trim().min(2, "Availability is required").max(120),
  city: z.string().trim().min(2, "City is required").max(80),
  bio: z.string().trim().max(500).optional(),
});

export const createDonationOrderSchema = z.object({
  donorName: z.string().trim().min(2, "Donor name is required").max(120),
  donorEmail: z.string().trim().email("Valid email is required"),
  donorPhone: z.string().trim().max(20).optional(),
  donorPan: z.string().trim().max(20).optional(),
  amountInr: z.number().int().min(1, "Minimum donation is INR 1 (100 paise)").max(10_000_000),
  projectId: z.string().cuid().optional().nullable(),
  purpose: z.string().trim().min(2).max(120).default("General Fund"),
  paymentType: z.enum(["Online", "UPI", "Bank Transfer", "Cash"]).optional().default("Online"),
  isAnonymous: z.boolean().optional().default(false),
});

export const verifyDonationSchema = z.object({
  donationId: z.string().min(1).optional(),
  razorpayOrderId: z.string().min(5),
  razorpayPaymentId: z.string().min(5),
  razorpaySignature: z.string().min(10),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().max(20).optional(),
  subject: z.string().trim().min(3, "Subject is required").max(150),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export const eventRegistrationSchema = z.object({
  eventId: z.string().cuid(),
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().max(20).optional(),
  roleType: z.enum(["ATTENDEE", "VOLUNTEER"]).default("ATTENDEE"),
  notes: z.string().trim().max(400).optional(),
});

export const projectSchema = z.object({
  title: z.string().trim().min(3).max(160),
  titleKn: z.string().trim().max(160).optional().nullable(),
  slug: z.string().trim().min(3).max(120),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(4000),
  descriptionKn: z.string().trim().max(4000).optional().nullable(),
  location: z.string().trim().min(2).max(160),
  targetTrees: z.number().int().min(0).default(0),
  treesPlanted: z.number().int().min(0).default(0),
  targetAmount: z.number().int().min(0).default(0),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED", "PAUSED"]).default("ACTIVE"),
  isApproved: z.boolean().default(true),
  coverImageUrl: z.string().url().optional().nullable(),
});

export const treePlantationSchema = z.object({
  projectId: z.string().cuid(),
  location: z.string().trim().min(2).max(160),
  plantationDate: z.string().min(4),
  treesCount: z.number().int().min(1).max(1_000_000),
  species: z.array(z.string().trim().min(1)).min(1),
  notes: z.string().trim().max(1000).optional(),
  verified: z.boolean().default(true),
});

export const eventSchema = z.object({
  title: z.string().trim().min(3).max(160),
  titleKn: z.string().trim().max(160).optional().nullable(),
  slug: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(4000),
  location: z.string().trim().min(2).max(200),
  startDate: z.string().min(4),
  endDate: z.string().optional().nullable(),
  capacity: z.number().int().min(1).optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  status: z.enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"]).default("UPCOMING"),
  isPublished: z.boolean().default(true),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80),
  mediaType: z.enum(["PHOTO", "VIDEO"]),
  mediaUrl: z.string().url(),
  thumbnailUrl: z.string().url().optional().nullable(),
  caption: z.string().trim().max(400).optional().nullable(),
  isPublished: z.boolean().default(true),
});

export const courseSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(4000),
  instructor: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  durationLabel: z.string().trim().max(60).optional().nullable(),
  thumbnailUrl: z.string().url().optional().nullable(),
  isPublished: z.boolean().default(true),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(3).max(160),
  titleKn: z.string().trim().max(160).optional().nullable(),
  body: z.string().trim().min(5).max(4000),
  bodyKn: z.string().trim().max(4000).optional().nullable(),
  audience: z.enum(["ALL", "MEMBERS", "VOLUNTEERS", "ADMINS", "USER"]).default("ALL"),
  sendInAppNotification: z.boolean().default(true),
});

export const womenSafetyCaseSchema = z.object({
  reporterName: z.string().trim().max(120).optional(),
  reporterPhone: z.string().trim().max(20).optional(),
  reporterEmail: z.string().trim().email("Valid email is required").optional().or(z.literal("")),
  location: z.string().trim().min(2, "Location is required").max(160),
  category: z.string().trim().min(2, "Category is required").max(80),
  urgency: z.enum(["NORMAL", "HIGH", "EMERGENCY"]).default("NORMAL"),
  description: z.string().trim().min(10, "Please describe the issue (min 10 chars)").max(3000),
  isAnonymous: z.boolean().default(false),
});
