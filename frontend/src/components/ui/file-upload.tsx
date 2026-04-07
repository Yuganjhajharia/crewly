"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, File as FileIcon, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onUpload: (url: string) => void;
  accept?: string;
  maxSizeMB?: number;
  label?: string;
  required?: boolean;
  value?: string;
}

export function FileUpload({
  onUpload,
  label = "Upload Resume (PDF, DOCX)",
  required = false,
  value
}: FileUploadProps) {
  const [fileUrl, setFileUrl] = useState<string | null>(value || null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (value !== undefined) {
      setFileUrl(value || null);
    }
  }, [value]);

  const handleFileChange = async (file: File) => {
    // Basic validation
    const allowedTypes = [
      'application/pdf', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];
    
    if (!allowedTypes.includes(file.type) && !file.name.endsWith('.docx') && !file.name.endsWith('.doc')) {
      setError("Please upload a PDF or Word document (.doc, .docx)");
      return;
    }

    const maxSize = 8 * 1024 * 1024; // 8MB
    if (file.size > maxSize) {
      setError("File size must be less than 8MB");
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      const response = await fetch(
        `/api/upload?filename=${encodeURIComponent(file.name)}`,
        {
          method: 'POST',
          body: file,
        }
      );

      if (!response.ok) {
        throw new Error('Upload failed. Please check your connection.');
      }

      const blob = await response.json();
      setFileUrl(blob.url);
      onUpload(blob.url);
    } catch (err: any) {
      console.error("Vercel Blob Error:", err);
      setError(err.message || "Failed to upload file. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const onDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  if (fileUrl) {
    return (
      <div className="w-full">
        <div className="flex items-center gap-3 p-4 border border-green-200 bg-green-50/50 rounded-xl relative group">
          <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">Resume Uploaded Successfully</p>
            <p className="text-xs text-green-600 font-medium">Ready for submission</p>
          </div>
          <button 
            type="button"
            onClick={() => {
              setFileUrl(null);
              onUpload("");
            }}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border border-gray-200 text-gray-500 hover:text-red-500 hover:border-red-500 flex items-center justify-center transition-colors shadow-sm"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-gray-900 flex items-center gap-1">
          {label}
          {required && <span className="text-red-500">*</span>}
        </span>
      </div>

      <div 
        onDragEnter={onDrag}
        onDragLeave={onDrag}
        onDragOver={onDrag}
        onDrop={onDrop}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-all duration-200 cursor-pointer",
          dragActive ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-gray-50 hover:border-gray-300",
          isUploading && "pointer-events-none opacity-60"
        )}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          accept=".pdf,.doc,.docx"
          onChange={(e) => {
            if (e.target.files?.[0]) handleFileChange(e.target.files[0]);
          }}
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <p className="text-sm font-medium text-gray-600">Uploading your resume...</p>
          </div>
        ) : (
          <>
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-4">
              <UploadCloud className="w-6 h-6 text-blue-600" />
            </div>
            <p className="text-sm font-semibold text-gray-900 mb-1">
              Click to upload or drag and drop
            </p>
            <p className="text-xs text-gray-500">
              PDF, DOC, DOCX up to 8MB
            </p>
          </>
        )}
      </div>

      {error ? (
        <div className="mt-2 flex items-start gap-1.5 text-red-500 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      ) : null}
    </div>
  );
}
