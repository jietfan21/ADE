import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey(),
  filename: text("filename").notNull(),
  fileType: text("file_type").notNull(),
  formatDescription: text("format_description").notNull(),
  extractedData: jsonb("extracted_data"),
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const savedFormats = pgTable("saved_formats", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedback = pgTable("feedback", {
  id: varchar("id").primaryKey(),
  savedFormatId: varchar("saved_format_id").references(() => savedFormats.id, { onDelete: 'cascade' }).notNull(),
  originalData: jsonb("original_data").notNull(), // The original AI extraction
  correctedData: jsonb("corrected_data").notNull(), // User's corrections
  documentType: varchar("document_type", { length: 100 }), // e.g., 'pdf', 'image'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDocumentSchema = createInsertSchema(documents).pick({
  filename: true,
  fileType: true,
  formatDescription: true,
});

export const insertSavedFormatSchema = createInsertSchema(savedFormats).pick({
  name: true,
  description: true,
});

export const insertFeedbackSchema = createInsertSchema(feedback).pick({
  savedFormatId: true,
  originalData: true,
  correctedData: true,
  documentType: true,
});

// Relations
export const savedFormatsRelations = relations(savedFormats, ({ many }) => ({
  feedback: many(feedback),
}));

export const feedbackRelations = relations(feedback, ({ one }) => ({
  savedFormat: one(savedFormats, {
    fields: [feedback.savedFormatId],
    references: [savedFormats.id],
  }),
}));

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertSavedFormat = z.infer<typeof insertSavedFormatSchema>;
export type SavedFormat = typeof savedFormats.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type Feedback = typeof feedback.$inferSelect;

export interface ProcessDocumentRequest {
  file: File;
  formatDescription: string;
}

export interface ProcessDocumentResponse {
  id: string;
  extractedData: Array<Record<string, any>>;
  columns: string[];
  recordCount: number;
  processingTime: number;
}

export interface ExportRequest {
  data: Array<Record<string, any>>;
  columns: string[];
  format: 'csv' | 'xlsx';
  filename?: string;
}
