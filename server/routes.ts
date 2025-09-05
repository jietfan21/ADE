import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { randomUUID } from "crypto";
import { analyzeDocument, extractTextFromPDF } from "./openai";
import * as XLSX from 'xlsx';
import { storage } from "./storage";
import { MailService } from '@sendgrid/mail';
import type { ProcessDocumentRequest, ProcessDocumentResponse, ExportRequest } from "@shared/schema";

// Initialize SendGrid
const mailService = new MailService();
if (process.env.SENDGRID_API_KEY) {
  mailService.setApiKey(process.env.SENDGRID_API_KEY);
} else {
  console.warn('SendGrid API key not found. Email functionality will not work.');
}

interface MulterRequest extends Request {
  file?: Express.Multer.File;
  files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
}

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/jpg'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, PNG, JPG, and JPEG files are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Process document endpoint
  app.post("/api/process-document", upload.array('files', 10), async (req: MulterRequest, res) => {
    try {
      const { formatDescription, savedFormatId } = req.body;
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      if (!formatDescription || formatDescription.trim().length === 0) {
        return res.status(400).json({ error: "Format description is required" });
      }

      const startTime = Date.now();
      
      // Process all files and combine results
      const allExtractedData: any[] = [];
      let combinedColumns: string[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Convert file buffer to base64
        const base64Content = file.buffer.toString('base64');
        
        // Store document info
        const documentId = randomUUID();
        await storage.createDocument({
          id: documentId,
          filename: file.originalname,
          fileType: file.mimetype,
          formatDescription: formatDescription.trim(),
          status: 'processing',
        });

        let analysisResult;
        
        try {
          // Analyze document with OpenAI
          if (file.mimetype === 'application/pdf') {
            analysisResult = await extractTextFromPDF(base64Content, formatDescription, savedFormatId);
          } else {
            analysisResult = await analyzeDocument(base64Content, file.mimetype, formatDescription, savedFormatId);
          }
        } catch (analysisError) {
          console.error('Analysis failed for file:', file.originalname, analysisError);
          // Update document status to failed
          await storage.updateDocument(documentId, { 
            status: 'failed',
            extractedData: [],
            errorMessage: analysisError instanceof Error ? analysisError.message : 'Unknown error'
          });
          continue; // Skip this file and continue with others
        }

        if (analysisResult && analysisResult.extractedData && analysisResult.extractedData.length > 0) {
          // Set columns from the first successful file, or merge with existing
          if (combinedColumns.length === 0) {
            combinedColumns = analysisResult.columns || [];
          } else {
            // Merge columns (add any new ones)
            const newColumns = analysisResult.columns || [];
            newColumns.forEach(col => {
              if (!combinedColumns.includes(col)) {
                combinedColumns.push(col);
              }
            });
          }
          
          // Add file source information and combine data
          const fileData = analysisResult.extractedData.map((row: any) => ({
            ...row,
            _source_file: file.originalname // Add source file info
          }));
          
          allExtractedData.push(...fileData);
          
          // Update document status to completed
          await storage.updateDocument(documentId, { 
            status: 'completed',
            extractedData: analysisResult.extractedData
          });
        } else {
          // Update document status to failed
          await storage.updateDocument(documentId, { 
            status: 'failed',
            extractedData: [],
            errorMessage: 'No data could be extracted'
          });
        }
      }

      if (allExtractedData.length === 0) {
        return res.status(400).json({ 
          error: "No data could be extracted from any of the uploaded files. Please check the file formats and try again." 
        });
      }

      // Add source file column to the combined columns if we have multiple files
      if (files.length > 1 && !combinedColumns.includes('_source_file')) {
        combinedColumns.push('_source_file');
      }

      const processingTime = (Date.now() - startTime) / 1000;
      
      const response: ProcessDocumentResponse = {
        id: randomUUID(),
        extractedData: allExtractedData,
        columns: combinedColumns,
        recordCount: allExtractedData.length,
        processingTime,
      };

      console.log(`✓ Documents processed: ${files.length} files (${allExtractedData.length} total records, ${processingTime}s)`);
      
      res.json(response);
      
    } catch (error) {
      console.error('Document processing error:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Document processing failed'
      });
    }
  });

  // Export data endpoint
  app.post("/api/export", async (req, res) => {
    try {
      const { data, columns, format, filename }: ExportRequest = req.body;

      if (!data || !columns || !format) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      if (!['csv', 'xlsx'].includes(format)) {
        return res.status(400).json({ error: "Invalid format. Use 'csv' or 'xlsx'" });
      }

      const exportFilename = filename || `extracted-data-${Date.now()}`;

      if (format === 'csv') {
        // Generate CSV
        const csvHeader = columns.join(',');
        const csvRows = data.map(row => 
          columns.map(col => {
            const value = row[col];
            // Escape commas and quotes in CSV
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value || '';
          }).join(',')
        );
        
        const csvContent = [csvHeader, ...csvRows].join('\n');
        const buffer = Buffer.from(csvContent, 'utf-8');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${exportFilename}.csv"`);
        res.send(buffer);
      } else if (format === 'xlsx') {
        // Generate Excel file
        const ws = XLSX.utils.json_to_sheet(data, { header: columns });
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Data");

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${exportFilename}.xlsx"`);
        res.send(excelBuffer);
      }
    } catch (error) {
      console.error('Export error:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Export failed'
      });
    }
  });

  // Saved formats endpoints
  app.get("/api/saved-formats", async (req, res) => {
    try {
      const formats = await storage.getSavedFormats();
      res.json(formats);
    } catch (error) {
      console.error('Get saved formats error:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to get saved formats'
      });
    }
  });

  app.post("/api/saved-formats", async (req, res) => {
    try {
      const { name, description } = req.body;

      if (!name || !description) {
        return res.status(400).json({ error: "Name and description are required" });
      }

      const savedFormat = await storage.createSavedFormat({
        id: randomUUID(),
        name: name.trim(),
        description: description.trim(),
      });

      res.json(savedFormat);
    } catch (error) {
      console.error('Save format error:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to save format'
      });
    }
  });

  app.put("/api/saved-formats/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { name, description } = req.body;

      if (!name || !description) {
        return res.status(400).json({ error: "Name and description are required" });
      }

      const updatedFormat = await storage.updateSavedFormat(id, {
        name: name.trim(),
        description: description.trim(),
      });

      if (!updatedFormat) {
        return res.status(404).json({ error: "Format not found" });
      }

      res.json(updatedFormat);
    } catch (error) {
      console.error('Update format error:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to update format'
      });
    }
  });

  app.delete("/api/saved-formats/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteSavedFormat(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Delete format error:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to delete format'
      });
    }
  });

  // Feedback endpoint
  app.post("/api/feedback", async (req, res) => {
    try {
      const { savedFormatId, originalData, correctedData, documentType } = req.body;

      if (!savedFormatId || !originalData || !correctedData) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const feedback = await storage.createFeedback({
        id: randomUUID(),
        savedFormatId,
        originalData,
        correctedData,
        documentType: documentType || 'unknown',
      });

      res.json(feedback);
    } catch (error) {
      console.error('Save feedback error:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to save feedback'
      });
    }
  });

  // Support contact endpoint
  app.post("/api/support", async (req, res) => {
    try {
      const { email, message } = req.body;

      if (!message || message.trim().length === 0) {
        return res.status(400).json({ error: "Message is required" });
      }

      // Send email using SendGrid
      const emailContent = {
        to: '321ballislifeballislife@gmail.com',
        from: {
          email: '321ballislifeballislife@gmail.com',
          name: 'AutoData Extract Support'
        },
        replyTo: email && email.includes('@') ? email : '321ballislifeballislife@gmail.com',
        subject: 'Support Request from AutoData Extract',
        text: `
Support Request Details:
========================

User Email: ${email || 'Not provided'}
Message:
${message.trim()}

Timestamp: ${new Date().toISOString()}
        `,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Support Request from AutoData Extract</h2>
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #555;">Request Details</h3>
              <p><strong>User Email:</strong> ${email || '<em>Not provided</em>'}</p>
              <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
            </div>
            <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #ddd;">
              <h3 style="margin-top: 0; color: #555;">Message</h3>
              <p style="white-space: pre-line; line-height: 1.6;">${message.trim()}</p>
            </div>
          </div>
        `
      };

      if (process.env.SENDGRID_API_KEY) {
        await mailService.send(emailContent);
        console.log('Support email sent successfully');
      } else {
        console.log('SendGrid API key not available. Email content:', emailContent);
        // In development without API key, just log the email content
      }

      res.json({ success: true, message: 'Support request sent successfully' });
    } catch (error: any) {
      console.error('Send support email error:', error);
      
      // Log detailed SendGrid error
      if (error?.response?.body?.errors) {
        console.error('SendGrid errors:', JSON.stringify(error.response.body.errors, null, 2));
      }
      
      res.status(500).json({ 
        error: 'Failed to send support request',
        details: error?.response?.body?.errors?.[0]?.message || error?.message || 'Unknown error'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}