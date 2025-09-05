import OpenAI from "openai";
import { storage } from "./storage";
import type { Feedback } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

export interface DocumentAnalysisResult {
  extractedData: Array<Record<string, any>>;
  columns: string[];
  confidence: number;
}

export async function analyzeDocument(
  base64Content: string,
  fileType: string,
  formatDescription: string,
  savedFormatId?: string
): Promise<DocumentAnalysisResult> {
  try {
    let prompt = `
You are a document analysis expert. Please analyze this ${fileType} document and extract structured data according to the user's requirements.

User's format requirements: ${formatDescription}

Instructions:
1. Extract data exactly as requested in the format description
2. Return the data as a JSON object with the following structure:
   - "columns": array of column names (strings)
   - "extractedData": array of objects where each object represents a row
   - "confidence": number between 0 and 1 indicating extraction confidence

3. Ensure all data is clean and properly formatted
4. If a field is empty or not found, use null
5. For monetary values, include currency symbols if present
6. For dates, use ISO format (YYYY-MM-DD) when possible

Example response format:
{
  "columns": ["Invoice Number", "Date", "Amount"],
  "extractedData": [
    {"Invoice Number": "INV-001", "Date": "2024-01-15", "Amount": "$1,250.00"},
    {"Invoice Number": "INV-002", "Date": "2024-01-16", "Amount": "$845.50"}
  ],
  "confidence": 0.95
}`;

    // If this is a saved format, get feedback to improve the prompt
    if (savedFormatId) {
      try {
        const feedbackList = await storage.getFeedbackByFormat(savedFormatId);
        
        if (feedbackList.length > 0) {
          prompt += `

IMPORTANT: Based on user feedback for this format, please pay special attention to the following corrections and preferences:
`;
          
          // Add examples from the feedback
          feedbackList.slice(-3).forEach((feedback, index) => { // Use last 3 feedback entries
            prompt += `

Example ${index + 1} - User corrections:
Original extraction: ${JSON.stringify(feedback.originalData)}
User's corrected version: ${JSON.stringify(feedback.correctedData)}

Please learn from these corrections and apply the same logic and formatting preferences to this document.`;
          });

          prompt += `

Based on the feedback above, ensure you match the user's preferred format, field naming conventions, data formatting, and extraction patterns. The user has specifically corrected similar documents before, so use their corrections as guidance for this extraction.`;
        }
      } catch (error) {
        console.error("Error fetching feedback for format:", error);
        // Continue without feedback if there's an error
      }
    }

    prompt += `

Please respond with valid JSON only.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt
            },
            {
              type: "image_url",
              image_url: {
                url: `data:${fileType.startsWith('image/') ? fileType : 'image/jpeg'};base64,${base64Content}`
              }
            }
          ]
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 4000,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      extractedData: result.extractedData || [],
      columns: result.columns || [],
      confidence: result.confidence || 0
    };
  } catch (error) {
    console.error("OpenAI analysis error:", error);
    throw new Error(`Failed to analyze document: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function extractTextFromPDF(base64Content: string, formatDescription: string, savedFormatId?: string): Promise<DocumentAnalysisResult> {
  // For PDF files, we'll treat them as images since GPT-5 has vision capabilities
  return analyzeDocument(base64Content, "application/pdf", formatDescription, savedFormatId);
}
