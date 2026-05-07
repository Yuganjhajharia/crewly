"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Download, FileText, ExternalLink, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ResumeViewerProps {
  isOpen: boolean;
  onClose: () => void;
  resumeUrl: string;
  contractorName: string;
}

export function ResumeViewer({ isOpen, onClose, resumeUrl, contractorName }: ResumeViewerProps) {
  const isValidUrl = Boolean(resumeUrl && resumeUrl.trim() && resumeUrl.trim().startsWith('http'));

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 sm:py-10">
          {/* Subtle blurred backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Centered Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative w-full max-w-5xl h-[85vh] bg-zinc-50 rounded-[28px] shadow-2xl flex flex-col z-10 overflow-hidden border border-white/20"
          >
            {/* Elegant Header */}
            <div className="px-6 py-4 bg-white border-b border-slate-100 flex justify-between items-center shrink-0 z-20 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/10 shadow-inner">
                  <Paperclip className="text-primary w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-[19px] leading-tight flex items-center gap-2">
                    Resume Document
                  </h3>
                  <p className="text-[14px] text-slate-500 font-medium">
                    {contractorName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {isValidUrl && (
                  <>
                    <Button
                      variant="ghost"
                      onClick={() => window.open(resumeUrl, '_blank')}
                      className="gap-2 hidden sm:flex h-10 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors font-semibold"
                    >
                      <ExternalLink size={16} /> Open in Tab
                    </Button>
                    <a href={resumeUrl} download={`${contractorName.replace(/\s+/g, "_")}_Resume.pdf`} target="_blank" rel="noopener noreferrer">
                      <Button className="gap-2 h-10 px-5 rounded-xl shadow-md hover:shadow-lg transition-all font-semibold font-sans">
                        <Download size={16} /> Download PDF
                      </Button>
                    </a>
                  </>
                )}
                <div className="w-[1px] h-8 bg-slate-200 mx-1 hidden sm:block"></div>
                <button
                  onClick={onClose}
                  className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-red-50 hover:text-red-500 transition-colors"
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Content (PDF Preview Wrapper) */}
            <div className="flex-1 relative w-full h-full p-4 sm:p-6 lg:p-8 bg-[#E5E7EB] overflow-y-auto">
              <div className="mx-auto w-full max-w-4xl h-full min-h-[600px] shadow-xl rounded-xl overflow-hidden bg-white ring-1 ring-slate-900/5">
                {isValidUrl ? (
                  <object
                    data={`${resumeUrl.trim()}#toolbar=0&navpanes=0`}
                    type="application/pdf"
                    className="w-full h-full bg-white"
                  >
                    {/* Fallback layout if object fails to load (e.g. 404 or unsupported format) */}
                    <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 bg-slate-50">
                      <div className="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center mb-6 shadow-inner">
                        <FileText size={40} className="text-slate-400" />
                      </div>
                      <h4 className="text-xl font-bold text-slate-800 mb-2">Preview Unavailable</h4>
                      <p className="text-base text-slate-500 max-w-md mx-auto mb-8 leading-relaxed">
                        The browser is unable to display this document directly, or the file link is broken.
                      </p>
                      <a href={resumeUrl} download={`${contractorName.replace(/\s+/g, "_")}_Resume.pdf`} target="_blank" rel="noopener noreferrer">
                        <Button size="lg" className="rounded-xl font-bold px-8 shadow-md">
                          <Download className="mr-2" size={20} />
                          Download to View
                        </Button>
                      </a>
                    </div>
                  </object>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 bg-white">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100">
                      <FileText size={40} className="text-slate-300" />
                    </div>
                    <p className="text-xl font-bold text-slate-800">No Resume Uploaded</p>
                    <p className="text-[15px] text-slate-500 max-w-sm mt-3">
                      {contractorName} hasn't uploaded a resume to their profile yet.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
