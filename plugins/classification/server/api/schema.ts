import { z } from "zod";
import { BaseSchema } from "@server/routes/api/schema";
import { ClassificationLevel } from "../../shared/types";

export const ClassificationInfoSchema = BaseSchema.extend({
  body: z.object({
    documentId: z.string().uuid(),
  }),
});

export type ClassificationInfoReq = z.infer<typeof ClassificationInfoSchema>;

export const ClassificationUpdateSchema = BaseSchema.extend({
  body: z.object({
    documentId: z.string().uuid(),
    level: z.nativeEnum(ClassificationLevel),
  }),
});

export type ClassificationUpdateReq = z.infer<
  typeof ClassificationUpdateSchema
>;

export const ClassificationDeleteSchema = BaseSchema.extend({
  body: z.object({
    documentId: z.string().uuid(),
  }),
});

export type ClassificationDeleteReq = z.infer<
  typeof ClassificationDeleteSchema
>;
