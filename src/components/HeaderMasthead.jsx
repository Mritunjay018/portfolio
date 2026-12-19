import { useEffect, useState } from 'react';
import { FileDown, Printer, SlidersHorizontal, Sparkles, Sun, Moon } from 'lucide-react';
import { asset } from '../lib/asset';

export default function HeaderMasthead({
  profile,
  theme,
  onToggleTheme,
  staticLevel,
  onCycleStatic,
  adminMode,
  dirty,
  onOpenStudio,
}) {
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = clock.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <>
      <div className="telemetry-strip">
        <div className="container telemetry-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="status-dot" />
            <span>{profile.availability}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <span>LOC // {profile.location}</span>
            <span>TIME // {formattedTime}</span>
            <span>STATIC // {staticLevel.toUpperCase()}</span>
          </div>
        </div>
      </div>

      <header className="masthead">
        <div className="container masthead-inner">
          <a href="#top" className="brand-lockup">
            <span className="brand-monogram">{profile.monogram || 'PF'}</span>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.94rem', lineHeight: 1.1 }}>{profile.name}</div>
              <div className="mono-label" style={{ fontSize: '0.66rem' }}>
                {profile.handle}
              </div>
            </div>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            <a className="nav-link" href="#projects">
              01 Projects
            </a>
            <a className="nav-link" href="#work">
              02 Work
            </a>
            <a className="nav-link" href="#certificates">
              03 Certificates
            </a>
            <a className="nav-link" href="#stack">
              04 Stack
            </a>
            <a className="nav-link" href="#contact">
              05 Contact
            </a>
          </nav>

          <div className="masthead-actions">
            <button
              type="button"
              className="btn btn-ghost icon-btn"
              onClick={onCycleStatic}
              title={`Static texture: ${staticLevel} (click to cycle)`}
            >
              <Sparkles size={14} />
              <span className="mono-label" style={{ color: 'inherit' }}>
                {staticLevel}
              </span>
            </button>

            <button
              type="button"
              className="btn btn-ghost icon-btn"
              onClick={onToggleTheme}
              title={`Switch to ${theme === 'paper' ? 'CRT Signal Dark' : 'Editorial Paper Light'}`}
            >
              {theme === 'paper' ? <Moon size={14} /> : <Sun size={14} />}
              <span>{theme === 'paper' ? 'Signal' : 'Paper'}</span>
            </button>

            <button
              type="button"
              className="btn btn-ghost icon-btn"
              onClick={() => window.print()}
              title="Print or Save as PDF Resume"
            >
              <Printer size={14} />
            </button>

            {profile.resumeUrl && (
              <a className="btn btn-primary" href={asset(profile.resumeUrl)} target="_blank" rel="noreferrer">
                <FileDown size={14} />
                <span>Resume</span>
              </a>
            )}

            {adminMode && (
              <button type="button" className="btn btn-accent" onClick={onOpenStudio}>
                <SlidersHorizontal size={14} />
                <span>Admin{dirty ? ' •' : ''}</span>
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
