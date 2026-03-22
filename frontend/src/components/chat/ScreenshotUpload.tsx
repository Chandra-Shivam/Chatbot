import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, Check, RotateCcw } from 'lucide-react';
import { clsx } from 'clsx';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';

interface ScreenshotUploadProps {
  onUpload: (file: File) => Promise<{ ocr_text?: string }>;
  onConfirmText: (text: string) => void;
  onCancel: () => void;
}

export default function ScreenshotUpload({ onUpload, onConfirmText, onCancel }: ScreenshotUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [editableText, setEditableText] = useState('');

  const handleDrop = useCallback(
    async (accepted: File[]) => {
      const file = accepted[0];
      if (!file) return;
      setUploading(true);
      try {
        const result = await onUpload(file);
        const text = result.ocr_text ?? '';
        setExtractedText(text);
        setEditableText(text);
      } finally {
        setUploading(false);
      }
    },
    [onUpload],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    multiple: false,
    onDrop: handleDrop,
  });

  if (uploading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-slate-400">
        <LoadingSpinner size={32} />
        <p className="mt-3 text-sm">Uploading & extracting text...</p>
      </div>
    );
  }

  if (extractedText) {
    return (
      <div className="p-4 space-y-3">
        <p className="text-sm font-medium text-slate-300">Extracted Text</p>
        <textarea
          value={editableText}
          onChange={(e) => setEditableText(e.target.value)}
          className="w-full h-32 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-50 placeholder-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
        />
        <div className="flex gap-2">
          <Button size="sm" onClick={() => onConfirmText(editableText)}>
            <Check size={14} /> Confirm
          </Button>
          <Button size="sm" variant="secondary" onClick={() => { setExtractedText(''); setEditableText(''); }}>
            <RotateCcw size={14} /> Retry
          </Button>
          <Button size="sm" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={clsx(
        'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
        isDragActive
          ? 'border-indigo-500 bg-indigo-500/10'
          : 'border-slate-600 hover:border-indigo-500/50',
      )}
    >
      <input {...getInputProps()} />
      <Camera size={32} className="mx-auto mb-3 text-slate-400" />
      <p className="text-sm text-slate-400">
        {isDragActive ? 'Drop screenshot here' : 'Drop a screenshot or click to upload'}
      </p>
    </div>
  );
}
