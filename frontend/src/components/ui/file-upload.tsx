"use client";

import React, { useState } from "react";
import { UploadCloud, File as FileIcon, X, CheckCircle, AlertCircle } from "lucide-react";
import { UploadDropzone } from "@uploadthing/react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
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
  label = "Upload Resume (PDF, DOC, DOCX)",
  required = false,
  value
}: FileUploadProps) {
  const [fileUrl, setFileUrl] = useState<string | null>(value || null);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (value !== undefined) {
      setFileUrl(value || null);
    }
  }, [value]);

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

      <div className={cn(
        "relative rounded-xl border-2 overflow-hidden transition-all duration-200 bg-gray-50 border-gray-200"
      )}>
        <UploadDropzone<OurFileRouter, "resumeUploader">
          endpoint="resumeUploader"
          className="border-none py-8 ut-label:text-blue-600 ut-allowed-content:text-gray-500 ut-button:bg-blue-600 ut-button:text-white ut-button:font-semibold ut-button:px-6 ut-button:py-2.5 ut-button:rounded-lg ut-button:hover:bg-blue-700 ut-button:transition-all ut-button:ut-readying:bg-blue-600/50 ut-button:ut-uploading:bg-blue-600/50"
          onClientUploadComplete={(res) => {
            if (res?.[0]) {
              setFileUrl(res[0].url);
              onUpload(res[0].url);
              setError(null);
            }
          }}
          onUploadError={(error: Error) => {
            console.error("UploadThing Error:", error);
            setError(error.message || "Failed to upload file. Please check your connection and try again.");
          }}
        />
      </div>

      {error ? (
        <div className="mt-2 flex items-start gap-1.5 text-red-500 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      ) : (
        <p className="mt-2 text-xs flex items-center justify-between text-gray-500">
          <span>Supported: PDF, DOC, DOCX</span>
          <span>Max size: 8MB</span>
        </p>
      )}
    </div>
  );
}
