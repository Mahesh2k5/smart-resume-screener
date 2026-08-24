import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStats, listJobs } from '../api';
import StatCard from '../components/StatCard';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function getScoreClass(score) {
  if (!score) return '';
  if (score >= 7) return 'high';
  if (score >= 4) return 'mid';
  return 'low';
}

function getScoreColor(score) {
  if (!score) return 'var(--text-muted)';
  if (score >= 7) return 'var(--green)';
  if (score >= 4) return 'var(--yellow)';
  return 'var(--red)';
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([getStats(), listJobs()])
      .then(([sRes, jRes]) => {
        setStats(sRes.data);
        setJobs(jRes.data);
      })
      .catch(() => setError('Could not reach the API. Make sure the backend is running on port 8000.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <span>Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of all your resume screening activity.</p>
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}

      {/* Stats */}
      <div className="stats-grid">
        <StatCard
          icon="💼"
          label="Total Jobs"
          value={stats?.total_jobs ?? 0}
          sub="Jobs created"
          iconStyle={{ background: 'var(--accent-dim)', color: 'var(--accent-hover)' }}
        />
        <StatCard
          icon="📄"
          label="Resumes Screened"
          value={stats?.total_resumes ?? 0}
          sub="Across all jobs"
          iconStyle={{ background: 'rgba(139,92,246,0.12)', color: '#a78bfa' }}
        />
        <StatCard
          icon="⭐"
          label="Avg Match Score"
          value={stats?.avg_score ? `${stats.avg_score}/10` : '—'}
          sub="Across scored resumes"
          iconStyle={{ background: 'var(--yellow-dim)', color: 'var(--yellow)' }}
        />
        <StatCard
          icon="🏆"
          label="Top Score"
          value={stats?.top_score ? `${stats.top_score}/10` : '—'}
          sub="Best candidate match"
          iconStyle={{ background: 'var(--green-dim)', color: 'var(--green)' }}
        />
      </div>

      {/* Jobs List */}
      <div className="section-header">
        <span className="section-title">Recent Jobs</span>
        <span className="section-count">{jobs.length} total</span>
      </div>

      {jobs.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">💼</div>
          <div className="empty-title">No jobs yet</div>
          <div className="empty-sub">Create your first job to start screening resumes.</div>
          <button id="create-first-job-btn" className="btn btn-primary" onClick={() => navigate('/new')}>
            + Create a Job
          </button>
        </div>
      ) : (
        <div className="jobs-grid">
          {jobs.map((job) => (
            <div
              key={job.id}
              id={`job-card-${job.id}`}
              className="job-card"
              onClick={() => navigate(`/jobs/${job.id}`)}
            >
              <div className="job-card-title">{job.title}</div>
              <div className="job-card-desc">{job.description}</div>
              <div className="job-card-footer">
                <div className="job-card-meta">
                  {job.resume_count} resume{job.resume_count !== 1 ? 's' : ''} · {timeAgo(job.created_at)}
                </div>
                {job.avg_score != null ? (
                  <span
                    className="job-card-score"
                    style={{ color: getScoreColor(job.avg_score) }}
                  >
                    Avg {job.avg_score}/10
                  </span>
                ) : (
                  <span className="job-card-score text-muted text-sm">No score yet</span>
                )}
              </div>
            </div>
          ))}
          {/* Add job card */}
          <div
            id="add-job-card"
            className="job-card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px dashed var(--border)',
              cursor: 'pointer',
              minHeight: 140
            }}
            onClick={() => navigate('/new')}
          >
            <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>+</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>New Job</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
