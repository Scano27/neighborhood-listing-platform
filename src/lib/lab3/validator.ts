
import { z } from "zod";
import {
  PropertyLab3Schema,
} from "./property-schema";

export const PropertyCollectionSchema = z
  .array(PropertyLab3Schema)
  .min(1);

export function validatePropertyCollection(input: unknown) {
  return PropertyCollectionSchema.safeParse(input);
}
