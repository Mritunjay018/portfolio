// Minimal GitHub client used by the admin panel to publish changes.
// All edits + uploaded files are pushed as ONE commit, which triggers
// a single automatic Vercel redeploy.

const API = 'https://api.github.com';
const CFG_KEY = 'portfolio_admin_github_cfg';

export const DEFAULT_CFG = {
  owner: 'Mritunjay018',
  repo: 'portfolio',
  branch: 'main',
  basePath: '',
  token: '',
};

export function loadCfg() {
  try {
    return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') };
  } catch {
    return { ...DEFAULT_CFG };
  }
}

export function saveCfg(cfg) {
  localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
}

async function gh(cfg, path, opts = {}) {
  const res = await fetch(`${API}/repos/${cfg.owner}/${cfg.repo}${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub ${res.status}: ${text.slice(0, 180)}`);
  }
  return res.json();
}

export async function verifyAccess(cfg) {
  const repo = await gh(cfg, '');
  if (!repo.permissions || !repo.permissions.push) {
    throw new Error('Token can read the repo but has no write (Contents: Read & write) permission.');
  }
  return repo;
}

const join = (base, p) => (base ? `${base.replace(/\/+$/, '')}/${p}` : p);

/** files: [{ path: 'public/uploads/x.png', base64 }] (paths relative to the portfolio root) */
export async function publishCommit(cfg, files, message) {
  const ref = await gh(cfg, `/git/ref/heads/${cfg.branch}`);
  const baseSha = ref.object.sha;
  const baseCommit = await gh(cfg, `/git/commits/${baseSha}`);

  const tree = [];
  for (const f of files) {
    const blob = await gh(cfg, '/git/blobs', {
      method: 'POST',
      body: JSON.stringify({ content: f.base64, encoding: 'base64' }),
    });
    tree.push({ path: join(cfg.basePath, f.path), mode: '100644', type: 'blob', sha: blob.sha });
  }

  const newTree = await gh(cfg, '/git/trees', {
    method: 'POST',
    body: JSON.stringify({ base_tree: baseCommit.tree.sha, tree }),
  });
  const commit = await gh(cfg, '/git/commits', {
    method: 'POST',
    body: JSON.stringify({ message, tree: newTree.sha, parents: [baseSha] }),
  });
  await gh(cfg, `/git/refs/heads/${cfg.branch}`, {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha }),
  });
  return commit;
}

export function textToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Public repos (no token needed) – used by "Import new repos from GitHub". */
export async function fetchPublicRepos(user) {
  const res = await fetch(`${API}/users/${user}/repos?per_page=100&sort=updated`);
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const repos = await res.json();
  return repos.filter((r) => !r.fork);
}
