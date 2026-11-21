import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../../components/common/Button.jsx';
import { api } from '../../services/api.js';

export function UploadDropzone({ onUploadSuccess, onCancel }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const MAX_SIZE_MB = 15;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    setError('');
    if (!selectedFile) return;

    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.endsWith('.pdf')) {
      setError('Only PDF files are supported.');
      return;
    }

    if (selectedFile.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File size exceeds ${MAX_SIZE_MB}MB limit.`);
      return;
    }

    setFile(selectedFile);
    if (!title) {
      setTitle(selectedFile.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' '));
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF file to upload.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (title.trim()) {
        formData.append('title', title.trim());
      }

      const res = await api.documents.upload(formData);
      if (onUploadSuccess) {
        onUploadSuccess(res.document);
      }
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-statusDanger flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!file ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-md p-8 text-center cursor-pointer transition-colors ${
            dragActive
              ? 'border-brand-700 bg-brand-50/50'
              : 'border-borderColor hover:border-brand-500 bg-brand-50/20'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleChange}
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center">
            <div className="h-12 w-12 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center mb-3">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-textColor">
              Click to browse or drag and drop your PDF
            </p>
            <p className="text-xs text-mutedText mt-1">
              Supports text-based research papers up to {MAX_SIZE_MB}MB
            </p>
          </div>
        </div>
      ) : (
        <div className="border border-borderColor rounded-md p-4 bg-brand-50/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-sm bg-brand-700 text-white flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-textColor truncate max-w-xs sm:max-w-md">
                  {file.name}
                </p>
                <p className="text-xs text-mutedText">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setTitle('');
              }}
              disabled={uploading}
              className="text-xs text-mutedText hover:text-statusDanger font-medium px-2 py-1"
            >
              Change
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-textColor block">
              Paper Title (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={uploading}
              className="w-full px-3 py-1.5 text-xs bg-surface border border-borderColor rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-700"
              placeholder="Display title for your library"
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-3">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel} disabled={uploading}>
            Cancel
          </Button>
        )}
        <Button onClick={handleUpload} loading={uploading} disabled={!file}>
          {uploading ? 'Processing PDF...' : 'Upload & Process'}
        </Button>
      </div>
    </div>
  );
}
