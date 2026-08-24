import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getJob, getCandidates, uploadResumes } from '../api';
import CandidateCard from '../components/CandidateCard';
import UploadZone from '../components/UploadZone';

const FILTERS = ['All', 'High (≥7)', 'Mid (4–6)', 'Low (<4)'];

function applyFilter(candidates, filter) {
  if (filter === 'High (≥7)') return candidates.filter(c => c.score >= 7);
  if (filter === 'Mid (4–6)') return candidates.filter(c => c.score >= 4 && c.score < 7);
  if (filter === 'Low (<4)')  return candidates.filter(c => c.score != null && c.score < 4);
  return candidates;
}

export default function Results() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');
  const [showUpload, setShowUpload] = useState(false);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    try {
      const [jRes, cRes] = await Promise.all([
        getJob(jobId),
        getCandidates(jobId)
      ]);
      setJob(jRes.data);
      setCandidates(cRes.data);
    } catch {
      setError('Failed to load job data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [jobId]);

  const handleAddMore = async (e) => {
    e.preventDefault();
    if (!files.length) return;
    setUploading(true);
    const formData = new FormData();
    files.forEach(f => formData.append('files', f));
    try {
      await uploadResumes(jobId, formData);
      setFiles([]);
      setShowUpload(false);
      await fetchData();
    } catch {
      setError('Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <span>Loading results...</span>
      </div>
    );
  }

  const filtered = applyFilter(candidates, filter);
  const scoredCount = candidates.filter(c => c.score != null).length;
  const avgScore = scoredCount
    ? (candidates.filter(c => c.score != null).reduce((a, c) => a + c.score, 0) / scoredCount).toFixed(1)
    : null;

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/">Dashboard</Link>
        <span className="breadcrumb-sep">›</span>
        <span>{job?.title || 'Job'}</span>
      </div>

      {/* Header */}
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div className="flex justify-between items-center">
          <div>
            <h1>{job?.title}</h1>
            <p style={{ marginTop: 4 }}>
              {candidates.length} candidate{candidates.length !== 1 ? 's' : ''} screened
              {avgScore ? ` · Avg score ${avgScore}/10` : ''}
            </p>
          </div>
          <div className="flex gap-12">
            <button
              id="add-more-btn"
              className="btn btn-secondary"
              onClick={() => setShowUpload(!showUpload)}
            >
              + Add Resumes
            </button>
            <button className="btn btn-primary" onClick={() => navigate('/new')}>
              New Job
            </button>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}

      {/* Job Description preview */}
      {job?.description && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.4px', textTransform: 'uppercase' }}>
            Job Description
          </div>
          <div style={{
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.7,
            display: '-webkit-box',
            WebkitLineClamp: 4,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {job.description}
          </div>
        </div>
      )}

      {/* Upload more */}
      {showUpload && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 14 }}>
            Add More Resumes
          </div>
          <form onSubmit={handleAddMore}>
            <UploadZone files={files} onChange={setFiles} />
            <div className="flex gap-12 mt-16">
              <button
                id="submit-more-btn"
                type="submit"
                className="btn btn-primary"
                disabled={!files.length || uploading}
              >
                {uploading ? 'Processing...' : `Screen ${files.length} Resume${files.length !== 1 ? 's' : ''}`}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => { setShowUpload(false); setFiles([]); }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      {candidates.length > 0 && (
        <div className="filters-bar">
          {FILTERS.map(f => (
            <button
              key={f}
              id={`filter-${f.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`}
              className={`filter-chip ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
              {f === 'All' && ` (${candidates.length})`}
              {f === 'High (≥7)' && ` (${candidates.filter(c => c.score >= 7).length})`}
              {f === 'Mid (4–6)' && ` (${candidates.filter(c => c.score >= 4 && c.score < 7).length})`}
              {f === 'Low (<4)' && ` (${candidates.filter(c => c.score != null && c.score < 4).length})`}
            </button>
          ))}
        </div>
      )}

      {/* Candidates */}
      {candidates.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">📄</div>
          <div className="empty-title">No resumes yet</div>
          <div className="empty-sub">Upload resumes to start screening candidates.</div>
          <button className="btn btn-primary" onClick={() => setShowUpload(true)}>
            + Upload Resumes
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">🔍</div>
          <div className="empty-title">No candidates match this filter</div>
          <div className="empty-sub">Try a different score range.</div>
        </div>
      ) : (
        <div>
          <div className="section-header">
            <span className="section-title">Ranked Candidates</span>
            <span className="section-count">{filtered.length} showing</span>
          </div>
          <div className="candidates-list">
            {filtered.map((c, i) => (
              <CandidateCard
                key={c.id}
                candidate={c}
                rank={filter === 'All' ? i + 1 : undefined}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
