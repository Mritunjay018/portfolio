import { useMemo, useState } from 'react';
import { ArrowUpRight, LayoutGrid, List, Search, X } from 'lucide-react';
import BlueprintArtwork from './BlueprintArtwork';
import { asset } from '../lib/asset';

export default function ProjectsSection({
  projects,
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  onSelectProject,
}) {
  const [viewMode, setViewMode] = useState('grid');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const catMatch = activeCategory === 'All' || project.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        project.title,
        project.tagline,
        project.summary,
        project.category,
        project.code,
        ...(project.stack || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, activeCategory, searchQuery]);

  return (
    <section id="projects" className="section-block">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-index">01 // SELECTED WORKS ({filtered.length})</span>
            <h2 className="section-title">Projects &amp; Case Studies</h2>
          </div>

          <div className="section-controls">
            <div className="filter-tabs" role="tablist" aria-label="Filter projects by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className={`filter-tab ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => onCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="search-input-wrap">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Filter by stack or keyword..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Filter projects"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear filter"
                  style={{
                    position: 'absolute',
                    right: '0.45rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.25rem' }}>
              <button
                type="button"
                className={`btn icon-btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setViewMode('grid')}
                title="Grid view"
              >
                <LayoutGrid size={14} />
              </button>
              <button
                type="button"
                className={`btn icon-btn ${viewMode === 'index' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setViewMode('index')}
                title="Archival index view"
              >
                <List size={14} />
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="hairline-box" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <p className="mono-label" style={{ marginBottom: '0.75rem' }}>
              NO MATCHING SPECIMENS FOUND
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                onCategoryChange('All');
                onSearchChange('');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="projects-grid">
            {filtered.map((project) => (
              <article
                key={project.id}
                className="project-card"
                onClick={() => onSelectProject(project)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(project);
                  }
                }}
              >
                <div className="project-artwork-wrap">
                  {project.imageUrl ? (
                    <img src={asset(project.imageUrl)} alt={project.title} className="project-cover-img" />
                  ) : (
                    <BlueprintArtwork pattern={project.blueprintPattern} />
                  )}
                  <span className="project-code-badge">
                    {project.code}
                    {project.featured ? ' · ★' : ''}
                  </span>
                  <span className="project-status-badge">{project.status}</span>
                </div>

                <div className="project-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono-label">{project.category}</span>
                    <span className="mono-label">{project.year}</span>
                  </div>

                  <h3 className="project-title">{project.title}</h3>
                  <p className="project-desc">{project.tagline || project.summary}</p>

                  <div className="tag-list">
                    {(project.stack || []).slice(0, 4).map((tech) => (
                      <span className="tag-pill" key={tech}>
                        {tech}
                      </span>
                    ))}
                    {(project.stack || []).length > 4 && (
                      <span className="tag-pill">+{project.stack.length - 4}</span>
                    )}
                  </div>

                  <div className="project-card-footer">
                    <span>INSPECT DOSSIER</span>
                    <ArrowUpRight size={15} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="index-table-wrap">
            <table className="index-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Project</th>
                  <th>Category</th>
                  <th>Stack</th>
                  <th>Year</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((project) => (
                  <tr
                    key={project.id}
                    className="index-row"
                    onClick={() => onSelectProject(project)}
                  >
                    <td className="mono-label">{project.code}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{project.title}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--ink-soft)' }}>
                        {project.tagline}
                      </div>
                    </td>
                    <td className="mono-label">{project.category}</td>
                    <td>
                      <div className="tag-list">
                        {(project.stack || []).slice(0, 3).map((tech) => (
                          <span className="tag-pill" key={tech}>
                            {tech}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="mono-label">{project.year}</td>
                    <td className="mono-label" style={{ color: 'var(--accent)' }}>
                      {project.status} ↗
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
