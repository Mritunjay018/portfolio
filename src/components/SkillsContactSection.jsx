import { useState } from 'react';
import { Check, Copy, Send } from 'lucide-react';

export default function SkillsContactSection({ skillGroups, profile, onSkillJump }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setForm({ name: '', email: '', message: '' });
    }, 300);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  return (
    <>
      <section id="stack" className="section-block">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-index">04 // CAPABILITIES MATRIX</span>
              <h2 className="section-title">Technical Arsenal</h2>
            </div>
            <span className="mono-label">CLICK ANY SKILL TO FILTER MATCHING PROJECTS ↗</span>
          </div>

          <div className="skills-grid">
            {skillGroups.map((grp) => (
              <div className="skill-group-card" key={grp.group}>
                <div className="mono-label" style={{ color: 'var(--accent)', marginBottom: '0.85rem' }}>
                  {grp.group}
                </div>
                <div className="tag-list" style={{ gap: '0.45rem' }}>
                  {grp.items.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="skill-btn"
                      onClick={() => onSkillJump(item)}
                      title={`Filter projects by ${item}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="section-block">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-index">05 // SIGNAL TRANSMISSION</span>
              <h2 className="section-title">Let&apos;s Build Something Memorable</h2>
            </div>
          </div>

          <div className="contact-grid">
            <div className="hairline-box" style={{ padding: '1.6rem', display: 'grid', gap: '1.1rem' }}>
              <span className="reg-mark reg-tl" />
              <span className="reg-mark reg-br" />
              <div className="mono-label">DIRECT CHANNELS</div>
              <p style={{ margin: 0, color: 'var(--ink-soft)' }}>
                Open to entry-level Software Engineer, AI Engineer, Data Analyst, and related roles, as well as internships and project collaborations.
              </p>

              <div style={{ display: 'grid', gap: '0.6rem', borderTop: '1px solid var(--line)', paddingTop: '1rem' }}>
                <div className="mono-label">EMAIL</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <a href={`mailto:${profile.email}`} style={{ fontWeight: 600 }}>
                    {profile.email}
                  </a>
                  <button type="button" className="btn btn-ghost" onClick={copyEmail}>
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {profile.phone && (
                <div style={{ display: 'grid', gap: '0.35rem' }}>
                  <div className="mono-label">PHONE</div>
                  <a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`} style={{ fontWeight: 600 }}>
                    {profile.phone}
                  </a>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                {profile.resumeUrl && (
                  <a className="btn btn-primary" href={profile.resumeUrl} target="_blank" rel="noreferrer">
                    Resume ↓
                  </a>
                )}
                {profile.github && (
                  <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
                    GitHub ↗
                  </a>
                )}
                {profile.linkedin && (
                  <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn ↗
                  </a>
                )}
              </div>
            </div>

            <form
              className="hairline-box"
              onSubmit={handleSubmit}
              style={{ padding: '1.6rem', display: 'grid', gap: '1rem' }}
            >
              <div className="mono-label">DISPATCH NOTE</div>
              <div className="form-field">
                <label className="mono-label" htmlFor="contact-name">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  required
                  className="input-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ada Lovelace"
                />
              </div>

              <div className="form-field">
                <label className="mono-label" htmlFor="contact-email">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  className="input-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="ada@analytical.engine"
                />
              </div>

              <div className="form-field">
                <label className="mono-label" htmlFor="contact-msg">
                  Message
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  required
                  className="input-control"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell me about the project, role, or idea..."
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary">
                  <Send size={14} />
                  <span>Transmit Message</span>
                </button>
                {sent && (
                  <span className="mono-label" style={{ color: 'var(--signal-ok)' }}>
                    SIGNAL QUEUED — READY TO CONNECT VIA{' '}
                    <a
                      href={`mailto:${profile.email}?subject=Portfolio%20Inquiry`}
                      style={{ textDecoration: 'underline' }}
                    >
                      MAIL CLIENT
                    </a>
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
