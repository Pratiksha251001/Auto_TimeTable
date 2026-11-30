import React, { useState } from 'react';
import { X, UploadCloud, FileCheck, AlertCircle } from 'lucide-react';
import { parseExcelFile, ParsedDataset } from '../utils/excelParser';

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
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls') && !file.name.endsWith('.csv')) {
      setErrorMsg('Please upload a valid Excel file (.xlsx, .xls, .csv)');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const parsedData = await parseExcelFile(file);
      if (parsedData.allocations.length === 0) {
        setErrorMsg('Could not find staff workload rows in the uploaded Excel file.');
      } else {
        onDataLoaded(parsedData);
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(`Error parsing Excel file: ${err.message || err}`);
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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-panel"
        style={{ width: '100%', maxWidth: '520px', padding: '1.8rem', position: 'relative' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <UploadCloud color="var(--accent-secondary)" size={24} />
            <h2 style={{ fontSize: '1.2rem', fontWeight: '700' }}>Import Staff & Subject Excel</h2>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          style={{
            border: isDragging ? '2px dashed var(--accent-primary)' : '2px dashed var(--border-glow)',
            borderRadius: 'var(--radius-md)',
            padding: '2.5rem 1.5rem',
            textAlign: 'center',
            background: isDragging ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.02)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.xlsx, .xls, .csv';
            input.onchange = (e: any) => {
              if (e.target.files && e.target.files.length > 0) {
                processFile(e.target.files[0]);
              }
            };
            input.click();
          }}
        >
          <UploadCloud size={44} color="var(--accent-secondary)" style={{ margin: '0 auto 0.8rem auto' }} />
          <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.3rem' }}>
            {isLoading ? 'Processing Excel File...' : 'Drag & drop Excel file here'}
          </h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Supports standard college timetable sheets (.xlsx) containing Staff names, Subjects, Classes, Classrooms & Labs.
          </p>
        </div>

        {errorMsg && (
          <div style={{ marginTop: '1rem', padding: '0.6rem', borderRadius: 'var(--radius-sm)', background: 'rgba(244, 63, 94, 0.15)', color: '#fda4af', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <AlertCircle size={16} /> {errorMsg}
          </div>
        )}

        <div style={{ marginTop: '1.2rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};
