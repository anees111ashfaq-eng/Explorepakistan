import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../common/Button.jsx';
import { Badge } from '../common/Badge.jsx';
import { Modal } from '../common/Modal.jsx';
import { REGION_FILTER_OPTIONS, DIFFICULTY_FILTER_OPTIONS } from '../../data/travelMeta.js';
import {
  adminCreatePackage,
  adminUpdatePackage,
  adminDeletePackage,
} from '../../services/adminService.js';

const REGIONS = REGION_FILTER_OPTIONS.filter((r) => r !== 'All');
const DIFFICULTIES = DIFFICULTY_FILTER_OPTIONS.filter((d) => d !== 'All');

const EMPTY_FORM = {
  title: '',
  destinationSlug: 'hunza-valley',
  region: 'Gilgit-Baltistan',
  durationDays: 5,
  priceUsd: 750,
  groupSizeMax: 10,
  difficulty: 'Moderate',
  departureCity: 'Islamabad',
  summary: '',
  includedText: '',
  featured: false,
};

export function AdminPackagesTab({ packages, destinations, onRefresh, isAdmin }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      destinationSlug: destinations[0]?.slug || 'hunza-valley',
    });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (pkg) => {
    setEditingId(pkg._id);
    setForm({
      title: pkg.title,
      destinationSlug: pkg.destinationSlug,
      region: pkg.region,
      durationDays: pkg.durationDays,
      priceUsd: pkg.priceUsd,
      groupSizeMax: pkg.groupSizeMax,
      difficulty: pkg.difficulty,
      departureCity: pkg.departureCity || 'Islamabad',
      summary: pkg.summary,
      includedText: (pkg.included || []).join(', '),
      featured: Boolean(pkg.featured),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      title: form.title.trim(),
      destinationSlug: form.destinationSlug,
      region: form.region,
      durationDays: Number(form.durationDays),
      priceUsd: Number(form.priceUsd),
      groupSizeMax: Number(form.groupSizeMax),
      difficulty: form.difficulty,
      departureCity: form.departureCity.trim(),
      summary: form.summary.trim(),
      included: form.includedText.split(',').map((s) => s.trim()).filter(Boolean),
      featured: form.featured,
    };

    try {
      if (editingId) {
        await adminUpdatePackage(editingId, payload);
      } else {
        await adminCreatePackage(payload);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err.message || 'Could not save tour package.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (pkg) => {
    if (!window.confirm(`Delete tour package "${pkg.title}"?`)) return;
    setActionError('');
    try {
      await adminDeletePackage(pkg._id);
      await onRefresh();
    } catch (err) {
      setActionError(err.message || 'Could not delete tour package.');
    }
  };

  return (
    <div className="admin-tab-content">
      {actionError && <div className="alert alert--error">{actionError}</div>}
      <div className="admin-section-bar">
        <h3>Manage Tour Packages ({packages.length})</h3>
        <Button size="sm" onClick={openCreate}>
          <Plus size={16} /> Add Tour Package
        </Button>
      </div>

      <div className="admin-crud-list">
        {packages.map((p) => (
          <article key={p._id} className="admin-crud-row">
            <div>
              <div className="admin-crud-row__badges">
                <Badge tone="primary">{p.region}</Badge>
                <Badge tone="accent">${p.priceUsd}</Badge>
                <Badge tone="neutral">{p.durationDays} Days</Badge>
              </div>
              <h4>{p.title}</h4>
              <p className="admin-muted">
                Destination: {p.destinationSlug} · Departs {p.departureCity} · Max {p.groupSizeMax} guests
              </p>
            </div>
            <div className="admin-row-actions">
              <button type="button" className="admin-icon-btn" onClick={() => openEdit(p)}>
                <Pencil size={15} /> Edit
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="admin-icon-btn admin-icon-btn--danger"
                  onClick={() => handleDelete(p)}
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
        title={editingId ? 'Edit Tour Package' : 'Create Tour Package'}
      >
        <form onSubmit={handleSave} className="admin-modal-form">
          {error && <div className="alert alert--error">{error}</div>}
          <div className="form-field">
            <label className="form-label">Package Title</label>
            <input
              className="form-control"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="grid-2">
            <div className="form-field">
              <label className="form-label">Destination</label>
              <select
                className="form-control"
                value={form.destinationSlug}
                onChange={(e) => setForm({ ...form, destinationSlug: e.target.value })}
              >
                {destinations.map((d) => (
                  <option key={d.slug} value={d.slug}>{d.name}</option>
                ))}
              </select>
            </div>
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
          </div>
          <div className="grid-3">
            <div className="form-field">
              <label className="form-label">Duration (Days)</label>
              <input
                type="number"
                min={1}
                className="form-control"
                value={form.durationDays}
                onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Price (USD)</label>
              <input
                type="number"
                min={50}
                className="form-control"
                value={form.priceUsd}
                onChange={(e) => setForm({ ...form, priceUsd: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Max Guests</label>
              <input
                type="number"
                min={1}
                className="form-control"
                value={form.groupSizeMax}
                onChange={(e) => setForm({ ...form, groupSizeMax: e.target.value })}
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
              <label className="form-label">Departure City</label>
              <input
                className="form-control"
                value={form.departureCity}
                onChange={(e) => setForm({ ...form, departureCity: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field">
            <label className="form-label">Summary</label>
            <textarea
              rows={3}
              className="form-control"
              required
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Inclusions (comma-separated)</label>
            <input
              className="form-control"
              value={form.includedText}
              onChange={(e) => setForm({ ...form, includedText: e.target.value })}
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
            {saving ? 'Saving...' : 'Save Tour Package'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
