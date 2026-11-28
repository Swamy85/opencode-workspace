import { useMemo, useState } from 'react';
import api from '../api/axiosInstance';
import { Button } from './ui/Button';

const INITIAL_FORM = {
  title: '',
  description: '',
  category: 'Web',
  budget: 5000,
  priority: 'medium',
  status: 'planned',
  owner: '',
  teamSize: 3,
  tags: '',
  dueDate: '',
  progress: 0,
};

const CATEGORIES = ['Web', 'Mobile', 'DevOps', 'AI/ML', 'Data', 'Design'];

export const ProjectForm = ({ onClose, onCreated }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const dueDateMin = useMemo(() => new Date().toISOString().split('T')[0], []);

  const update = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.title.trim() || !form.description.trim()) {
      setError('Title and description are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        budget: Number(form.budget),
        teamSize: Number(form.teamSize),
        progress: Number(form.progress),
        owner: form.owner.trim() || 'Unassigned',
        tags: form.tags
          .split(',')
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean),
        ...(form.dueDate ? { dueDate: form.dueDate } : {}),
      };
      delete payload.tagsInput;

      const res = await api.post('/projects', payload);
      setForm(INITIAL_FORM);
      onCreated?.(res.data.data);
      onClose?.();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not create the project.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="project-form" onSubmit={handleSubmit}>
      <div className="form-head">
        <div>
          <h3>Create a new project</h3>
          <p className="muted">It appears in every connected browser instantly.</p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close form">✕</button>
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="form-grid">
        <label className="field field--wide">
          <span>Title</span>
          <input value={form.title} onChange={update('title')} placeholder="e.g. Payments Service" maxLength={120} required />
        </label>

        <label className="field field--wide">
          <span>Description</span>
          <textarea
            value={form.description}
            onChange={update('description')}
            placeholder="What are we building and why?"
            rows={2}
            maxLength={500}
            required
          />
        </label>

        <label className="field">
          <span>Category</span>
          <select value={form.category} onChange={update('category')}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Priority</span>
          <select value={form.priority} onChange={update('priority')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </label>

        <label className="field">
          <span>Budget (USD)</span>
          <input type="number" min="0" step="100" value={form.budget} onChange={update('budget')} />
        </label>

        <label className="field">
          <span>Team size</span>
          <input type="number" min="1" max="100" value={form.teamSize} onChange={update('teamSize')} />
        </label>

        <label className="field">
          <span>Owner</span>
          <input value={form.owner} onChange={update('owner')} placeholder="Unassigned" />
        </label>

        <label className="field">
          <span>Due date</span>
          <input type="date" min={dueDateMin} value={form.dueDate} onChange={update('dueDate')} />
        </label>

        <label className="field field--wide">
          <span>Tags (comma separated)</span>
          <input value={form.tags} onChange={update('tags')} placeholder="react, mongodb, websockets" />
        </label>

        <label className="field field--wide">
          <span>Starting progress: {form.progress}%</span>
          <input type="range" min="0" max="100" step="5" value={form.progress} onChange={update('progress')} />
        </label>
      </div>

      <div className="form-actions">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={submitting}>Create project</Button>
      </div>
    </form>
  );
};
