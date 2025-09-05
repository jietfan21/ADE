export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function validateFile(file: File): { isValid: boolean; error?: string } {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
  
  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: 'Invalid file type. Please upload a PDF, PNG, JPG, or JPEG file.'
    };
  }
  
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: 'File size too large. Please upload a file smaller than 10MB.'
    };
  }
  
  return { isValid: true };
}

export function generateExportFilename(baseFilename?: string, format: 'csv' | 'xlsx' = 'csv'): string {
  const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
  const base = baseFilename ? baseFilename.replace(/\.[^/.]+$/, '') : 'extracted-data';
  return `${base}-${timestamp}.${format}`;
}
