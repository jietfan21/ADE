import { type Document, type InsertDocument, type SavedFormat, type InsertSavedFormat, type Feedback, type InsertFeedback, documents, savedFormats, feedback } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  createDocument(doc: InsertDocument & { id: string; status: string }): Promise<Document>;
  updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined>;
  getDocument(id: string): Promise<Document | undefined>;
  createSavedFormat(format: InsertSavedFormat & { id: string }): Promise<SavedFormat>;
  updateSavedFormat(id: string, updates: Partial<InsertSavedFormat>): Promise<SavedFormat | undefined>;
  getSavedFormats(): Promise<SavedFormat[]>;
  deleteSavedFormat(id: string): Promise<boolean>;
  createFeedback(feedbackData: InsertFeedback & { id: string }): Promise<Feedback>;
  getFeedbackByFormat(formatId: string): Promise<Feedback[]>;
}

export class DatabaseStorage implements IStorage {
  async createDocument(doc: InsertDocument & { id: string; status: string }): Promise<Document> {
    const [document] = await db
      .insert(documents)
      .values({
        ...doc,
        extractedData: null,
        errorMessage: null,
      })
      .returning();
    return document;
  }

  async updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined> {
    const [updated] = await db
      .update(documents)
      .set(updates)
      .where(eq(documents.id, id))
      .returning();
    return updated || undefined;
  }

  async getDocument(id: string): Promise<Document | undefined> {
    const [document] = await db.select().from(documents).where(eq(documents.id, id));
    return document || undefined;
  }

  async createSavedFormat(format: InsertSavedFormat & { id: string }): Promise<SavedFormat> {
    const [savedFormat] = await db
      .insert(savedFormats)
      .values(format)
      .returning();
    return savedFormat;
  }

  async updateSavedFormat(id: string, updates: Partial<InsertSavedFormat>): Promise<SavedFormat | undefined> {
    const [updated] = await db
      .update(savedFormats)
      .set(updates)
      .where(eq(savedFormats.id, id))
      .returning();
    return updated || undefined;
  }

  async getSavedFormats(): Promise<SavedFormat[]> {
    return await db.select().from(savedFormats).orderBy(savedFormats.createdAt);
  }

  async deleteSavedFormat(id: string): Promise<boolean> {
    const result = await db.delete(savedFormats).where(eq(savedFormats.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async createFeedback(feedbackData: InsertFeedback & { id: string }): Promise<Feedback> {
    const [createdFeedback] = await db
      .insert(feedback)
      .values(feedbackData)
      .returning();
    return createdFeedback;
  }

  async getFeedbackByFormat(formatId: string): Promise<Feedback[]> {
    return await db
      .select()
      .from(feedback)
      .where(eq(feedback.savedFormatId, formatId))
      .orderBy(feedback.createdAt);
  }
}

export const storage = new DatabaseStorage();
