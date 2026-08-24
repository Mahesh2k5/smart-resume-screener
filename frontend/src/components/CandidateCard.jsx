import { useState } from 'react';

function getScoreClass(score) {
  if (score >= 7) return 'high';
  if (score >= 4) return 'mid';
  return 'low';
}

function getScoreColor(score) {
  if (score >= 7) return 'var(--green)';
  if (score >= 4) return 'var(--yellow)';
  return 'var(--red)';
}

function getInitials(filename) {
  const name = filename.replace(/\.(pdf|txt)$/i, '');
  const parts = name.split(/[\s_\-\.]+/);
  return parts.slice(0, 2).map(p => p[0]?.toUpperCase() || '').join('') || '?';
}

function formatName(filename) {
  return filename.replace(/\.(pdf|txt)$/i, '').replace(/[_\-\.]+/g, ' ');
}

export default function CandidateCard({ candidate, rank }) {
  const [expanded, setExpanded] = useState(false);
  const cls = getScoreClass(candidate.score);
  const color = getScoreColor(candidate.score);
  const scorePercent = ((candidate.score / 10) * 100).toFixed(0);

  if (candidate.status === 'failed') {
    return (
      <div className="candidate-card" style={{ borderColor: 'rgba(239,68,68,0.2)' }}>
        <div className="candidate-card-header">
          <div className="candidate-avatar" style={{ background: 'var(--red-dim)', color: 'var(--red)' }}>✕</div>
          <div className="candidate-meta">
            <div className="candidate-name">{formatName(candidate.filename)}</div>
            <div className="candidate-sub">{candidate.filename}</div>
          </div>
          <span className="status-pill failed"><span className="dot" />Failed</span>
        </div>
        {candidate.error_message && (
          <div className="alert alert-error">{candidate.error_message}</div>
        )}
      </div>
    );
  }

  return (
    <div className="candidate-card">
      <div className="candidate-card-header">
        <div className="candidate-avatar">{getInitials(candidate.filename)}</div>

        <div className="candidate-meta">
          <div className="candidate-name">{formatName(candidate.filename)}</div>
          <div className="candidate-sub">
            {candidate.total_years ? `${candidate.total_years}y exp` : 'Experience N/A'}
            {candidate.education?.[0]?.degree ? ` · ${candidate.education[0].degree}` : ''}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {rank && <span className="candidate-rank">#{rank}</span>}
          <div className={`score-badge ${cls}`}>
            {candidate.score?.toFixed(1) ?? '?'}
          </div>
        </div>
      </div>

      {/* Score bar */}
      <div className="score-bar-track">
        <div
          className="score-bar-fill"
          style={{
            width: `${scorePercent}%`,
            background: `linear-gradient(90deg, ${color}88, ${color})`
          }}
        />
      </div>

      {/* Justification */}
      {candidate.justification && (
        <p className="candidate-justification" style={{ marginTop: 14 }}>
          {candidate.justification}
        </p>
      )}

      {/* Strengths */}
      {candidate.strengths?.length > 0 && (
        <div className="tags-row">
          {candidate.strengths.map((s, i) => (
            <span key={i} className="tag tag-green">✓ {s}</span>
          ))}
        </div>
      )}

      {/* Gaps */}
      {candidate.gaps?.length > 0 && (
        <div className="tags-row">
          {candidate.gaps.map((g, i) => (
            <span key={i} className="tag tag-red">✗ {g}</span>
          ))}
        </div>
      )}

      {/* Expand/collapse skills */}
      {candidate.skills?.length > 0 && (
        <>
          <button className="expand-btn" onClick={() => setExpanded(!expanded)}>
            {expanded ? '▲ Hide skills' : '▼ Show skills'}
          </button>
          {expanded && (
            <div className="candidate-skills" style={{ marginTop: 8 }}>
              {candidate.skills.slice(0, 20).map((skill, i) => (
                <span key={i} className="tag tag-blue">{skill}</span>
              ))}
              {candidate.skills.length > 20 && (
                <span className="tag tag-gray">+{candidate.skills.length - 20} more</span>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
