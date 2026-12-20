
import { z } from "zod";

export const PropertyLab3Schema = z.object({
  property_id: z.string().min(1),

  address: z.object({
    street: z.string().min(3),
    city: z.string().min(2),
    state: z.string().regex(/^[A-Z]{2}$/),
  }).strict(),

  price: z.number().finite().nonnegative(),

  bedrooms: z.number().int().nonnegative(),

  bathrooms: z.number().finite().nonnegative(),

  square_feet: z.number().int().positive(),

  amenities: z.array(z.string().min(1)),

  zip_code: z.string().regex(/^\d{5}$/),

  local_sponsors: z.array(z.string().min(1)),
}).strict();

export type PropertyLab3 = z.infer<
  typeof PropertyLab3Schema
>;

export function validatePropertyLab3(input: unknown) {
  return PropertyLab3Schema.safeParse(input);
}
