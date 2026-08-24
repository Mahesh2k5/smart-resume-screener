import { useRef, useState } from 'react';

const MAX_MB = 10;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadZone({ files, onChange }) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();

  const handleFiles = (incoming) => {
    const valid = Array.from(incoming).filter(f => {
      const okType = f.name.match(/\.(pdf|txt)$/i);
      const okSize = f.size <= MAX_MB * 1024 * 1024;
      return okType && okSize;
    });
    const merged = [...files, ...valid].filter(
      (f, i, arr) => arr.findIndex(x => x.name === f.name) === i
    );
    onChange(merged);
  };

  const removeFile = (name) => onChange(files.filter(f => f.name !== name));

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div>
      <div
        id="upload-zone"
        className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <div className="upload-zone-icon">📄</div>
        <div className="upload-zone-title">Drop resumes here or <span>browse files</span></div>
        <div className="upload-zone-sub">Supports PDF and TXT · Max {MAX_MB}MB per file</div>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="file-list">
          {files.map((file) => (
            <div key={file.name} className="file-item">
              <span className="file-item-icon">
                {file.name.endsWith('.pdf') ? '📕' : '📄'}
              </span>
              <span className="file-item-name">{file.name}</span>
              <span className="file-item-size">{formatBytes(file.size)}</span>
              <button
                className="file-item-remove"
                onClick={(e) => { e.stopPropagation(); removeFile(file.name); }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
