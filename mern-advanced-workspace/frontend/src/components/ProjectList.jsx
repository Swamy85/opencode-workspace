import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../api/axiosInstance';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { ProgressBar } from './ui/ProgressBar';
import { ProjectForm } from './ProjectForm';
import { formatDate, formatMoney, isOverdue } from '../utils/format';

const CATEGORIES = ['Web', 'Mobile', 'DevOps', 'AI/ML', 'Data', 'Design'];
const STATUSES = ['planned', 'active', 'on-hold', 'completed'];

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest first' },
  { value: 'dueDate', label: 'Due date (soonest)' },
  { value: '-budget', label: 'Budget (highest)' },
  { value: '-progress', label: 'Progress (highest)' },
  { value: 'title', label: 'Title (A-Z)' },
];

export const ProjectList = ({ onSelectProject, selectedId, socket }) => {
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ limit: '50', sort });
      if (search.trim()) params.set('q', search.trim());
      if (category) params.set('category', category);
      if (status) params.set('status', status);

      const res = await api.get(`/projects?${params.toString()}`);
      setProjects(res.data.projects || []);
      setPagination(res.data.pagination || null);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, [search, category, status, sort]);

  // Debounced search + filter reload
  useEffect(() => {
    const timer = setTimeout(fetchProjects, 350);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

  // Live updates from other clients / this client
  useEffect(() => {
    if (!socket) return undefined;

    const refresh = () => fetchProjects();
    socket.on('project_created', refresh);
    socket.on('project_updated', refresh);
    socket.on('project_deleted', refresh);

    return () => {
      socket.off('project_created', refresh);
      socket.off('project_updated', refresh);
      socket.off('project_deleted', refresh);
    };
  }, [socket, fetchProjects]);

  const totalBudget = useMemo(
    () => projects.reduce((sum, project) => sum + (Number(project.budget) || 0), 0),
    [projects]
  );

  const patchProject = async (id, payload) => {
    setBusyId(id);
    setError('');
    try {
      await api.patch(`/projects/${id}`, payload);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const deleteProject = async (project) => {
    if (!window.confirm(`Delete "${project.title}"? This also removes it from every dashboard.`)) return;

    setBusyId(project._id);
    setError('');
    try {
      await api.delete(`/projects/${project._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2>Projects directory</h2>
          <p className="muted">
            {pagination ? `${pagination.totalDocs} project${pagination.totalDocs === 1 ? '' : 's'}` : 'Loading…'} ·{' '}
            {formatMoney(totalBudget)} visible budget
          </p>
        </div>
        <div className="section-actions">
          <Button variant="ghost" size="sm" onClick={fetchProjects}>Refresh</Button>
          <Button size="sm" onClick={() => setShowForm((prev) => !prev)}>
            {showForm ? 'Close form' : '+ New project'}
          </Button>
        </div>
      </div>

      {showForm && (
        <ProjectForm
          onClose={() => setShowForm(false)}
          onCreated={() => {
            setShowForm(false);
            fetchProjects();
          }}
        />
      )}

      {error && <div className="form-error">{error}</div>}

      <div className="filter-bar">
        <input
          className="filter-input"
          placeholder="Search title, description, owner or tag…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search projects"
        />
        <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {CATEGORIES.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <select className="filter-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">Any status</option>
          {STATUSES.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <select className="filter-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort projects">
          {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </div>

      {loading && projects.length === 0 ? (
        <div className="skeleton-list">
          {[1, 2, 3].map((item) => <div key={item} className="skeleton-row" />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📁</div>
          <h3>No projects match your filters</h3>
          <p className="muted">Try clearing the search or create a new project.</p>
          <Button size="sm" onClick={() => { setSearch(''); setCategory(''); setStatus(''); }}>Clear filters</Button>
        </div>
      ) : (
        <ul className="project-list">
          {projects.map((project) => {
            const overdue = isOverdue(project);
            const busy = busyId === project._id;

            return (
              <li
                key={project._id}
                className={`project-item ${selectedId === project._id ? 'project-item--selected' : ''}`}
              >
                <div className="project-main">
                  <div className="project-title-row">
                    <strong>{project.title}</strong>
                    <Badge dot>{project.status}</Badge>
                    <Badge>{project.priority}</Badge>
                    {overdue && <Badge tone="red">overdue</Badge>}
                  </div>

                  <p className="project-desc">{project.description}</p>

                  <div className="project-meta">
                    <span>👤 {project.owner || 'Unassigned'}</span>
                    <span>💰 {formatMoney(project.budget)}</span>
                    <span>🗓 {formatDate(project.dueDate)}</span>
                    <span>👥 {project.teamSize || 1} people</span>
                  </div>

                  <ProgressBar value={project.progress} label={`${project.category} delivery`} />

                  {project.tags?.length > 0 && (
                    <div className="tag-row">
                      {project.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
                    </div>
                  )}
                </div>

                <div className="project-actions">
                  <Button size="sm" onClick={() => onSelectProject(project)}>
                    {selectedId === project._id ? 'Open' : 'Launch'}
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={busy}
                    onClick={() => patchProject(project._id, { progress: Math.min(100, (project.progress || 0) + 10) })}
                    title="Add 10% progress"
                  >
                    +10%
                  </Button>
                  {project.status !== 'completed' && (
                    <Button
                      size="sm"
                      variant="success"
                      loading={busy}
                      onClick={() => patchProject(project._id, { progress: 100, status: 'completed' })}
                    >
                      Complete
                    </Button>
                  )}
                  <Button size="sm" variant="danger" loading={busy} onClick={() => deleteProject(project)}>
                    Delete
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
