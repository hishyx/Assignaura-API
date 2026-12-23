import { z } from "zod";

const emptyStringToNull = (val: unknown) => {
  if (typeof val === "string" && val.trim() === "") {
    return null;
  }
  return val;
};

export const uploadGalleryImageSchema = z.object({
  title: z.preprocess(
    emptyStringToNull,
    z.string().trim().max(200).nullable().optional(),
  ),
  description: z.preprocess(
    emptyStringToNull,
    z.string().trim().max(2000).nullable().optional(),
  ),
});
