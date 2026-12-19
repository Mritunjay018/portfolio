import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, MapPin } from 'lucide-react';

export default function WorkSection({ experiences, education = [] }) {
  const [typeFilter, setTypeFilter] = useState('All');
  const [expandedId, setExpandedId] = useState(() => (experiences[0] ? experiences[0].id : null));

  const types = useMemo(() => {
    const unique = Array.from(new Set(experiences.map((e) => e.type).filter(Boolean)));
    return ['All', ...unique];
  }, [experiences]);

  const filtered = useMemo(
    () => experiences.filter((exp) => typeFilter === 'All' || exp.type === typeFilter),
    [experiences, typeFilter]
  );

  return (
    <section id="work" className="section-block">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-index">02 // EXPERIENCE DOSSIER ({filtered.length})</span>
            <h2 className="section-title">Experience &amp; Education</h2>
          </div>

          <div className="section-controls">
            <div className="filter-tabs">
              {types.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`filter-tab ${typeFilter === t ? 'active' : ''}`}
                  onClick={() => setTypeFilter(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="timeline-list">
          {filtered.map((exp) => {
            const isOpen = expandedId === exp.id;
            return (
              <article key={exp.id} className={`timeline-card ${isOpen ? 'expanded' : ''}`}>
                <button
                  type="button"
                  className="timeline-header"
                  onClick={() => setExpandedId(isOpen ? null : exp.id)}
                  aria-expanded={isOpen}
                >
                  <div>
                    <div className="mono-label" style={{ color: 'var(--accent)' }}>
                      {exp.code}
                    </div>
                    <div className="mono-label">{exp.period}</div>
                  </div>

                  <div>
                    <h3 className="timeline-role">{exp.role}</h3>
                    <div className="timeline-company">
                      {exp.company} · <span className="mono-label">{exp.type}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={12} />
                      {exp.location}
                    </span>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </button>

                {isOpen && (
                  <div className="timeline-details">
                    <p style={{ margin: 0 }}>{exp.summary}</p>
                    <ul className="timeline-bullets">
                      {(exp.highlights || []).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                    <div className="tag-list">
                      {(exp.stack || []).map((tech) => (
                        <span className="tag-pill" key={tech}>
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {education.length > 0 && (
          <div style={{ marginTop: '2.25rem' }}>
            <span className="section-index">EDUCATION</span>
            <div className="timeline-list" style={{ marginTop: '0.75rem' }}>
              {education.map((edu) => (
                <div
                  key={edu.id}
                  className="timeline-card"
                  style={{
                    padding: '1.2rem 1.4rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <h3 className="timeline-role">{edu.degree}</h3>
                    <div className="timeline-company">
                      {edu.institution}
                      {edu.location ? ` · ${edu.location}` : ''}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {edu.score && (
                      <div className="serif-display" style={{ fontSize: '1.6rem', color: 'var(--accent)' }}>
                        {edu.score}
                      </div>
                    )}
                    <div className="mono-label">{edu.period}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
