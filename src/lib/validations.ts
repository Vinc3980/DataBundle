import { z } from "zod";

export const phoneRegex = /^(024|054|020|050|027|057|026|056|059)\d{7}$/;

export const phoneSchema = z.object({
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(phoneRegex, "Enter a valid Ghana phone number (e.g. 0241234567)"),
});

export const orderSchema = z.object({
  bundleId: z.string().min(1, "Please select a bundle"),
  customerPhone: z
    .string()
    .min(1, "Phone number is required")
    .regex(phoneRegex, "Enter a valid Ghana phone number (e.g. 0241234567)"),
});

export const adminLoginSchema = z.object({
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(phoneRegex, "Enter a valid Ghana phone number"),
  password: z.string().min(1, "Password is required"),
});

export const walletTopUpSchema = z.object({
  amount: z.number().min(1, "Amount must be greater than 0"),
  note: z.string().optional(),
});

export const bundleSchema = z.object({
  networkId: z.string().min(1, "Network is required"),
  dataSize: z.string().min(1, "Data size is required"),
  validityDays: z.number().min(1, "Validity is required"),
  costPrice: z.number().min(0, "Cost price must be positive"),
  sellPrice: z.number().min(0, "Sell price must be positive"),
  isActive: z.boolean().default(true),
});
