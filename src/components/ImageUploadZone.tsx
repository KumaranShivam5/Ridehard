import React, { useState, useRef } from 'react';
import { UploadCloud, X, AlertCircle } from 'lucide-react';

interface ImageUploadZoneProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function ImageUploadZone({
  label,
  value,
  onChange,
  placeholder = 'Drag and drop an image or click to select',
}: ImageUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('File must be an image (PNG, JPG, or WEBP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('File exceeds the 2 MB maximum upload limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        onChange(dataUrl);
      }
    };
    reader.onerror = () => {
      setError('Unable to read the selected file.');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isBase64 = value.startsWith('data:image/');

  return (
    <div className="flex flex-col gap-1.5 font-sans text-xs text-stone-900">
      <div className="flex justify-between items-center">
        <label className="font-semibold text-stone-700">{label}</label>
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="text-red-700 hover:text-red-900 font-semibold text-xs transition-colors flex items-center gap-1 cursor-pointer min-h-[36px]"
          >
            <X size={13} /> Clear
          </button>
        )}
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border border-dashed p-5 text-center cursor-pointer transition-colors select-none flex flex-col items-center justify-center min-h-[132px] ${
          isDragging
            ? 'border-oxide bg-oxide/5'
            : value
            ? 'border-stone-400 bg-stone-50'
            : 'border-stone-400 bg-white hover:border-stone-900'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
          id={`manual-image-uploader-${label.replace(/[^a-zA-Z0-9]/g, '')}`}
        />

        {value ? (
          <div className="w-full flex flex-col items-center gap-2.5">
            <div className="relative w-32 h-20 border border-stone-300 bg-stone-900 overflow-hidden">
              <img
                src={value}
                alt="Uploaded preview"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <span className="text-white font-semibold text-xs">Replace</span>
              </div>
            </div>
            <div className="text-[11px] font-mono text-stone-600 max-w-[260px] truncate">
              {isBase64 ? 'Embedded image ready' : value}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <UploadCloud size={24} className={isDragging ? 'text-oxide' : 'text-stone-500'} />
            <p className="font-semibold text-stone-800 text-xs">{placeholder}</p>
            <p className="text-[11px] text-stone-500">PNG, JPG, or WEBP up to 2 MB</p>
          </div>
        )}
      </div>

      <div className="relative mt-1">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-stone-500 text-xs font-medium">
          URL
        </div>
        <input
          type="text"
          placeholder="https://..."
          value={isBase64 ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-white border border-stone-300 pl-12 pr-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 font-sans text-xs min-h-[44px]"
        />
      </div>

      {error && (
        <div className="text-xs font-medium text-red-700 flex items-center gap-1.5 mt-1 bg-red-50 p-2.5 border border-red-300">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
