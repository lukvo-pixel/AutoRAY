import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, Camera, FileText, Image, X, File } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface UploadedFile {
  file: File;
  preview?: string;
  type: 'image' | 'document' | 'other';
}

interface FileUploadProps {
  files?: UploadedFile[];
  onFilesChange?: (files: UploadedFile[]) => void;
  maxFiles?: number;
  className?: string;
}

export function FileUpload({ files: controlledFiles, onFilesChange, maxFiles = 5, className = "" }: FileUploadProps) {
  const [internalFiles, setInternalFiles] = useState<UploadedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  // Use controlled files if provided, otherwise use internal state
  const uploadedFiles = controlledFiles !== undefined ? controlledFiles : internalFiles;

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const newFiles: UploadedFile[] = [];
    Array.from(files).forEach((file) => {
      if (uploadedFiles.length + newFiles.length >= maxFiles) return;

      const isImage = file.type.startsWith('image/');
      const isDocument = file.type.includes('pdf') || 
                         file.type.includes('document') || 
                         file.type.includes('text');

      const uploadedFile: UploadedFile = {
        file,
        type: isImage ? 'image' : isDocument ? 'document' : 'other'
      };

      // Create preview for images
      if (isImage) {
        const reader = new FileReader();
        reader.onload = (e) => {
          uploadedFile.preview = e.target?.result as string;
          // For controlled components, parent will re-render with updated preview
          // For uncontrolled, update internal state
          if (controlledFiles === undefined) {
            setInternalFiles(prev => {
              const updated = [...prev];
              const index = updated.findIndex(f => f.file === file);
              if (index !== -1) {
                updated[index] = uploadedFile;
              }
              return updated;
            });
          } else {
            // Notify parent of preview update
            const currentFiles = controlledFiles || [];
            const updatedWithPreview = currentFiles.map(f => 
              f.file === file ? uploadedFile : f
            );
            onFilesChange?.(updatedWithPreview);
          }
        };
        reader.readAsDataURL(file);
      }

      newFiles.push(uploadedFile);
    });

    const updated = [...uploadedFiles, ...newFiles];
    if (controlledFiles === undefined) {
      setInternalFiles(updated);
    }
    onFilesChange?.(updated);
  };

  const removeFile = (index: number) => {
    const updated = uploadedFiles.filter((_, i) => i !== index);
    if (controlledFiles === undefined) {
      setInternalFiles(updated);
    }
    onFilesChange?.(updated);
  };

  const getFileIcon = (file: UploadedFile) => {
    switch (file.type) {
      case 'image':
        return <Image className="h-4 w-4" />;
      case 'document':
        return <FileText className="h-4 w-4" />;
      default:
        return <File className="h-4 w-4" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className={className}>
      <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-6">
          {/* Upload Buttons */}
          <div className="flex flex-wrap gap-3 mb-4">
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="hover-elevate border-primary/30"
              data-testid="button-upload-file"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Files
            </Button>
            <Button
              variant="outline"
              onClick={() => cameraInputRef.current?.click()}
              className="hover-elevate border-primary/30"
              data-testid="button-take-picture"
            >
              <Camera className="h-4 w-4 mr-2" />
              Take Picture
            </Button>
          </div>

          {/* Hidden file inputs */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx,.txt"
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
          />

          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Uploaded Files ({uploadedFiles.length}/{maxFiles})
                </p>
              </div>
              
              <div className="space-y-2">
                {uploadedFiles.map((uploadedFile, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border/50 hover-elevate bg-gradient-to-r from-background to-primary/5"
                    data-testid={`file-item-${index}`}
                  >
                    {/* Preview or Icon */}
                    {uploadedFile.preview ? (
                      <img
                        src={uploadedFile.preview}
                        alt={uploadedFile.file.name}
                        className="w-12 h-12 rounded object-cover border border-primary/20"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded border border-primary/20 flex items-center justify-center bg-primary/10">
                        {getFileIcon(uploadedFile)}
                      </div>
                    )}

                    {/* File Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {uploadedFile.file.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs border-primary/20">
                          {uploadedFile.type}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatFileSize(uploadedFile.file.size)}
                        </span>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(index)}
                      className="hover-elevate"
                      data-testid={`button-remove-file-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {uploadedFiles.length === 0 && (
            <div className="text-center py-8 px-4 border-2 border-dashed border-border/50 rounded-lg bg-muted/10">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <Upload className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium mb-1">Upload files for EvoSync to analyze</p>
              <p className="text-xs text-muted-foreground mb-4">
                Images, PDFs, documents, or take a photo
              </p>
              <div className="text-xs text-muted-foreground">
                Max {maxFiles} files • Images, PDF, Word, Text
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
