import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CloudUpload,
  Download,
  Github,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { asset, isPdf, registerPreview } from '../lib/asset';
import {
  fetchPublicRepos,
  fileToBase64,
  loadCfg,
  publishCommit,
  saveCfg,
  textToBase64,
  verifyAccess,
} from '../lib/github';

const DATA_PATH = 'src/data/portfolio.json';

const slugify = (s) =>
  String(s || 'file')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'file';

/* ---------- field specs for each section ---------- */
const PATTERNS = ['wave', 'grid', 'nodes', 'circuit', 'static'];

const PROJECT_FIELDS = [
  { key: 'title', label: 'Title' },
  { key: 'tagline', label: 'Tagline (one line)' },
  { key: 'category', label: 'Category (e.g. AI / LLM)' },
  { key: 'year', label: 'Year', half: true },
  { key: 'status', label: 'Status', half: true },
  { key: 'summary', label: 'Summary', type: 'textarea' },
  { key: 'highlights', label: 'Key points (one per line)', type: 'lines' },
  { key: 'problem', label: 'Problem', type: 'textarea' },
  { key: 'solution', label: 'Solution', type: 'textarea' },
  { key: 'metrics', label: 'Metrics (one per line: Label: Value)', type: 'metrics' },
  { key: 'stack', label: 'Tech stack (comma separated)', type: 'list' },
  { key: 'repoUrl', label: 'GitHub URL' },
  { key: 'liveUrl', label: 'Live demo URL' },
  { key: 'imageUrl', label: 'Screenshot / cover image', type: 'file', accept: 'image/*', folder: 'projects' },
  { key: 'blueprintPattern', label: 'Artwork (when no image)', type: 'select', options: PATTERNS },
  { key: 'featured', label: 'Featured project', type: 'checkbox' },
];

const WORK_FIELDS = [
  { key: 'role', label: 'Role' },
  { key: 'company', label: 'Company' },
  { key: 'type', label: 'Type (Internship / Full-Time…)', half: true },
  { key: 'period', label: 'Period', half: true },
  { key: 'location', label: 'Location' },
  { key: 'summary', label: 'Summary', type: 'textarea' },
  { key: 'highlights', label: 'Bullet points (one per line)', type: 'lines' },
  { key: 'stack', label: 'Tech (comma separated)', type: 'list' },
];

const EDU_FIELDS = [
  { key: 'degree', label: 'Degree' },
  { key: 'institution', label: 'Institution' },
  { key: 'period', label: 'Period', half: true },
  { key: 'score', label: 'Score / CGPA', half: true },
  { key: 'location', label: 'Location' },
];

const CERT_FIELDS = [
  { key: 'title', label: 'Certificate title' },
  { key: 'issuer', label: 'Issuer' },
  { key: 'category', label: 'Category', half: true },
  { key: 'date', label: 'Date (e.g. Jan 2026)', half: true },
  { key: 'credentialId', label: 'Credential ID', half: true },
  { key: 'badgeCode', label: 'Seal text (3–4 letters)', half: true },
  { key: 'verifyUrl', label: 'Verification URL' },
  { key: 'skills', label: 'Skills (comma separated)', type: 'list' },
  {
    key: 'fileUrl',
    label: 'Certificate file (image or PDF)',
    type: 'file',
    accept: 'image/*,application/pdf',
    folder: 'certificates',
  },
];

const SKILL_FIELDS = [
  { key: 'group', label: 'Group name' },
  { key: 'items', label: 'Skills (comma separated)', type: 'list' },
];

