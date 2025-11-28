import React, { useState, useRef } from "react";

interface ProfileImageModalProps {
  open: boolean;
  onClose: () => void;
  onUpload: (files: File[]) => void;
}

export default function ProfileImageModal({ open, onClose, onUpload }: ProfileImageModalProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onUpload(files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onUpload(files);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xl">
      <div className="relative w-[420px] bg-[#0d1117] border border-white/10 rounded-xl shadow-xl p-6">
        
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
          onClick={onClose}
          data-testid="button-close-modal"
        >
          ✕
        </button>

        <h2 className="text-white text-lg font-semibold mb-4" data-testid="text-modal-title">
          Upload Profile Picture
        </h2>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`h-40 flex flex-col items-center justify-center 
            bg-[#111827] border border-white/10 border-dashed rounded-xl 
            cursor-pointer transition text-gray-300 ${
              isDragging ? "bg-[#1a2332]" : "hover:bg-[#1a2332]"
            }`}
          data-testid="dropzone-profile-image"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <p className="text-gray-400 text-sm">
            Drop files here or{" "}
            <span className="text-blue-400 underline">browse files</span>
          </p>
        </div>

      </div>
    </div>
  );
}
