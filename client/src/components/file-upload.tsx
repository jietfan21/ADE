import { useState, useRef, DragEvent, ChangeEvent, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { validateFile, formatFileSize } from "@/lib/export";
import { getSavedFormats, saveSavedFormat, updateSavedFormat, deleteSavedFormat } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, File, X, Lightbulb, Save, Trash2, Plus, Edit } from "lucide-react";
import type { SavedFormat } from "@shared/schema";

interface FileUploadProps {
  onProcessDocument: (files: File[], formatDescription: string, savedFormatId?: string) => void;
  isProcessing: boolean;
}

const MAX_FILES = 10; // Maximum number of files allowed

export function FileUpload({ onProcessDocument, isProcessing }: FileUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [formatDescription, setFormatDescription] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingFormat, setEditingFormat] = useState<SavedFormat | null>(null);
  const [newFormatName, setNewFormatName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get saved formats
  const { data: savedFormats = [], isLoading: isLoadingFormats } = useQuery({
    queryKey: ['/api/saved-formats'],
    queryFn: getSavedFormats,
  });

  // Save format mutation
  const saveFormatMutation = useMutation({
    mutationFn: saveSavedFormat,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-formats'] });
      setSaveDialogOpen(false);
      setNewFormatName("");
      toast({
        title: "Format saved successfully!",
        description: "You can now reuse this format for future documents.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to save format",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update format mutation
  const updateFormatMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: { name: string; description: string } }) => 
      updateSavedFormat(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-formats'] });
      setEditDialogOpen(false);
      setEditingFormat(null);
      setNewFormatName("");
      toast({
        title: "Format updated successfully!",
        description: "Your saved format has been updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update format",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete format mutation
  const deleteFormatMutation = useMutation({
    mutationFn: deleteSavedFormat,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-formats'] });
      toast({
        title: "Format deleted",
        description: "The saved format has been removed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete format",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleMultipleFileSelection(files);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      handleMultipleFileSelection(files);
    }
  };

  const handleMultipleFileSelection = (files: File[]) => {
    if (selectedFiles.length + files.length > MAX_FILES) {
      toast({
        title: "Too many files",
        description: `You can only upload up to ${MAX_FILES} files at once.`,
        variant: "destructive",
      });
      return;
    }

    const validFiles: File[] = [];
    const errors: string[] = [];

    for (const file of files) {
      const validation = validateFile(file);
      if (validation.isValid) {
        // Check if file already exists
        if (!selectedFiles.some(f => f.name === file.name && f.size === file.size)) {
          validFiles.push(file);
        }
      } else {
        errors.push(`${file.name}: ${validation.error}`);
      }
    }

    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles]);
      toast({
        title: "Files uploaded successfully!",
        description: `Added ${validFiles.length} file${validFiles.length > 1 ? 's' : ''}`,
      });
    }

    if (errors.length > 0) {
      toast({
        title: "Some files were skipped",
        description: errors.join(', '),
        variant: "destructive",
      });
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemoveAllFiles = () => {
    setSelectedFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleProcess = () => {
    if (selectedFiles.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select at least one file to process",
        variant: "destructive",
      });
      return;
    }

    if (!formatDescription.trim()) {
      toast({
        title: "Missing description",
        description: "Please describe the desired output format",
        variant: "destructive",
      });
      return;
    }

    // Process all selected files
    onProcessDocument(selectedFiles, formatDescription.trim(), selectedFormat || undefined);
  };

  const handleFormatSelect = (formatId: string) => {
    const format = savedFormats.find(f => f.id === formatId);
    if (format) {
      setFormatDescription(format.description);
      setSelectedFormat(formatId);
    }
  };

  const handleSaveFormat = () => {
    if (!newFormatName.trim() || !formatDescription.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide both a name and description for the format",
        variant: "destructive",
      });
      return;
    }

    saveFormatMutation.mutate({
      name: newFormatName.trim(),
      description: formatDescription.trim(),
    });
  };

  const handleEditFormat = (format: SavedFormat) => {
    setEditingFormat(format);
    setNewFormatName(format.name);
    setFormatDescription(format.description);
    setEditDialogOpen(true);
  };

  const handleUpdateFormat = () => {
    if (!editingFormat || !newFormatName.trim() || !formatDescription.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide both a name and description for the format",
        variant: "destructive",
      });
      return;
    }

    updateFormatMutation.mutate({
      id: editingFormat.id,
      updates: {
        name: newFormatName.trim(),
        description: formatDescription.trim(),
      },
    });
  };

  const handleDeleteFormat = (formatId: string) => {
    deleteFormatMutation.mutate(formatId);
    if (selectedFormat === formatId) {
      setSelectedFormat(null);
      setFormatDescription("");
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-2xl font-semibold text-foreground mb-6">Upload Document</h2>
        
        {/* File Upload Area */}
        <div className="mb-6">
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
              isDragOver
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            data-testid="upload-area"
          >
            <div className="mb-4">
              <Upload className="w-12 h-12 text-muted-foreground mx-auto" />
            </div>
            <p className="text-lg font-medium text-foreground mb-2">
              Drop your files here or click to browse
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Supports PDF, PNG, JPG, JPEG (max 10MB each, up to 10 files)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileInputChange}
              data-testid="file-input"
              multiple
            />
            <Button 
              type="button" 
              variant="secondary"
              data-testid="choose-file-button"
            >
              Choose Files
            </Button>
          </div>

          {/* File Preview */}
          {selectedFiles.length > 0 && (
            <div className="mt-4 space-y-2" data-testid="files-preview">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">
                  {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected ({selectedFiles.length}/{MAX_FILES})
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRemoveAllFiles}
                  className="text-destructive hover:text-destructive/80"
                  data-testid="remove-all-files-button"
                >
                  Clear All
                </Button>
              </div>
              {selectedFiles.map((file, index) => (
                <div key={`${file.name}-${index}`} className="p-3 bg-muted rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <File className="w-4 h-4 text-primary" />
                      <div>
                        <p className="font-medium text-foreground text-sm" data-testid={`file-name-${index}`}>
                          {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground" data-testid={`file-size-${index}`}>
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveFile(index)}
                      className="text-destructive hover:text-destructive/80"
                      data-testid={`remove-file-button-${index}`}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved Formats */}
        {savedFormats.length > 0 && (
          <div className="mb-4">
            <Label htmlFor="savedFormat" className="text-sm font-medium text-foreground mb-3 block">
              Use a saved format (optional)
            </Label>
            <div className="flex space-x-2">
              <Select value={selectedFormat || ""} onValueChange={handleFormatSelect}>
                <SelectTrigger className="flex-1" data-testid="saved-formats-select">
                  <SelectValue placeholder="Choose a saved format..." />
                </SelectTrigger>
                <SelectContent>
                  {savedFormats.map((format) => (
                    <SelectItem key={format.id} value={format.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{format.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedFormat && (
                <div className="flex space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const format = savedFormats.find(f => f.id === selectedFormat);
                      if (format) handleEditFormat(format);
                    }}
                    className="text-primary hover:text-primary/80"
                    data-testid="edit-format-button"
                    disabled={updateFormatMutation.isPending}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteFormat(selectedFormat)}
                    className="text-destructive hover:text-destructive/80"
                    data-testid="delete-format-button"
                    disabled={deleteFormatMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Format Description */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <Label htmlFor="formatDescription" className="text-sm font-medium text-foreground">
              Describe your desired output format
              <span className="text-destructive ml-1">*</span>
            </Label>
            {formatDescription.trim() && (
              <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80" data-testid="save-format-button">
                    <Save className="w-4 h-4 mr-1" />
                    Save Format
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Save Format</DialogTitle>
                    <DialogDescription>
                      Give this format description a name so you can reuse it later.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="formatName">Format Name</Label>
                      <Input
                        id="formatName"
                        placeholder="e.g., Invoice Data Extraction"
                        value={newFormatName}
                        onChange={(e) => setNewFormatName(e.target.value)}
                        data-testid="format-name-input"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setSaveDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleSaveFormat}
                      disabled={saveFormatMutation.isPending}
                      data-testid="confirm-save-format"
                    >
                      {saveFormatMutation.isPending ? "Saving..." : "Save Format"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
          
          {/* Edit Format Dialog */}
          <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Format</DialogTitle>
                <DialogDescription>
                  Update the name and description for this saved format.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="editFormatName">Format Name</Label>
                  <Input
                    id="editFormatName"
                    placeholder="e.g., Invoice Data Extraction"
                    value={newFormatName}
                    onChange={(e) => setNewFormatName(e.target.value)}
                    data-testid="edit-format-name-input"
                  />
                </div>
                <div>
                  <Label htmlFor="editFormatDescription">Description</Label>
                  <Textarea
                    id="editFormatDescription"
                    rows={4}
                    className="w-full resize-none"
                    placeholder="Describe the data extraction format..."
                    value={formatDescription}
                    onChange={(e) => setFormatDescription(e.target.value)}
                    data-testid="edit-format-description-input"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => {
                  setEditDialogOpen(false);
                  setEditingFormat(null);
                  setNewFormatName("");
                  // Reset description to the selected format's description if one is selected
                  if (selectedFormat) {
                    const format = savedFormats.find(f => f.id === selectedFormat);
                    if (format) setFormatDescription(format.description);
                  } else {
                    setFormatDescription("");
                  }
                }}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleUpdateFormat}
                  disabled={updateFormatMutation.isPending}
                  data-testid="confirm-update-format"
                >
                  {updateFormatMutation.isPending ? "Updating..." : "Update Format"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Textarea
            id="formatDescription"
            rows={6}
            className="w-full resize-none"
            placeholder="Describe exactly what data you want to extract and how to organize it:

Examples:
• For invoices: Extract Invoice Number, Date, Vendor Name, Total Amount
• For receipts: Get Store Name, Date, Items (Product, Quantity, Price), Tax, Total  
• For forms: Extract all filled fields with labels and values
• For tables: Convert to CSV with all rows and columns

Be specific about column names and data format you need."
            value={formatDescription}
            onChange={(e) => {
              setFormatDescription(e.target.value);
              setSelectedFormat(null); // Clear selection when manually editing
            }}
            data-testid="format-description"
          />
          <p className="text-xs text-muted-foreground mt-2 flex items-center">
            <Lightbulb className="w-3 h-3 text-amber-500 mr-1" />
            Be specific about the data you want to extract and how it should be organized
          </p>
        </div>

        {/* Process Button */}
        <Button
          onClick={handleProcess}
          disabled={isProcessing}
          className="w-full"
          data-testid="process-button"
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Processing...
            </>
          ) : (
            <>
              Process Document
              <Upload className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
