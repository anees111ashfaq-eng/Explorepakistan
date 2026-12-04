import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../common/Button.jsx';
import { Badge } from '../common/Badge.jsx';
import { Modal } from '../common/Modal.jsx';
import { REGION_FILTER_OPTIONS } from '../../data/travelMeta.js';
import {
  adminCreateHotel,
  adminUpdateHotel,
  adminDeleteHotel,
} from '../../services/adminService.js';

const REGIONS = REGION_FILTER_OPTIONS.filter((r) => r !== 'All');
const TIERS = ['Ultra-Luxury', 'Boutique Heritage', 'Alpine Resort'];

const EMPTY_FORM = {
  name: '',
  location: '',
  region: 'Gilgit-Baltistan',
  tier: 'Alpine Resort',
  pricePerNightUsd: 180,
  rating: 4.8,
  tagline: '',
  description: '',
  amenitiesText: '',
  visualTheme: 'luxury-hotel',
  featured: false,
};

export function AdminHotelsTab({ hotels, onRefresh, isAdmin }) {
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

  const openEdit = (hotel) => {
    setEditingId(hotel._id);
    setForm({
      name: hotel.name,
      location: hotel.location,
      region: hotel.region,
      tier: hotel.tier,
      pricePerNightUsd: hotel.pricePerNightUsd,
      rating: hotel.rating || 4.8,
      tagline: hotel.tagline,
      description: hotel.description,
      amenitiesText: (hotel.amenities || []).join(', '),
      visualTheme: hotel.visualTheme || 'luxury-hotel',
      featured: Boolean(hotel.featured),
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
      location: form.location.trim(),
      region: form.region,
      tier: form.tier,
      pricePerNightUsd: Number(form.pricePerNightUsd),
      rating: Number(form.rating),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      amenities: form.amenitiesText.split(',').map((s) => s.trim()).filter(Boolean),
      visualTheme: form.visualTheme,
      featured: form.featured,
    };

    try {
      if (editingId) {
        await adminUpdateHotel(editingId, payload);
      } else {
        await adminCreateHotel(payload);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err.message || 'Could not save hotel.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (hotel) => {
    if (!window.confirm(`Delete hotel "${hotel.name}"?`)) return;
    setActionError('');
    try {
      await adminDeleteHotel(hotel._id);
      await onRefresh();
    } catch (err) {
      setActionError(err.message || 'Could not delete hotel.');
    }
  };

  return (
    <div className="admin-tab-content">
      {actionError && <div className="alert alert--error">{actionError}</div>}
      <div className="admin-section-bar">
        <h3>Manage Hotels ({hotels.length})</h3>
        <Button size="sm" onClick={openCreate}>
          <Plus size={16} /> Add Hotel
        </Button>
      </div>

      <div className="admin-crud-list">
        {hotels.map((h) => (
          <article key={h._id} className="admin-crud-row">
            <div>
              <div className="admin-crud-row__badges">
                <Badge tone="primary">{h.region}</Badge>
                <Badge tone="accent">{h.tier}</Badge>
                <Badge tone="neutral">${h.pricePerNightUsd}/night</Badge>
              </div>
              <h4>{h.name}</h4>
              <p className="admin-muted">{h.location} · Rating {h.rating}</p>
            </div>
            <div className="admin-row-actions">
              <button type="button" className="admin-icon-btn" onClick={() => openEdit(h)}>
                <Pencil size={15} /> Edit
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="admin-icon-btn admin-icon-btn--danger"
                  onClick={() => handleDelete(h)}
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
        title={editingId ? 'Edit Hotel' : 'Add Partner Hotel'}
      >
        <form onSubmit={handleSave} className="admin-modal-form">
          {error && <div className="alert alert--error">{error}</div>}
          <div className="form-field">
            <label className="form-label">Hotel Name</label>
            <input
              className="form-control"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="grid-2">
            <div className="form-field">
              <label className="form-label">Location</label>
              <input
                className="form-control"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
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
              <label className="form-label">Tier</label>
              <select
                className="form-control"
                value={form.tier}
                onChange={(e) => setForm({ ...form, tier: e.target.value })}
              >
                {TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Rate ($/night)</label>
              <input
                type="number"
                min={20}
                className="form-control"
                value={form.pricePerNightUsd}
                onChange={(e) => setForm({ ...form, pricePerNightUsd: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Rating</label>
              <input
                type="number"
                step="0.1"
                min={1}
                max={5}
                className="form-control"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
              />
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
          <div className="form-field">
            <label className="form-label">Amenities (comma-separated)</label>
            <input
              className="form-control"
              value={form.amenitiesText}
              onChange={(e) => setForm({ ...form, amenitiesText: e.target.value })}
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
            {saving ? 'Saving...' : 'Save Hotel'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