/* ---------- small field renderer ---------- */
function Field({ spec, value, onChange, onUpload }) {
  const fileRef = useRef(null);
  const label = <label className="mono-label">{spec.label}</label>;

  if (spec.type === 'checkbox') {
    return (
      <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.88rem' }}>
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
        {spec.label}
      </label>
    );
  }

  if (spec.type === 'file') {
    const url = value || '';
    return (
      <div className="form-field">
        {label}
        <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            <Upload size={13} />
            <span>{url ? 'Replace file' : 'Upload file'}</span>
          </button>
          {url && (
            <>
              <a className="btn btn-ghost" href={asset(url)} target="_blank" rel="noreferrer">
                View
              </a>
              <button type="button" className="btn btn-ghost icon-btn" onClick={() => onChange('')} title="Remove">
                <X size={13} />
              </button>
            </>
          )}
        </div>
        {url && !isPdf(url) && (
          <img
            src={asset(url)}
            alt=""
            style={{ maxHeight: 90, maxWidth: '100%', objectFit: 'contain', border: '1px solid var(--line)' }}
          />
        )}
        {url && <span className="mono-label" style={{ fontSize: '0.62rem', wordBreak: 'break-all' }}>{url}</span>}
        <input
          ref={fileRef}
          type="file"
          accept={spec.accept}
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onUpload(f, spec.folder);
            e.target.value = '';
          }}
        />
      </div>
    );
  }

  let display = value ?? '';
  let parse = (v) => v;
  if (spec.type === 'list') {
    display = (value || []).join(', ');
    parse = (v) => v.split(',').map((s) => s.trim()).filter(Boolean);
  } else if (spec.type === 'lines') {
    display = (value || []).join('\n');
    parse = (v) => v.split('\n').map((s) => s.trim()).filter(Boolean);
  } else if (spec.type === 'metrics') {
    display = (value || []).map((m) => `${m.label}: ${m.value}`).join('\n');
    parse = (v) =>
      v
        .split('\n')
        .map((line) => {
          const i = line.indexOf(':');
          if (i < 0) return null;
          return { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() };
        })
        .filter((m) => m && m.label);
  }

  // Lists/lines are kept as raw text while typing so commas/newlines are not swallowed.
  return (
    <div className="form-field" style={spec.half ? { minWidth: 0 } : undefined}>
      {label}
      {spec.type === 'select' ? (
        <select className="input-control" value={display} onChange={(e) => onChange(e.target.value)}>
          {spec.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : spec.type === 'textarea' || spec.type === 'lines' || spec.type === 'metrics' ? (
        <RawText
          rows={spec.type === 'textarea' ? 3 : 4}
          display={display}
          onCommit={(v) => onChange(parse(v))}
          multiline
        />
      ) : spec.type === 'list' ? (
        <RawText display={display} onCommit={(v) => onChange(parse(v))} />
      ) : (
        <input className="input-control" value={display} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

function RawText({ display, onCommit, multiline, rows }) {
  const [raw, setRaw] = useState(null);
  const shown = raw ?? display;
  const props = {
    className: 'input-control',
    value: shown,
    onChange: (e) => {
      setRaw(e.target.value);
      onCommit(e.target.value);
    },
    onBlur: () => setRaw(null),
  };
  return multiline ? <textarea rows={rows} {...props} /> : <input {...props} />;
}

function FieldGrid({ fields, item, onPatch, onUpload }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.6rem' }}>
      {fields.map((spec) => (
        <div key={spec.key} style={{ gridColumn: spec.half ? 'span 1' : 'span 2', minWidth: 0 }}>
          <Field
            spec={spec}
            value={item[spec.key]}
            onChange={(v) => onPatch({ [spec.key]: v })}
            onUpload={(file, folder) => onUpload(file, folder, item, spec.key)}
          />
        </div>
      ))}
    </div>
  );
}

/* ---------- generic list editor ---------- */
function ListEditor({ items, fields, titleKey, codePrefix, makeNew, onChange, onUpload, addLabel, extra }) {
  const [openId, setOpenId] = useState(null);

  const patch = (id, p) => onChange(items.map((it) => (it.id === id ? { ...it, ...p } : it)));
  const remove = (id) => {
    if (window.confirm('Delete this item?')) onChange(items.filter((it) => it.id !== id));
  };
  const move = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[idx], next[j]] = [next[j], next[idx]];
    onChange(next);
  };
  const add = () => {
    const item = { id: `${codePrefix.toLowerCase()}-${Date.now()}`, ...makeNew(items.length) };
    onChange([item, ...items]);
    setOpenId(item.id);
  };

  return (
    <div style={{ display: 'grid', gap: '0.6rem' }}>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary" onClick={add}>
          <Plus size={14} />
          <span>{addLabel}</span>
        </button>
        {extra}
      </div>
      {items.map((it, idx) => {
        const open = openId === it.id;
        return (
          <div key={it.id} className="hairline-box" style={{ padding: '0.6rem 0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <button
                type="button"
                onClick={() => setOpenId(open ? null : it.id)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  padding: 0,
                  minWidth: 0,
                }}
              >
                {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <span style={{ fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {it[titleKey] || '(untitled)'}
                </span>
              </button>
              <button type="button" className="btn btn-ghost icon-btn" onClick={() => move(idx, -1)} title="Move up">
                <ArrowUp size={12} />
              </button>
              <button type="button" className="btn btn-ghost icon-btn" onClick={() => move(idx, 1)} title="Move down">
                <ArrowDown size={12} />
              </button>
              <button type="button" className="btn btn-ghost icon-btn" onClick={() => remove(it.id)} title="Delete">
                <Trash2 size={12} />
              </button>
            </div>
            {open && (
              <div style={{ marginTop: '0.75rem' }}>
                <FieldGrid fields={fields} item={it} onPatch={(p) => patch(it.id, p)} onUpload={onUpload} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- main drawer ---------- */
export default function StudioDrawer({ isOpen, onClose, data, onChangeData, onResetDefaults, dirty, onPublished }) {
  const [tab, setTab] = useState('publish');
  const [cfg, setCfg] = useState(loadCfg);
  const [pending, setPending] = useState({}); // path -> File
  const [status, setStatus] = useState({ kind: '', msg: '' });
  const [busy, setBusy] = useState(false);
  const importRef = useRef(null);

  if (!isOpen) return null;

  const set = (key, value) => onChangeData({ ...data, [key]: value });
  const setProfile = (p) => onChangeData({ ...data, profile: { ...data.profile, ...p } });

  // Upload handler shared by all file fields: stage the file, set its future public URL.
  const stageFile = (file, folder) => {
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
    const base = slugify(file.name.replace(/\.[^.]+$/, ''));
    const publicUrl = `/uploads/${folder}/${base}-${Date.now().toString(36)}.${ext}`;
    registerPreview(publicUrl, file);
    setPending((prev) => ({ ...prev, [`public${publicUrl}`]: file }));
    return { publicUrl, fileType: file.type === 'application/pdf' || ext === 'pdf' ? 'pdf' : 'image' };
  };

  const makeUploader = (sectionKey) => (file, folder, item, fieldKey) => {
    const { publicUrl, fileType } = stageFile(file, folder);
    const patchObj = { [fieldKey]: publicUrl };
    if (sectionKey === 'certificates') patchObj.fileType = fileType;
    onChangeData({
      ...data,
      [sectionKey]: data[sectionKey].map((it) => (it.id === item.id ? { ...it, ...patchObj } : it)),
    });
  };

  const updateCfg = (p) => {
    const next = { ...cfg, ...p };
    setCfg(next);
    saveCfg(next);
  };

  const testConnection = async () => {
    setBusy(true);
    setStatus({ kind: '', msg: 'Checking access…' });
    try {
      const repo = await verifyAccess(cfg);
      setStatus({ kind: 'ok', msg: `Connected to ${repo.full_name} with write access.` });
    } catch (e) {
      setStatus({ kind: 'err', msg: e.message });
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    if (!cfg.token) {
      setStatus({ kind: 'err', msg: 'Paste your GitHub token first (see steps below).' });
      return;
    }
    setBusy(true);
    setStatus({ kind: '', msg: 'Publishing to GitHub…' });
    try {
      const files = [];
      for (const [path, file] of Object.entries(pending)) {
        files.push({ path, base64: await fileToBase64(file) });
      }
      files.push({ path: DATA_PATH, base64: textToBase64(JSON.stringify(data, null, 2) + '\n') });
      await publishCommit(cfg, files, `Portfolio update via admin panel (${files.length} file${files.length > 1 ? 's' : ''})`);
      setPending({});
      onPublished();
      setStatus({
        kind: 'ok',
        msg: 'Published! Vercel is redeploying, so your live site will update in about 1 minute.',
      });
    } catch (e) {
      setStatus({ kind: 'err', msg: e.message });
    } finally {
      setBusy(false);
    }
  };

  const importRepos = async () => {
    setBusy(true);
    try {
      const user = (data.profile.github || '').split('/').filter(Boolean).pop() || cfg.owner;
      const repos = await fetchPublicRepos(user);
      const have = new Set(data.projects.map((p) => (p.repoUrl || '').toLowerCase()));
      const fresh = repos.filter((r) => !have.has(r.html_url.toLowerCase()) && r.name !== cfg.repo);
      if (!fresh.length) {
        window.alert('No new repositories found. All your GitHub repos are already in the portfolio.');
        return;
      }
      const start = data.projects.length;
      const added = fresh.map((r, i) => ({
        id: `proj-${r.name.toLowerCase()}-${Date.now()}`,
        code: `PRJ-${String(start + i + 1).padStart(2, '0')}`,
        title: r.name.replace(/[-_]+/g, ' '),
        tagline: r.description || '',
        category: 'Web & Tools',
        year: (r.created_at || '').slice(0, 4),
        status: 'Shipped',
        featured: false,
        summary: r.description || '',
        problem: '',
        solution: '',
        highlights: [],
        metrics: [],
        stack: r.language ? [r.language] : [],
        liveUrl: r.homepage || '',
        repoUrl: r.html_url,
        imageUrl: '',
        blueprintPattern: PATTERNS[(start + i) % PATTERNS.length],
      }));
      set('projects', [...data.projects, ...added]);
      window.alert(`Added ${added.length} new repo(s). Review them, then Publish.`);
    } catch (e) {
      window.alert(`Could not fetch repos: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  const uploadResume = (file) => {
    const { publicUrl } = stageFile(file, 'resume');
    setProfile({ resumeUrl: publicUrl });
  };

  const uploadAvatar = (file) => {
    const { publicUrl } = stageFile(file, 'profile');
    setProfile({ avatarUrl: publicUrl });
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed?.profile && Array.isArray(parsed.projects)) onChangeData(parsed);
      } catch {
        window.alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const pendingCount = Object.keys(pending).length;
  const nextCode = (prefix, n) => `${prefix}-${String(n + 1).padStart(2, '0')}`;
  const p = data.profile;

  const TABS = ['publish', 'profile', 'projects', 'work', 'education', 'certificates', 'skills'];

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Portfolio admin">
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="mono-label" style={{ color: 'var(--accent)' }}>
              ADMIN PANEL
            </div>
            <h2 style={{ margin: 0, fontSize: '1.3rem' }}>Manage Your Portfolio</h2>
          </div>
          <button type="button" className="btn btn-ghost icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div
          className="hairline-box"
          style={{
            padding: '0.7rem 0.85rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            flexWrap: 'wrap',
            background: dirty || pendingCount ? 'var(--accent-soft)' : 'var(--bg)',
          }}
        >
          <span className="mono-label" style={{ color: 'var(--ink)' }}>
            {dirty || pendingCount
              ? `UNPUBLISHED CHANGES${pendingCount ? ` · ${pendingCount} FILE(S)` : ''}`
              : 'ALL CHANGES PUBLISHED'}
          </span>
          <button type="button" className="btn btn-accent" onClick={publish} disabled={busy}>
            <CloudUpload size={14} />
            <span>{busy ? 'Working…' : 'Publish to live site'}</span>
          </button>
        </div>

        {status.msg && (
          <div
            className="mono-label"
            style={{
              color: status.kind === 'err' ? 'var(--accent)' : status.kind === 'ok' ? 'var(--signal-ok)' : 'var(--ink-soft)',
              textTransform: 'none',
              letterSpacing: 0,
              fontSize: '0.8rem',
            }}
          >
            {status.kind === 'ok' && <CheckCircle2 size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />}
            {status.msg}
          </div>
        )}

        <div className="filter-tabs">
          {TABS.map((t) => (
            <button key={t} type="button" className={`filter-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {tab === 'publish' && (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-soft)' }}>
              Edit anything in the other tabs. The page behind updates instantly as a preview. When you click{' '}
              <strong>Publish</strong>, your changes and uploaded files are committed to your GitHub repo, and Vercel
              redeploys the live site automatically.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              <div className="form-field">
                <label className="mono-label">GitHub user</label>
                <input className="input-control" value={cfg.owner} onChange={(e) => updateCfg({ owner: e.target.value.trim() })} />
              </div>
              <div className="form-field">
                <label className="mono-label">Repository</label>
                <input className="input-control" value={cfg.repo} onChange={(e) => updateCfg({ repo: e.target.value.trim() })} />
              </div>
              <div className="form-field">
                <label className="mono-label">Branch</label>
                <input className="input-control" value={cfg.branch} onChange={(e) => updateCfg({ branch: e.target.value.trim() })} />
              </div>
              <div className="form-field">
                <label className="mono-label">Folder in repo (blank = root)</label>
                <input className="input-control" value={cfg.basePath} onChange={(e) => updateCfg({ basePath: e.target.value.trim() })} />
              </div>
            </div>
            <div className="form-field">
              <label className="mono-label">GitHub token (saved only in this browser)</label>
              <input
                className="input-control"
                type="password"
                placeholder="github_pat_…"
                value={cfg.token}
                onChange={(e) => updateCfg({ token: e.target.value.trim() })}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn" onClick={testConnection} disabled={busy}>
                <Github size={13} />
                <span>Test connection</span>
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => updateCfg({ token: '' })}>
                Forget token
              </button>
            </div>
            <details style={{ fontSize: '0.84rem', color: 'var(--ink-soft)' }}>
              <summary style={{ cursor: 'pointer' }}>How to create the token (one time, 1 minute)</summary>
              <ol style={{ paddingLeft: '1.1rem', display: 'grid', gap: '0.3rem' }}>
                <li>
                  Open{' '}
                  <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
                    github.com/settings/personal-access-tokens/new
                  </a>
                </li>
                <li>Name it "portfolio-admin" and set an expiry.</li>
                <li>Repository access → Only select repositories → choose your portfolio repo.</li>
                <li>Permissions → Repository → Contents → Read and write.</li>
                <li>Generate, copy, and paste it above. Click Test connection.</li>
              </ol>
            </details>
            <div style={{ borderTop: '1px solid var(--line)', paddingTop: '0.8rem', display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-ghost" onClick={exportJson}>
                <Download size={13} />
                <span>Backup JSON</span>
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => importRef.current?.click()}>
                <Upload size={13} />
                <span>Restore JSON</span>
              </button>
              <input ref={importRef} type="file" accept="application/json" style={{ display: 'none' }} onChange={importJson} />
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  if (window.confirm('Discard all unpublished edits?')) {
                    setPending({});
                    onResetDefaults();
                  }
                }}
              >
                <RotateCcw size={13} />
                <span>Discard edits</span>
              </button>
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <div className="hairline-box" style={{ padding: '0.85rem', display: 'grid', gap: '0.55rem' }}>
              <div className="mono-label">RESUME (PDF)</div>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                  <Upload size={13} />
                  <span>Upload new resume</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadResume(f);
                      e.target.value = '';
                    }}
                  />
                </label>
                {p.resumeUrl && (
                  <a className="btn btn-ghost" href={asset(p.resumeUrl)} target="_blank" rel="noreferrer">
                    View current
                  </a>
                )}
              </div>
            </div>

            <div className="hairline-box" style={{ padding: '0.85rem', display: 'grid', gap: '0.55rem' }}>
              <div className="mono-label">PROFILE PHOTO (optional)</div>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <label className="btn" style={{ cursor: 'pointer' }}>
                  <Upload size={13} />
                  <span>{p.avatarUrl ? 'Replace photo' : 'Upload photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadAvatar(f);
                      e.target.value = '';
                    }}
                  />
                </label>
                {p.avatarUrl && (
                  <button type="button" className="btn btn-ghost" onClick={() => setProfile({ avatarUrl: '' })}>
                    Remove
                  </button>
                )}
              </div>
            </div>

            <FieldGrid
              item={p}
              onPatch={setProfile}
              onUpload={() => {}}
              fields={[
                { key: 'name', label: 'Full name', half: true },
                { key: 'monogram', label: 'Monogram', half: true },
                { key: 'role', label: 'Role / title' },
                { key: 'headline', label: 'Headline', type: 'textarea' },
                { key: 'subheadline', label: 'Bio', type: 'textarea' },
                { key: 'availability', label: 'Availability badge' },
                { key: 'email', label: 'Email', half: true },
                { key: 'phone', label: 'Phone', half: true },
                { key: 'location', label: 'Location', half: true },
                { key: 'handle', label: 'Handle', half: true },
                { key: 'github', label: 'GitHub URL' },
                { key: 'linkedin', label: 'LinkedIn URL' },
                { key: 'website', label: 'Other website' },
                { key: 'focusLenses', label: 'Focus lenses (comma separated, should match project categories)', type: 'list' },
                { key: 'stats', label: 'Stats (one per line: Label: Value)', type: 'metrics' },
              ]}
            />
          </div>
        )}

        {tab === 'projects' && (
          <ListEditor
            items={data.projects}
            fields={PROJECT_FIELDS}
            titleKey="title"
            codePrefix="proj"
            addLabel="Add project"
            onChange={(v) => set('projects', v)}
            onUpload={makeUploader('projects')}
            makeNew={(n) => ({
              code: nextCode('PRJ', n),
              title: 'New Project',
              tagline: '',
              category: 'AI / LLM',
              year: String(new Date().getFullYear()),
              status: 'Shipped',
              featured: false,
              summary: '',
              problem: '',
              solution: '',
              highlights: [],
              metrics: [],
              stack: [],
              liveUrl: '',
              repoUrl: '',
              imageUrl: '',
              blueprintPattern: PATTERNS[n % PATTERNS.length],
            })}
            extra={
              <button type="button" className="btn" onClick={importRepos} disabled={busy}>
                <Github size={13} />
                <span>Import new GitHub repos</span>
              </button>
            }
          />
        )}

        {tab === 'work' && (
          <ListEditor
            items={data.experiences}
            fields={WORK_FIELDS}
            titleKey="role"
            codePrefix="exp"
            addLabel="Add experience"
            onChange={(v) => set('experiences', v)}
            onUpload={() => {}}
            makeNew={(n) => ({
              code: nextCode('WRK', n),
              role: 'New Role',
              company: '',
              type: 'Internship',
              period: '',
              location: '',
              summary: '',
              highlights: [],
              stack: [],
            })}
          />
        )}

        {tab === 'education' && (
          <ListEditor
            items={data.education || []}
            fields={EDU_FIELDS}
            titleKey="degree"
            codePrefix="edu"
            addLabel="Add education"
            onChange={(v) => set('education', v)}
            onUpload={() => {}}
            makeNew={() => ({ degree: 'New Degree', institution: '', location: '', period: '', score: '' })}
          />
        )}

        {tab === 'certificates' && (
          <ListEditor
            items={data.certificates}
            fields={CERT_FIELDS}
            titleKey="title"
            codePrefix="cert"
            addLabel="Add certificate"
            onChange={(v) => set('certificates', v)}
            onUpload={makeUploader('certificates')}
            makeNew={(n) => ({
              code: nextCode('CRT', n),
              title: 'New Certificate',
              issuer: '',
              category: 'AI / ML',
              date: '',
              credentialId: '',
              verifyUrl: '',
              skills: [],
              badgeCode: 'CERT',
              fileUrl: '',
              fileType: '',
            })}
          />
        )}

        {tab === 'skills' && (
          <ListEditor
            items={(data.skillGroups || []).map((g, i) => ({ id: g.id || `skill-${i}`, ...g }))}
            fields={SKILL_FIELDS}
            titleKey="group"
            codePrefix="skill"
            addLabel="Add skill group"
            onChange={(v) => set('skillGroups', v)}
            onUpload={() => {}}
            makeNew={() => ({ group: 'New Group', items: [] })}
          />
        )}
      </div>
    </div>
  );
}
