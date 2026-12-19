import { useMemo, useState } from 'react';
import { Award, ExternalLink, Eye, FileText } from 'lucide-react';
import { asset, isPdf } from '../lib/asset';

export default function CertificatesSection({ certificates, onSelectCertificate }) {
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(certificates.map((c) => c.category).filter(Boolean)));
    return ['All', ...unique];
  }, [certificates]);

  const filtered = useMemo(
    () => certificates.filter((c) => category === 'All' || c.category === category),
    [certificates, category]
  );

  return (
    <section id="certificates" className="section-block">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-index">03 // CREDENTIAL VAULT ({filtered.length})</span>
            <h2 className="section-title">Certificates &amp; Verifications</h2>
          </div>

          <div className="section-controls">
            <div className="filter-tabs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-tab ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="cert-grid">
          {filtered.map((cert) => (
            <article
              key={cert.id}
              className="cert-card"
              onClick={() => onSelectCertificate(cert)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectCertificate(cert);
                }
              }}
            >
              {cert.fileUrl && !isPdf(cert.fileUrl, cert.fileType) && (
                <div className="cert-thumb">
                  <img src={asset(cert.fileUrl)} alt={cert.title} loading="lazy" />
                </div>
              )}

              <div className="cert-top">
                <div>
                  <div className="mono-label" style={{ color: 'var(--accent)', marginBottom: '0.25rem' }}>
                    {cert.code} · {cert.category}
                  </div>
                  <h3 className="cert-title">{cert.title}</h3>
                </div>
                <div className="cert-seal" title={cert.issuer}>
                  {cert.badgeCode || <Award size={18} />}
                </div>
              </div>

              <div style={{ fontSize: '0.9rem', color: 'var(--ink-soft)' }}>
                Issued by <strong style={{ color: 'var(--ink)' }}>{cert.issuer}</strong>
                {cert.date ? ` · ${cert.date}` : ''}
              </div>

              {cert.credentialId && (
                <div className="mono-label" style={{ fontSize: '0.68rem', wordBreak: 'break-all' }}>
                  ID: {cert.credentialId}
                </div>
              )}

              <div className="tag-list">
                {(cert.skills || []).map((skill) => (
                  <span className="tag-pill" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>

              <div className="project-card-footer" style={{ marginTop: 'auto' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  {cert.fileUrl && isPdf(cert.fileUrl, cert.fileType) ? <FileText size={13} /> : <Eye size={13} />}
                  {cert.fileUrl ? (isPdf(cert.fileUrl, cert.fileType) ? 'VIEW PDF' : 'VIEW CERTIFICATE') : 'DETAILS'}
                </span>
                {cert.verifyUrl && (
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--accent)' }}
                  >
                    VERIFY <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
