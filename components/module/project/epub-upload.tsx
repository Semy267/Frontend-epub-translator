"use client";

import { useState, useRef } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { projectService } from "@/services/projectService";
import { toast } from "sonner";

import { useAuth } from "@/components/shared/auth/auth-context";

interface EpubUploadProps {
  projectId: string;
  onUploadSuccess: (project: IProject) => void;
}

export function EpubUpload({ projectId, onUploadSuccess }: EpubUploadProps) {
  const { isGuest } = useAuth();
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (!file.name.toLowerCase().endsWith(".epub")) {
      toast.error("Format file tidak valid. Mohon pilih berkas .epub.");
      return;
    }

    // Guest file size limit: 10 MB
    if (isGuest && file.size > 10 * 1024 * 1024) {
      toast.error(
        `File terlalu besar (${(file.size / (1024 * 1024)).toFixed(1)} MB)! Mode Tamu dibatasi maksimal 10 MB. Silakan login Superadmin untuk akses tanpa batas.`,
      );
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    if (isGuest && selectedFile.size > 10 * 1024 * 1024) {
      toast.error(
        `File terlalu besar (${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB)! Mode Tamu dibatasi maksimal 10 MB. Silakan login Superadmin untuk akses tanpa batas.`,
      );
      return;
    }

    setUploading(true);
    try {
      const updatedProject = await projectService.uploadEpub(
        projectId,
        selectedFile,
      );
      toast.success("EPUB uploaded and analyzed successfully!");
      onUploadSuccess(updatedProject);
    } catch (err: any) {
      toast.error(
        err?.response?.data?.detail || "Failed to upload and parse EPUB",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
          }
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
          isDragging
            ? "border-primary bg-primary/5"
            : selectedFile
              ? "border-emerald-500/50 bg-emerald-500/5"
              : "border-border hover:border-primary/50 hover:bg-secondary/50"
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          accept=".epub"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileSelect(e.target.files[0]);
            }
          }}
        />

        {selectedFile ? (
          <div className="flex flex-col items-center justify-center gap-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-1" />
            <p className="font-semibold text-foreground text-sm">
              {selectedFile.name}
            </p>
            <p className="text-xs text-muted-foreground">
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2">
            <Upload className="h-10 w-10 text-muted-foreground mb-1" />
            <p className="font-semibold text-foreground text-sm">
              Drag & drop your EPUB file here, or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              Supports .epub files up to 100MB
            </p>
          </div>
        )}
      </div>

      {selectedFile && (
        <div className="mt-4 flex justify-end gap-3">
          <Button
            variant="outline"
            disabled={uploading}
            onClick={() => setSelectedFile(null)}
          >
            Cancel
          </Button>
          <Button onClick={handleUpload} disabled={uploading}>
            {uploading ? "Uploading & Analyzing..." : "Process EPUB"}
          </Button>
        </div>
      )}
    </div>
  );
}
