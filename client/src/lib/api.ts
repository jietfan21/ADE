import { apiRequest } from "./queryClient";
import type { ProcessDocumentResponse, ExportRequest, SavedFormat, InsertSavedFormat, Feedback, InsertFeedback } from "@shared/schema";

export async function processDocument(files: File[], formatDescription: string, savedFormatId?: string): Promise<ProcessDocumentResponse> {
  const formData = new FormData();
  
  // Append all files
  files.forEach((file, index) => {
    formData.append(`files`, file);
  });
  
  formData.append('formatDescription', formatDescription);
  
  if (savedFormatId) {
    formData.append('savedFormatId', savedFormatId);
  }

  const response = await fetch('/api/process-document', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
  }

  return await response.json();
}

export async function exportData(exportRequest: ExportRequest): Promise<Blob> {
  const response = await fetch('/api/export', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(exportRequest),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || `Export failed: ${response.statusText}`);
  }

  return await response.blob();
}

export function downloadFile(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export async function getSavedFormats(): Promise<SavedFormat[]> {
  const response = await fetch('/api/saved-formats');
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || `Failed to get saved formats: ${response.statusText}`);
  }

  return await response.json();
}

export async function saveSavedFormat(format: InsertSavedFormat): Promise<SavedFormat> {
  const response = await fetch('/api/saved-formats', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(format),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || `Failed to save format: ${response.statusText}`);
  }

  return await response.json();
}

export async function updateSavedFormat(id: string, updates: { name: string; description: string }): Promise<SavedFormat> {
  const response = await fetch(`/api/saved-formats/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || `Failed to update format: ${response.statusText}`);
  }

  return await response.json();
}

export async function deleteSavedFormat(id: string): Promise<void> {
  const response = await fetch(`/api/saved-formats/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || `Failed to delete format: ${response.statusText}`);
  }
}

export async function saveFeedback(feedbackData: Omit<InsertFeedback, 'id'>): Promise<Feedback> {
  const response = await fetch('/api/feedback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(feedbackData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || `Failed to save feedback: ${response.statusText}`);
  }

  return await response.json();
}

export async function getFeedbackByFormat(formatId: string): Promise<Feedback[]> {
  const response = await fetch(`/api/feedback/${formatId}`);
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || `Failed to get feedback: ${response.statusText}`);
  }

  return await response.json();
}
