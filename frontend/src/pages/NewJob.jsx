import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createJob, uploadResumes } from '../api';
import UploadZone from '../components/UploadZone';

const STEPS = ['Job Details', 'Upload Resumes', 'Processing'];

export default function NewJob() {
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState([]);
  const [jobId, setJobId] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  // Step 1: Create job
  const handleCreateJob = async (e) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !description.trim()) {
      setError('Please fill in both fields.');
      return;
    }
    try {
      const res = await createJob({ title: title.trim(), description: description.trim() });
      setJobId(res.data.id);
      setStep(1);
    } catch {
      setError('Failed to create job. Is the backend running?');
    }
  };

  // Step 2: Upload & process resumes
  const handleUpload = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setError('Please add at least one resume.');
      return;
    }
    setError(null);
    setProcessing(true);
    setStep(2);

    const formData = new FormData();
    files.forEach(f => formData.append('files', f));

    try {
      const res = await uploadResumes(jobId, formData, (progressEvent) => {
        const pct = Math.round((progressEvent.loaded / progressEvent.total) * 100);
        setProgress(pct);
      });
      setResults(res.data);
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>New Job</h1>
        <p>Set up a job posting and upload resumes to screen.</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-8" style={{ marginBottom: 32 }}>
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center gap-8">
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <div style={{
                width: 26, height: 26, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.72rem', fontWeight: 700,
                background: i < step ? 'var(--green)' : i === step ? 'var(--accent)' : 'var(--bg-elevated)',
                color: i <= step ? '#fff' : 'var(--text-muted)',
                border: i > step ? '1px solid var(--border)' : 'none',
                flexShrink: 0,
                transition: 'all 0.2s ease',
              }}>
                {i < step ? '✓' : i + 1}
              </div>
              <span style={{
                fontSize: '0.82rem',
                fontWeight: i === step ? 600 : 400,
                color: i === step ? 'var(--text-primary)' : 'var(--text-muted)'
              }}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{
                width: 40, height: 1,
                background: i < step ? 'var(--green)' : 'var(--border)',
                transition: 'background 0.2s ease',
              }} />
            )}
          </div>
        ))}
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}

      {/* ── Step 0: Job Details ── */}
      {step === 0 && (
        <div className="card" style={{ maxWidth: 680 }}>
          <form id="job-details-form" onSubmit={handleCreateJob}>
            <div className="form-group">
              <label htmlFor="job-title" className="form-label">Job Title <span>*</span></label>
              <input
                id="job-title"
                className="form-input"
                placeholder="e.g. Senior Backend Engineer"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="job-description" className="form-label">Job Description <span>*</span></label>
              <textarea
                id="job-description"
                className="form-textarea"
                placeholder="Paste the full job description here. The more detail, the better the matching…"
                value={description}
                onChange={e => setDescription(e.target.value)}
                style={{ minHeight: 220 }}
                required
              />
            </div>
            <button id="create-job-btn" type="submit" className="btn btn-primary btn-lg">
              Continue →
            </button>
          </form>
        </div>
      )}

      {/* ── Step 1: Upload Resumes ── */}
      {step === 1 && (
        <div className="card" style={{ maxWidth: 680 }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
              Job created ✓
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Now upload the resumes to screen against <strong>{title}</strong>.
            </div>
          </div>

          <form id="upload-form" onSubmit={handleUpload}>
            <div className="form-group">
              <label className="form-label">Resumes <span>*</span></label>
              <UploadZone files={files} onChange={setFiles} />
            </div>

            <div className="flex gap-12" style={{ marginTop: 8 }}>
              <button
                id="upload-btn"
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={files.length === 0}
              >
                Screen {files.length > 0 ? `${files.length} Resume${files.length > 1 ? 's' : ''}` : 'Resumes'} ⚡
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => navigate(`/jobs/${jobId}`)}
              >
                Skip for now
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Step 2: Processing ── */}
      {step === 2 && (
        <div className="card" style={{ maxWidth: 680 }}>
          {processing ? (
            <div className="loading-container" style={{ padding: '40px 0' }}>
              <div className="spinner" />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
                  Analysing Resumes with Gemini...
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
                  Extracting skills, experience, and scoring candidates. This may take a moment.
                </div>
                <div className="progress-bar" style={{ width: 280 }}>
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="alert alert-success" style={{ marginBottom: 20 }}>
                ✓ {results.length} resume{results.length > 1 ? 's' : ''} screened successfully!
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
                {results.map(r => (
                  <div key={r.id} className="file-item">
                    <span className="file-item-icon">{r.status === 'done' ? '✅' : '❌'}</span>
                    <span className="file-item-name">{r.filename}</span>
                    {r.score != null && (
                      <span style={{
                        fontSize: '0.8rem', fontWeight: 700,
                        color: r.score >= 7 ? 'var(--green)' : r.score >= 4 ? 'var(--yellow)' : 'var(--red)'
                      }}>
                        {r.score.toFixed(1)}/10
                      </span>
                    )}
                    <span className={`status-pill ${r.status}`}>
                      <span className="dot" />{r.status}
                    </span>
                  </div>
                ))}
              </div>
              <button
                id="view-results-btn"
                className="btn btn-primary btn-lg"
                onClick={() => navigate(`/jobs/${jobId}`)}
              >
                View Full Results →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
