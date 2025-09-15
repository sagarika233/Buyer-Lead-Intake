import { z } from "zod";

export const buyerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(80, "Full name must be less than 80 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().regex(/^\d{10,15}$/, "Phone must be 10-15 digits"),
  city: z.enum(["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"]),
  propertyType: z.enum(["Apartment", "Villa", "Plot", "Office", "Retail"]),
  bhk: z.enum(["Studio", "BHK1", "BHK2", "BHK3", "BHK4"]).optional(),
  purpose: z.enum(["Buy", "Rent"]),
  budgetMin: z.number().int().min(0, "Budget minimum must be positive").optional(),
  budgetMax: z.number().int().min(0, "Budget maximum must be positive").optional(),
  timeline: z.enum(["ZeroToThreeMonths", "ThreeToSixMonths", "MoreThanSixMonths", "Exploring"]),
  source: z.enum(["Website", "Referral", "WalkIn", "Call", "Other"]),
  notes: z.string().max(1000, "Notes must be less than 1000 characters").optional(),
  tags: z.array(z.string()).optional(),
}).refine((data) => {
  // BHK is required only for Apartment and Villa
  if (data.propertyType === "Apartment" || data.propertyType === "Villa") {
    return data.bhk !== undefined;
  }
  return true;
}, {
  message: "BHK is required for Apartment and Villa",
  path: ["bhk"],
}).refine((data) => {
  // budgetMax must be >= budgetMin if both are present
  if (data.budgetMin !== undefined && data.budgetMax !== undefined) {
    return data.budgetMax >= data.budgetMin;
  }
  return true;
}, {
  message: "Budget maximum must be greater than or equal to budget minimum",
  path: ["budgetMax"],
});

export const buyerUpdateSchema = buyerSchema.partial().extend({
  id: z.string().cuid(),
  updatedAt: z.date(),
});

export const csvRowSchema = buyerSchema.extend({
  status: z.enum(["New", "Qualified", "Contacted", "Visited", "Negotiation", "Converted", "Dropped"]).optional(),
});

export type BuyerInput = z.infer<typeof buyerSchema>;
export type BuyerUpdate = z.infer<typeof buyerUpdateSchema>;
export type CSVRow = z.infer<typeof csvRowSchema>;