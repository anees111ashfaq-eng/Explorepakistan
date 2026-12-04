import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../common/Button.jsx';
import { Badge } from '../common/Badge.jsx';
import { Modal } from '../common/Modal.jsx';
import {
  REGION_FILTER_OPTIONS,
  CATEGORY_FILTER_OPTIONS,
  DIFFICULTY_FILTER_OPTIONS,
} from '../../data/travelMeta.js';
import {
  adminCreateDestination,
  adminUpdateDestination,
  adminDeleteDestination,
} from '../../services/adminService.js';

const REGIONS = REGION_FILTER_OPTIONS.filter((r) => r !== 'All');
const CATEGORIES = CATEGORY_FILTER_OPTIONS.filter((c) => c !== 'All');
const DIFFICULTIES = DIFFICULTY_FILTER_OPTIONS.filter((d) => d !== 'All');

const EMPTY_FORM = {
  name: '',
  region: 'Gilgit-Baltistan',
  category: 'Valleys & Lakes',
  tagline: '',
  description: '',
  bestSeason: 'May – September',
  difficulty: 'Easy',
  estimatedDays: 4,
  altitudeMeters: 2200,
  visualTheme: 'hunza',
  featured: false,
  budgetMidRange: 140,
  highlightsText: '',
  tipsText: '',
};

export function AdminDestinationsTab({ destinations, onRefresh, isAdmin }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (dest) => {
    setEditingId(dest._id);
    setForm({
      name: dest.name,
      region: dest.region,
      category: dest.category,
      tagline: dest.tagline,
      description: dest.description,
      bestSeason: dest.bestSeason,
      difficulty: dest.difficulty,
      estimatedDays: dest.estimatedDays,
      altitudeMeters: dest.altitudeMeters || 0,
      visualTheme: dest.visualTheme || 'hunza',
      featured: Boolean(dest.featured),
      budgetMidRange: dest.estimatedBudget?.midRangePerDayUsd || 140,
      highlightsText: (dest.highlights || []).join(', '),
      tipsText: (dest.travelTips || []).join(', '),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      name: form.name.trim(),
      region: form.region,
      category: form.category,
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      bestSeason: form.bestSeason.trim(),
      difficulty: form.difficulty,
      estimatedDays: Number(form.estimatedDays),
      altitudeMeters: Number(form.altitudeMeters),
      visualTheme: form.visualTheme,
      featured: form.featured,
      estimatedBudget: {
        budgetPerDayUsd: Math.max(40, Math.round(Number(form.budgetMidRange) * 0.5)),
        midRangePerDayUsd: Number(form.budgetMidRange),
        luxuryPerDayUsd: Math.round(Number(form.budgetMidRange) * 2),
      },
      highlights: form.highlightsText.split(',').map((s) => s.trim()).filter(Boolean),
      travelTips: form.tipsText.split(',').map((s) => s.trim()).filter(Boolean),
    };

    try {
      if (editingId) {
        await adminUpdateDestination(editingId, payload);
      } else {
        await adminCreateDestination(payload);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err.message || 'Could not save destination.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (dest) => {
    if (!window.confirm(`Delete destination "${dest.name}"?`)) return;
    setActionError('');
    try {
      await adminDeleteDestination(dest._id);
      await onRefresh();
    } catch (err) {
      setActionError(err.message || 'Could not delete destination.');
    }
  };

  return (
    <div className="admin-tab-content">
      {actionError && <div className="alert alert--error">{actionError}</div>}
      <div className="admin-section-bar">
        <h3>Manage Destinations ({destinations.length})</h3>
        <Button size="sm" onClick={openCreate}>
          <Plus size={16} /> Add Destination
        </Button>
      </div>

      <div className="admin-crud-list">
        {destinations.map((d) => (
          <article key={d._id} className="admin-crud-row">
            <div>
              <div className="admin-crud-row__badges">
                <Badge tone="primary">{d.region}</Badge>
                <Badge tone="accent">{d.category}</Badge>
                {d.featured && <Badge tone="neutral">Featured</Badge>}
              </div>
              <h4>{d.name}</h4>
              <p className="admin-muted">
                {d.bestSeason} · {d.estimatedDays} days · ~${d.estimatedBudget?.midRangePerDayUsd || 140}/day
              </p>
            </div>
            <div className="admin-row-actions">
              <button type="button" className="admin-icon-btn" onClick={() => openEdit(d)}>
                <Pencil size={15} /> Edit
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="admin-icon-btn admin-icon-btn--danger"
                  onClick={() => handleDelete(d)}
                >
                  <Trash2 size={15} /> Delete
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Destination' : 'Add New Destination'}
      >
        <form onSubmit={handleSave} className="admin-modal-form">
          {error && <div className="alert alert--error">{error}</div>}
          <div className="form-field">
            <label className="form-label">Name</label>
            <input
              className="form-control"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="grid-2">
            <div className="form-field">
              <label className="form-label">Region</label>
              <select
                className="form-control"
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
              >
                {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-field">
            <label className="form-label">Tagline</label>
            <input
              className="form-control"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Description</label>
            <textarea
              rows={3}
              className="form-control"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid-3">
            <div className="form-field">
              <label className="form-label">Best Season</label>
              <input
                className="form-control"
                required
                value={form.bestSeason}
                onChange={(e) => setForm({ ...form, bestSeason: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Days</label>
              <input
                type="number"
                min={1}
                className="form-control"
                value={form.estimatedDays}
                onChange={(e) => setForm({ ...form, estimatedDays: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Mid Budget ($/day)</label>
              <input
                type="number"
                min={20}
                className="form-control"
                value={form.budgetMidRange}
                onChange={(e) => setForm({ ...form, budgetMidRange: e.target.value })}
              />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-field">
              <label className="form-label">Difficulty</label>
              <select
                className="form-control"
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              >
                {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Visual Theme</label>
              <select
                className="form-control"
                value={form.visualTheme}
                onChange={(e) => setForm({ ...form, visualTheme: e.target.value })}
              >
                {['hunza', 'skardu', 'fairy-meadows', 'swat', 'lahore', 'luxury-hotel', 'kashmir'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-field">
            <label className="form-label">Popular Attractions (comma-separated)</label>
            <input
              className="form-control"
              value={form.highlightsText}
              onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
            />
          </div>
          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            <span>Feature on Home page</span>
          </label>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Destination'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
