import { useEffect, useMemo, useState } from 'react';
import PUBLISHED_DATA from './data/portfolio.json';
import StaticCanvas from './components/StaticCanvas';
import HeaderMasthead from './components/HeaderMasthead';
import HeroBroadsheet from './components/HeroBroadsheet';
import ProjectsSection from './components/ProjectsSection';
import WorkSection from './components/WorkSection';
import CertificatesSection from './components/CertificatesSection';
import SkillsContactSection from './components/SkillsContactSection';
import { CertificateModal, ProjectModal } from './components/Modals';
import StudioDrawer from './components/StudioDrawer';

const isAdminHash = () => window.location.hash.replace('#', '').toLowerCase() === 'admin';

export default function App() {
  // Visitors always see the published JSON. Admin edits stay in memory until published.
  const [data, setData] = useState(PUBLISHED_DATA);
  const [baseline, setBaseline] = useState(PUBLISHED_DATA);
  const [adminMode, setAdminMode] = useState(isAdminHash);
  const [studioOpen, setStudioOpen] = useState(isAdminHash);

  const [theme, setTheme] = useState('paper');
  const [staticLevel, setStaticLevel] = useState('subtle');
  const [activeLens, setActiveLens] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [projectCategory, setProjectCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.title = `${data.profile.name} | ${data.profile.role}`;
  }, [data.profile.name, data.profile.role]);

  useEffect(() => {
    const onHash = () => {
      if (isAdminHash()) {
        setAdminMode(true);
        setStudioOpen(true);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const dirty = useMemo(() => JSON.stringify(data) !== JSON.stringify(baseline), [data, baseline]);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const cycleStatic = () => {
    setStaticLevel((prev) => (prev === 'subtle' ? 'high' : prev === 'high' ? 'off' : 'subtle'));
  };

  const handleSelectLens = (lens) => {
    setActiveLens(lens);
    setSearchQuery('');
    const exists = data.projects.some((p) => p.category === lens);
    setProjectCategory(lens && exists ? lens : 'All');
    if (lens) document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSkillJump = (skill) => {
    setProjectCategory('All');
    setSearchQuery(skill);
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Featured projects first, preserving the order inside each group.
  const orderedProjects = useMemo(
    () => [...data.projects.filter((p) => p.featured), ...data.projects.filter((p) => !p.featured)],
    [data.projects]
  );

  return (
    <>
      <StaticCanvas intensity={staticLevel} theme={theme} />
      <div className="crt-scanlines" aria-hidden="true" />

      <div className="app-shell">
        <HeaderMasthead
          profile={data.profile}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'paper' ? 'signal' : 'paper'))}
          staticLevel={staticLevel}
          onCycleStatic={cycleStatic}
          adminMode={adminMode}
          dirty={dirty}
          onOpenStudio={() => setStudioOpen(true)}
        />

        <main>
          <HeroBroadsheet profile={data.profile} activeLens={activeLens} onSelectLens={handleSelectLens} />

          <ProjectsSection
            projects={orderedProjects}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeCategory={projectCategory}
            onCategoryChange={setProjectCategory}
            onSelectProject={setSelectedProject}
          />

          <WorkSection experiences={data.experiences} education={data.education || []} />

          <CertificatesSection certificates={data.certificates} onSelectCertificate={setSelectedCertificate} />

          <SkillsContactSection skillGroups={data.skillGroups} profile={data.profile} onSkillJump={handleSkillJump} />
        </main>

        <footer className="footer">
          <div className="container footer-inner">
            <span>
              © {new Date().getFullYear()} {data.profile.name}
            </span>
            <span>
              <a href={data.profile.github} target="_blank" rel="noreferrer">
                GITHUB
              </a>{' '}
              ·{' '}
              <a href={data.profile.linkedin} target="_blank" rel="noreferrer">
                LINKEDIN
              </a>{' '}
              · <a href={`mailto:${data.profile.email}`}>EMAIL</a>
            </span>
          </div>
        </footer>
      </div>

      <ProjectModal
        project={selectedProject}
        allProjects={orderedProjects}
        onClose={() => setSelectedProject(null)}
        onSelectProject={setSelectedProject}
      />

      <CertificateModal
        certificate={selectedCertificate}
        recipientName={data.profile.name}
        onClose={() => setSelectedCertificate(null)}
      />

      {adminMode && (
        <StudioDrawer
          isOpen={studioOpen}
          onClose={() => setStudioOpen(false)}
          data={data}
          onChangeData={setData}
          dirty={dirty}
          onResetDefaults={() => setData(baseline)}
          onPublished={() => setBaseline(data)}
        />
      )}
    </>
  );
}
