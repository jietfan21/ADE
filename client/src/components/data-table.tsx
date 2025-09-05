import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { exportData, downloadFile, saveFeedback } from "@/lib/api";
import { generateExportFilename } from "@/lib/export";
import { Download, Plus, Edit, Save, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";

interface DataTableProps {
  data: Array<Record<string, any>>;
  columns: string[];
  recordCount: number;
  processingTime: number;
  onProcessAnother: () => void;
  savedFormatId?: string;
  formatDescription?: string;
  onDataUpdate?: (data: Array<Record<string, any>>, columns: string[]) => void;
}

export function DataTable({ data, columns, recordCount, processingTime, onProcessAnother, savedFormatId, formatDescription, onDataUpdate }: DataTableProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<Array<Record<string, any>>>(data);
  const [editedColumns, setEditedColumns] = useState<string[]>(columns);

  // Update edited state when props change
  useEffect(() => {
    setEditedData([...data]);
    setEditedColumns([...columns]);
  }, [data, columns]);
  const { toast } = useToast();

  // Save feedback mutation
  const saveFeedbackMutation = useMutation({
    mutationFn: saveFeedback,
    onSuccess: () => {
      // Update the UI data permanently
      onDataUpdate?.(editedData, editedColumns);
      setIsEditing(false);
      toast({
        title: "Changes saved successfully!",
        description: "Your corrections will help improve future extractions for this format.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to save changes",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleExport = async (format: 'csv' | 'xlsx') => {
    try {
      setIsExporting(true);
      
      const exportData_ = isEditing ? editedData : data;
      const exportColumns = isEditing ? editedColumns : columns;
      const blob = await exportData({
        data: exportData_,
        columns: exportColumns,
        format,
        filename: generateExportFilename('extracted-data', format)
      });

      const filename = generateExportFilename('extracted-data', format);
      downloadFile(blob, filename);

      toast({
        title: "Export successful",
        description: `${format.toUpperCase()} file downloaded successfully`,
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: error instanceof Error ? error.message : "Failed to export data",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditedData([...data]); // Create a copy for editing
    setEditedColumns([...columns]); // Create a copy of columns for editing
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedData([...data]); // Reset to original data
    setEditedColumns([...columns]); // Reset to original columns
  };

  const handleSaveFeedback = () => {
    if (!savedFormatId) {
      toast({
        title: "Cannot save feedback",
        description: "This feature is only available for saved formats.",
        variant: "destructive",
      });
      return;
    }

    saveFeedbackMutation.mutate({
      savedFormatId,
      originalData: { columns, data },
      correctedData: { columns: editedColumns, data: editedData },
      documentType: 'unknown', // We might want to pass this from the processing
    });
  };

  const handleCellEdit = (rowIndex: number, column: string, value: string) => {
    const newData = [...editedData];
    newData[rowIndex] = { ...newData[rowIndex], [column]: value };
    setEditedData(newData);
  };

  const handleColumnEdit = (columnIndex: number, newColumnName: string) => {
    const oldColumnName = editedColumns[columnIndex];
    const newColumns = [...editedColumns];
    newColumns[columnIndex] = newColumnName;
    setEditedColumns(newColumns);

    // Update all data rows to use the new column name
    if (oldColumnName !== newColumnName) {
      const newData = editedData.map(row => {
        const newRow = { ...row };
        if (oldColumnName in newRow) {
          newRow[newColumnName] = newRow[oldColumnName];
          delete newRow[oldColumnName];
        }
        return newRow;
      });
      setEditedData(newData);
    }
  };

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">No data extracted from the document.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="results-section">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Extracted Data</h2>
            {isEditing && (
              <p className="text-sm text-amber-600 mt-1">
                Editing mode - Edit column titles and data, then save feedback
              </p>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-muted-foreground" data-testid="record-count">
              {recordCount} records found
            </span>
            <div className="flex space-x-2">
              {/* Edit/Feedback buttons - only show for saved formats */}
              {savedFormatId && !isEditing && (
                <Button
                  variant="ghost"
                  onClick={handleEdit}
                  className="text-primary hover:text-primary/80"
                  data-testid="edit-button"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              )}
              
              {isEditing && (
                <>
                  <Button
                    variant="ghost"
                    onClick={handleCancelEdit}
                    disabled={saveFeedbackMutation.isPending}
                    data-testid="cancel-edit-button"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    variant="default"
                    onClick={handleSaveFeedback}
                    disabled={saveFeedbackMutation.isPending}
                    data-testid="save-feedback-button"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {saveFeedbackMutation.isPending ? 'Saving...' : 'Save'}
                  </Button>
                </>
              )}
              
              <Button
                variant="secondary"
                onClick={() => handleExport('csv')}
                disabled={isExporting}
                data-testid="download-csv"
              >
                <Download className="w-4 h-4 mr-2" />
                CSV
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleExport('xlsx')}
                disabled={isExporting}
                data-testid="download-xlsx"
              >
                <Download className="w-4 h-4 mr-2" />
                Excel
              </Button>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse" data-testid="data-table">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {(isEditing ? editedColumns : columns).map((column, index) => (
                  <th
                    key={index}
                    className="text-left py-3 px-4 font-semibold text-foreground"
                    data-testid={`column-header-${index}`}
                  >
                    {isEditing ? (
                      <Input
                        value={column}
                        onChange={(e) => handleColumnEdit(index, e.target.value)}
                        className="w-full min-w-[120px] font-semibold"
                        data-testid={`column-input-${index}`}
                        placeholder="Column name"
                      />
                    ) : (
                      column
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(isEditing ? editedData : data).map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className="border-b border-border hover:bg-muted/30 transition-colors"
                  data-testid={`table-row-${rowIndex}`}
                >
                  {(isEditing ? editedColumns : columns).map((column, colIndex) => (
                    <td
                      key={colIndex}
                      className="py-3 px-4 text-foreground"
                      data-testid={`table-cell-${rowIndex}-${colIndex}`}
                    >
                      {isEditing ? (
                        <Input
                          value={row[column] || ''}
                          onChange={(e) => handleCellEdit(rowIndex, column, e.target.value)}
                          className="w-full min-w-[100px]"
                          data-testid={`cell-input-${rowIndex}-${colIndex}`}
                        />
                      ) : (
                        row[column] || ''
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Processing time:{" "}
            <span className="font-medium" data-testid="processing-time">
              {processingTime.toFixed(1)} seconds
            </span>
          </div>
          <Button
            variant="ghost"
            onClick={onProcessAnother}
            className="text-primary hover:text-primary/80 font-medium"
            data-testid="process-another-button"
          >
            <Plus className="w-4 h-4 mr-2" />
            Process Another Document
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
