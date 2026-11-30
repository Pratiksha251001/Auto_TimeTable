import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Building2,
  CheckCircle2,
  FileCheck,
  FileSpreadsheet,
  UploadCloud,
  Users,
  X
} from 'lucide-react';
import {
  ParsedDataset,
  ParsedWorkbook,
  parseExcelFile,
  selectDepartmentDataset
} from '../utils/excelParser';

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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [parsedWorkbook, setParsedWorkbook] = useState<ParsedWorkbook | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [fileName, setFileName] = useState('');

  if (!isOpen) return null;

  const resetAndClose = () => {
    setErrorMsg(null);
    setParsedWorkbook(null);
    setSelectedDepartment('');
    setFileName('');
    setIsDragging(false);
    onClose();
  };

  const processFile = async (file: File) => {
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
      setErrorMsg('Choose an Excel or CSV file (.xlsx, .xls, .csv).');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setParsedWorkbook(null);

    try {
      const workbook = await parseExcelFile(file);
      if (workbook.departments.length === 0) {
        setErrorMsg('No department sheets with valid faculty, class, subject, and workload columns were found.');
        return;
      }

      setParsedWorkbook(workbook);
      setFileName(file.name);
      setSelectedDepartment(
        workbook.departments.find(item => item.department === 'CSE')?.department ??
        workbook.departments[0].department
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setErrorMsg(`Could not read the selected file: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file) void processFile(file);
    event.currentTarget.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) void processFile(file);
  };

  const selectedPreview = parsedWorkbook?.departments.find(
    item => item.department === selectedDepartment
  );
  const selectedRoomCount = parsedWorkbook && selectedDepartment
    ? selectDepartmentDataset(parsedWorkbook, selectedDepartment).rooms.length
    : 0;

  const importSelectedDepartment = () => {
    if (!parsedWorkbook || !selectedDepartment) return;

    try {
      onDataLoaded(selectDepartmentDataset(parsedWorkbook, selectedDepartment));
      resetAndClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setErrorMsg(`Could not import ${selectedDepartment}: ${message}`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={resetAndClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-[#E2E6EF] bg-white p-6 text-[#090A0F] shadow-2xl dark:border-[#1D202B] dark:bg-[#0A0B0F] dark:text-[#F5F7FA]"
        onClick={event => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-[#E2E6EF] pb-4 dark:border-[#1D202B]">
          <div className="flex min-w-0 items-center gap-2.5">
            {parsedWorkbook
              ? <FileSpreadsheet className="shrink-0 text-[#0077B6] dark:text-[#38B6FF]" size={22} />
              : <UploadCloud className="shrink-0 text-[#0077B6] dark:text-[#38B6FF]" size={22} />}
            <div className="min-w-0">
              <h2 id="upload-modal-title" className="text-lg font-semibold">
                {parsedWorkbook ? 'Preview & choose department' : 'Import timetable data'}
              </h2>
              <p className="mt-0.5 break-words text-xs text-[#5B6475] dark:text-[#8D95A5]">
                {parsedWorkbook ? fileName : 'Upload an Excel workbook or CSV file'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close import dialog"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#5B6475] transition-colors hover:bg-[#F2F4F8] hover:text-[#090A0F] dark:text-[#8D95A5] dark:hover:bg-[#12141C] dark:hover:text-[#F5F7FA]"
          >
            <X size={18} />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          disabled={isLoading}
          className="hidden"
        />

        {!parsedWorkbook && (
          <button
            type="button"
            onDragOver={event => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className={`flex w-full flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors disabled:cursor-wait ${
              isDragging
                ? 'border-[#0077B6] bg-[#0077B6]/10 dark:border-[#38B6FF] dark:bg-[#38B6FF]/10'
                : 'border-[#CBD2E0] bg-[#FAFAFC] hover:border-[#0077B6] dark:border-[#282C3B] dark:bg-[#030305] dark:hover:border-[#38B6FF]'
            }`}
          >
            <UploadCloud size={36} className="mb-3 text-[#0077B6] dark:text-[#38B6FF]" />
            <span className="text-sm font-semibold">
              {isLoading ? 'Reading workbook...' : 'Drop Excel or CSV file here, or click to browse'}
            </span>
            <span className="mt-1.5 text-xs text-[#5B6475] dark:text-[#8D95A5]">
              The preview detects department sheets, faculty workload, classrooms, and labs.
            </span>
          </button>
        )}

        {parsedWorkbook && selectedPreview && (
          <div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <label htmlFor="department-select" className="grid min-w-[220px] gap-1.5">
                <span className="text-xs font-semibold text-[#5B6475] dark:text-[#8D95A5]">
                  Choose the department to import
                </span>
                <select
                  id="department-select"
                  value={selectedDepartment}
                  onChange={event => setSelectedDepartment(event.target.value)}
                  className="rounded-lg border border-[#CBD2E0] bg-white px-3 py-2 text-sm text-[#090A0F] dark:border-[#282C3B] dark:bg-[#030305] dark:text-[#F5F7FA]"
                >
                  {parsedWorkbook.departments.map(item => (
                    <option key={item.department} value={item.department}>
                      {item.department}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-center gap-1.5 text-xs text-[#087A5A] dark:text-[#34D399]">
                <CheckCircle2 size={16} />
                <span>{parsedWorkbook.departments.length} department sheets detected</span>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap gap-2.5">
              <div className="min-w-[125px] flex-1 rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] p-3 dark:border-[#1D202B] dark:bg-[#030305]">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs text-[#0077B6] dark:text-[#38B6FF]">
                  <BookOpen size={15} /><span>Allocations</span>
                </div>
                <strong className="text-xl">{selectedPreview.allocations.length}</strong>
              </div>
              <div className="min-w-[125px] flex-1 rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] p-3 dark:border-[#1D202B] dark:bg-[#030305]">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs text-[#6741D9] dark:text-[#A78BFA]">
                  <Users size={15} /><span>Faculty</span>
                </div>
                <strong className="text-xl">{selectedPreview.faculty.length}</strong>
              </div>
              <div className="min-w-[125px] flex-1 rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] p-3 dark:border-[#1D202B] dark:bg-[#030305]">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs text-[#B26A00] dark:text-[#FBBF24]">
                  <Building2 size={15} /><span>Classes / rooms</span>
                </div>
                <strong className="text-xl">
                  {selectedPreview.classGroups.length} / {selectedRoomCount}
                </strong>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#E2E6EF] dark:border-[#1D202B]">
              <div className="border-b border-[#E2E6EF] px-3.5 py-3 text-sm font-semibold dark:border-[#1D202B]">
                {selectedDepartment} workload preview
                <span className="ml-2 text-xs font-normal text-[#5B6475] dark:text-[#8D95A5]">
                  Showing {Math.min(6, selectedPreview.allocations.length)} of {selectedPreview.allocations.length}
                </span>
              </div>
              <div className="max-h-[270px] overflow-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 z-10 bg-[#FAFAFC] text-[#5B6475] dark:bg-[#0A0B0F] dark:text-[#8D95A5]">
                    <tr>
                      <th className="p-2.5">Faculty</th>
                      <th className="p-2.5">Class</th>
                      <th className="p-2.5">Subject</th>
                      <th className="whitespace-nowrap p-2.5">Theory / Labs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedPreview.allocations.slice(0, 6).map(allocation => (
                      <tr key={allocation.id} className="border-t border-[#E2E6EF] dark:border-[#1D202B]">
                        <td className="whitespace-nowrap p-2.5">{allocation.facultyName}</td>
                        <td className="whitespace-nowrap p-2.5">{allocation.className}</td>
                        <td className="min-w-[180px] p-2.5">{allocation.subjectName}</td>
                        <td className="whitespace-nowrap p-2.5">
                          {allocation.theoryLectures} / {allocation.practicalBatches}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#5B6475] dark:text-[#8D95A5]">
              Only the selected department&apos;s workload will be imported. Matching classrooms,
              labs, and facilities shared with this department will be included.
            </p>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-[#D8116D]/40 bg-[#D8116D]/10 px-3 py-2.5 text-xs text-[#D8116D] dark:border-[#FF1F8E]/40 dark:bg-[#FF1F8E]/10 dark:text-[#FF3399]"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-5 flex flex-wrap justify-between gap-2.5">
          {parsedWorkbook ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setParsedWorkbook(null);
                  setSelectedDepartment('');
                  setFileName('');
                  setErrorMsg(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] px-3.5 py-2 text-xs font-medium text-[#5B6475] hover:text-[#090A0F] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]"
              >
                <ArrowLeft size={15} />
                Choose another file
              </button>
              <div className="ml-auto flex gap-2">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] px-3.5 py-2 text-xs font-medium text-[#5B6475] hover:text-[#090A0F] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={importSelectedDepartment}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0077B6] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#00669C] dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#70C9FF]"
                >
                  <FileCheck size={15} />
                  Import {selectedDepartment} data
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={resetAndClose}
              className="ml-auto rounded-lg border border-[#E2E6EF] bg-[#FAFAFC] px-3.5 py-2 text-xs font-medium text-[#5B6475] hover:text-[#090A0F] dark:border-[#1D202B] dark:bg-[#030305] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
