import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Copy, Check, FileDown, Mail, Github, Linkedin, Globe } from 'lucide-react';
import { asset } from '../lib/asset';

export default function HeroBroadsheet({ profile, activeLens, onSelectLens }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [copied, setCopied] = useState(false);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 7).toFixed(2)),
      ry: Number((x * 7).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const words = profile.headline.split(' ');
  const splitIndex = Math.max(2, Math.floor(words.length * 0.55));
  const firstHalf = words.slice(0, splitIndex).join(' ');
  const secondHalf = words.slice(splitIndex).join(' ');

  return (
    <section id="top" className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <div>
            <div className="hero-kicker">
              <span className="mono-label">PORTFOLIO // {new Date().getFullYear()}</span>
              <span className="kicker-rule" />
              <span className="mono-label">{profile.role}</span>
            </div>

            <h1 className="serif-display hero-title">
              {firstHalf} <em>{secondHalf}</em>
            </h1>

            <p className="hero-lead">{profile.subheadline}</p>

            <div className="lens-row" role="group" aria-label="Focus lenses">
              <span className="mono-label" style={{ alignSelf: 'center', marginRight: '0.25rem' }}>
                LENS:
              </span>
              {(profile.focusLenses || []).map((lens) => (
                <button
                  key={lens}
                  type="button"
                  className={`lens-pill ${activeLens === lens ? 'active' : ''}`}
                  onClick={() => onSelectLens(activeLens === lens ? '' : lens)}
                >
                  {lens}
                </button>
              ))}
            </div>

            <div className="hero-cta-row">
              <a href="#projects" className="btn btn-primary">
                <span>Explore Selected Works</span>
                <ArrowDownRight size={15} />
              </a>
              {profile.resumeUrl && (
                <a href={asset(profile.resumeUrl)} className="btn" target="_blank" rel="noreferrer">
                  <FileDown size={14} />
                  <span>Download Resume</span>
                </a>
              )}
              <a href="#certificates" className="btn btn-ghost">
                <span>Certificates</span>
              </a>
              <button type="button" className="btn btn-ghost" onClick={copyEmail}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Email Copied' : profile.email}</span>
              </button>
            </div>

            <div className="stats-ribbon">
              {(profile.stats || []).map((stat) => (
                <div className="stat-cell" key={stat.label}>
                  <div className="stat-value">{stat.value}</div>
                  <div className="mono-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <aside
            className="specimen-card"
            onMouseMove={handleMouseMove}
            onMouseLeave={resetTilt}
            style={{
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <span className="reg-mark reg-tl" />
            <span className="reg-mark reg-tr" />
            <span className="reg-mark reg-bl" />
            <span className="reg-mark reg-br" />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="mono-label">SPECIMEN // 00-ID</span>
              <span className="mono-label" style={{ color: 'var(--accent)' }}>
                VERIFIED
              </span>
            </div>

            <div className="specimen-plate">
              {profile.avatarUrl ? (
                <img src={asset(profile.avatarUrl)} alt={profile.name} className="specimen-avatar-img" />
              ) : (
                <div className="specimen-monogram-plate">
                  <div className="specimen-big-initials">{profile.monogram || 'AM'}</div>
                  <div className="mono-label">{profile.name}</div>
                  <div className="mono-label" style={{ fontSize: '0.64rem', opacity: 0.7 }}>
                    STATIC PLATE · INTERACTIVE CORE
                  </div>
                </div>
              )}
            </div>

            <div className="specimen-meta-list">
              <div className="specimen-meta-row">
                <span className="mono-label">BASE</span>
                <span>{profile.location}</span>
              </div>
              <div className="specimen-meta-row">
                <span className="mono-label">ZONE</span>
                <span>{profile.timezone}</span>
              </div>
              <div className="specimen-meta-row">
                <span className="mono-label">FOCUS</span>
                <span>{activeLens || (profile.focusLenses && profile.focusLenses[0]) || 'Engineering'}</span>
              </div>
            </div>

            <div className="social-strip">
              {profile.github && (
                <a className="btn btn-ghost" href={profile.github} target="_blank" rel="noreferrer">
                  <Github size={13} />
                  <span>GitHub</span>
                  <ArrowUpRight size={12} />
                </a>
              )}
              {profile.linkedin && (
                <a className="btn btn-ghost" href={profile.linkedin} target="_blank" rel="noreferrer">
                  <Linkedin size={13} />
                  <span>LinkedIn</span>
                  <ArrowUpRight size={12} />
                </a>
              )}
              {profile.website && (
                <a className="btn btn-ghost" href={profile.website} target="_blank" rel="noreferrer">
                  <Globe size={13} />
                  <span>Web</span>
                </a>
              )}
              <a className="btn btn-ghost" href={`mailto:${profile.email}`}>
                <Mail size={13} />
                <span>Mail</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
