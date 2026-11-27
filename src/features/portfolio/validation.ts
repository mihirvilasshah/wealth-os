import { z } from "zod";

export const amountSchema = z.string().trim().regex(/^\d{1,16}(\.\d{1,2})?$/, "Use a non-negative INR amount with at most 2 decimal places.");
export const dateSchema = z.iso.date().refine((value) => value <= new Date().toISOString().slice(0, 10), "Valuation date cannot be in the future.");
export const assetSchema = z.object({
  portfolioId: z.uuid(),
  name: z.string().trim().min(1).max(100),
  kind: z.enum(["asset", "liability"]),
  categoryId: z.string().min(1).max(50),
  sourceLabel: z.string().trim().min(1).max(80),
  amount: z.union([z.literal(""), amountSchema]),
  effectiveOn: dateSchema,
  source: z.string().trim().min(1).max(120)
});
export const valuationSchema = z.object({
  portfolioId: z.uuid(),
  assetId: z.uuid(),
  amount: amountSchema,
  effectiveOn: dateSchema,
  source: z.string().trim().min(1).max(120)
});
export type FormState = { error?: string; success?: string };
