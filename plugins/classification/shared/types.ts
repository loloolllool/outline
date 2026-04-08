/**
 * Content classification levels for documents, ordered by sensitivity.
 */
export enum ClassificationLevel {
  Public = "public",
  Internal = "internal",
  Restricted = "restricted",
  Secret = "secret",
}

export interface DocumentClassification {
  id: string;
  documentId: string;
  level: ClassificationLevel;
  createdById: string;
  updatedAt: string;
  createdAt: string;
}

/** Color mapping for classification levels. */
export const classificationColors: Record<ClassificationLevel, string> = {
  [ClassificationLevel.Public]: "#2BC2A4",
  [ClassificationLevel.Internal]: "#3AA3E9",
  [ClassificationLevel.Restricted]: "#F5A623",
  [ClassificationLevel.Secret]: "#E04F5F",
};

