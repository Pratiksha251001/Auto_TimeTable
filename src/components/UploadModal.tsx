import React, { useState } from 'react';
import { AlertCircle, UploadCloud, X } from 'lucide-react';
import { ParsedDataset, parseExcelFile } from '../utils/excelParser';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataLoaded: (data: ParsedDataset) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onDataLoaded
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const processFile = async (file: File) => {
    if (
      !file.name.endsWith('.xlsx') &&
      !file.name.endsWith('.xls') &&
      !file.name.endsWith('.csv')
    ) {
      setErrorMsg('Please upload a valid Excel or CSV file (.xlsx, .xls, .csv).');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const parsedData = await parseExcelFile(file);
      if (parsedData.allocations.length === 0) {
        setErrorMsg('No staff workload rows were found in the uploaded file.');
      } else {
        onDataLoaded(parsedData);
        onClose();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setErrorMsg(`Could not parse file: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const openFilePicker = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls,.csv';
    input.onchange = e => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files.length > 0) {
        processFile(target.files[0]);
      }
    };
    input.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#E2E6EF] bg-white p-6 shadow-2xl dark:border-[#1D202B] dark:bg-[#0A0B0F]"
        onClick={e => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between border-b border-[#E2E6EF] pb-4 dark:border-[#1D202B]">
          <h2
            id="upload-modal-title"
            className="text-lg font-semibold text-[#090A0F] dark:text-[#F5F7FA]"
          >
            Import Timetable Sheet
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5B6475] transition-colors hover:bg-[#F2F4F8] hover:text-[#090A0F] dark:text-[#8D95A5] dark:hover:bg-[#12141C] dark:hover:text-[#F5F7FA]"
          >
            <X size={18} />
          </button>
        </div>

        <button
          type="button"
          onDragOver={e => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={openFilePicker}
          className={`flex w-full flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors ${
            isDragging
              ? 'border-[#0077B6] bg-[#0077B6]/10 dark:border-[#38B6FF] dark:bg-[#38B6FF]/10'
              : 'border-[#CBD2E0] bg-[#FAFAFC] hover:border-[#0077B6] dark:border-[#282C3B] dark:bg-[#030305] dark:hover:border-[#38B6FF]'
          }`}
        >
          <UploadCloud size={36} className="mb-3 text-[#0077B6] dark:text-[#38B6FF]" />
          <span className="text-sm font-semibold text-[#090A0F] dark:text-[#F5F7FA]">
            {isLoading ? 'Reading workbook...' : 'Drop Excel or CSV file here, or click to browse'}
          </span>
          <span className="mt-1.5 text-xs text-[#5B6475] dark:text-[#8D95A5]">
            Classes are automatically categorized into 1st, 2nd, 3rd, and 4th Year.
          </span>
        </button>

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#D8116D]/40 bg-[#D8116D]/10 px-3 py-2.5 text-xs text-[#D8116D] dark:border-[#FF1F8E]/40 dark:bg-[#FF1F8E]/10 dark:text-[#FF3399]">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] px-4 text-xs font-medium text-[#5B6475] hover:text-[#090A0F] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
