import { useEffect, useState } from 'react';
import { Award, ChevronLeft, ChevronRight, ExternalLink, Github, X } from 'lucide-react';
import BlueprintArtwork from './BlueprintArtwork';
import { asset, isPdf } from '../lib/asset';

export function ProjectModal({ project, allProjects, onClose, onSelectProject }) {
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    setTab('overview');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const idx = allProjects.findIndex((p) => p.id === project.id);
  const prev = idx > 0 ? allProjects[idx - 1] : null;
  const next = idx >= 0 && idx < allProjects.length - 1 ? allProjects[idx + 1] : null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={project.title}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 1.4rem',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <span className="mono-label">
            {project.code} // {project.category} · {project.year}
          </span>
          <button type="button" className="btn btn-ghost icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <div className="project-artwork-wrap" style={{ height: project.imageUrl ? '300px' : '210px' }}>
          {project.imageUrl ? (
            <img src={asset(project.imageUrl)} alt={project.title} className="project-cover-img" />
          ) : (
            <BlueprintArtwork pattern={project.blueprintPattern} />
          )}
          <span className="project-status-badge">{project.status}</span>
        </div>

        <div style={{ padding: '1.6rem', display: 'grid', gap: '1.25rem' }}>
          <div>
            <h2 className="serif-display" style={{ fontSize: '2.35rem', margin: '0 0 0.4rem' }}>
              {project.title}
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: '1rem' }}>{project.tagline}</p>
          </div>

          {project.metrics && project.metrics.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${project.metrics.length}, minmax(0, 1fr))`,
                border: '1px solid var(--line)',
              }}
            >
              {project.metrics.map((m) => (
                <div
                  key={m.label}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRight: '1px solid var(--line)',
                    background: 'var(--bg)',
                  }}
                >
                  <div className="serif-display" style={{ fontSize: '1.75rem' }}>
                    {m.value}
                  </div>
                  <div className="mono-label">{m.label}</div>
                </div>
              ))}
            </div>
          )}

          <div className="filter-tabs">
            <button
              type="button"
              className={`filter-tab ${tab === 'overview' ? 'active' : ''}`}
              onClick={() => setTab('overview')}
            >
              Overview
            </button>
            <button
              type="button"
              className={`filter-tab ${tab === 'architecture' ? 'active' : ''}`}
              onClick={() => setTab('architecture')}
              style={{ display: project.problem || project.solution ? undefined : 'none' }}
            >
              Problem &amp; Solution
            </button>
          </div>

          {tab === 'overview' ? (
            <div style={{ display: 'grid', gap: '1rem' }}>
              <p style={{ margin: 0 }}>{project.summary}</p>
              {project.highlights && project.highlights.length > 0 && (
                <ul className="timeline-bullets" style={{ margin: 0 }}>
                  {project.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              )}
              <div>
                <div className="mono-label" style={{ marginBottom: '0.5rem' }}>
                  TECHNOLOGY STACK
                </div>
                <div className="tag-list">
                  {(project.stack || []).map((tech) => (
                    <span className="tag-pill" key={tech}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div className="hairline-box" style={{ padding: '1rem', background: 'var(--bg)' }}>
                <div className="mono-label" style={{ color: 'var(--accent)', marginBottom: '0.35rem' }}>
                  CHALLENGE
                </div>
                <p style={{ margin: 0 }}>{project.problem || 'N/A'}</p>
              </div>
              <div className="hairline-box" style={{ padding: '1rem', background: 'var(--bg)' }}>
                <div className="mono-label" style={{ color: 'var(--signal-ok)', marginBottom: '0.35rem' }}>
                  ARCHITECTURE &amp; OUTCOME
                </div>
                <p style={{ margin: 0 }}>{project.solution || 'N/A'}</p>
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              borderTop: '1px solid var(--line)',
              paddingTop: '1rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              {project.liveUrl && (
                <a className="btn btn-primary" href={project.liveUrl} target="_blank" rel="noreferrer">
                  <span>Live Preview</span>
                  <ExternalLink size={14} />
                </a>
              )}
              {project.repoUrl && (
                <a className="btn" href={project.repoUrl} target="_blank" rel="noreferrer">
                  <Github size={14} />
                  <span>Source Code</span>
                </a>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={!prev}
                onClick={() => prev && onSelectProject(prev)}
                style={{ opacity: prev ? 1 : 0.4 }}
              >
                <ChevronLeft size={14} />
                <span>Prev</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={!next}
                onClick={() => next && onSelectProject(next)}
                style={{ opacity: next ? 1 : 0.4 }}
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CertificateModal({ certificate, recipientName, onClose }) {
  useEffect(() => {
    if (!certificate) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [certificate, onClose]);

  if (!certificate) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={certificate.title}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ padding: '1.4rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <span className="mono-label">
            CREDENTIAL SPECIMEN // {certificate.code}
          </span>
          <button type="button" className="btn btn-ghost icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        {certificate.fileUrl && isPdf(certificate.fileUrl, certificate.fileType) ? (
          <div style={{ display: 'grid', gap: '0.6rem' }}>
            <iframe
              src={`${asset(certificate.fileUrl)}#toolbar=0&view=FitH`}
              title={certificate.title}
              style={{ width: '100%', height: '60vh', border: '1px solid var(--line)', background: '#fff' }}
            />
            <a className="btn btn-ghost" href={asset(certificate.fileUrl)} target="_blank" rel="noreferrer" style={{ justifySelf: 'start' }}>
              Open PDF in new tab <ExternalLink size={12} />
            </a>
          </div>
        ) : certificate.fileUrl ? (
          <a href={asset(certificate.fileUrl)} target="_blank" rel="noreferrer" title="Open full size">
            <img
              src={asset(certificate.fileUrl)}
              alt={certificate.title}
              style={{ width: '100%', maxHeight: '62vh', objectFit: 'contain', border: '1px solid var(--line)', background: '#fff' }}
            />
          </a>
        ) : (
          <div className="cert-specimen-frame">
            <div className="cert-specimen-inner">
              <span className="reg-mark reg-tl" />
              <span className="reg-mark reg-tr" />
              <span className="reg-mark reg-bl" />
              <span className="reg-mark reg-br" />

              <div className="mono-label" style={{ color: 'var(--accent)', marginBottom: '0.85rem' }}>
                CERTIFICATE OF VERIFICATION · {certificate.issuer}
              </div>

              <div style={{ display: 'inline-grid', placeItems: 'center', marginBottom: '0.85rem' }}>
                <div className="cert-seal" style={{ width: 64, height: 64 }}>
                  {certificate.badgeCode || <Award size={22} />}
                </div>
              </div>

              <div className="mono-label" style={{ marginBottom: '0.35rem' }}>
                THIS CONFIRMS THAT
              </div>
              <div className="serif-display" style={{ fontSize: '2.2rem', marginBottom: '0.75rem' }}>
                {recipientName}
              </div>

              <div className="mono-label" style={{ marginBottom: '0.45rem' }}>
                HAS SUCCESSFULLY COMPLETED
              </div>
              <h3 style={{ fontSize: '1.35rem', margin: '0 auto 1.25rem', maxWidth: '34ch' }}>
                {certificate.title}
              </h3>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-around',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  borderTop: '1px solid var(--line)',
                  paddingTop: '1rem',
                }}
              >
                <div>
                  <div className="mono-label">ISSUED</div>
                  <div style={{ fontWeight: 600 }}>{certificate.date}</div>
                </div>
                <div>
                  <div className="mono-label">CREDENTIAL ID</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '0.84rem' }}>{certificate.credentialId}</div>
                </div>
                <div>
                  <div className="mono-label">DOMAIN</div>
                  <div style={{ fontWeight: 600 }}>{certificate.category}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginTop: '1.1rem',
          }}
        >
          <div className="tag-list">
            {(certificate.skills || []).map((s) => (
              <span className="tag-pill" key={s}>
                {s}
              </span>
            ))}
          </div>

          {certificate.verifyUrl && (
            <a className="btn btn-primary" href={certificate.verifyUrl} target="_blank" rel="noreferrer">
              <span>Verify Official Record</span>
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
