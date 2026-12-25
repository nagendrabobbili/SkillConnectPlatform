import { useEffect, useState } from 'react';
import { Bike, Car, Edit2, Plus, Trash2 } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { formatCategory, getApiErrorMessage, getApiFieldErrors } from '../../services/formatUtils';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';

const EMPTY_FORM = {
  category: 'TWO_WHEELER',
  brand: '',
  model: '',
  registrationNumber: '',
  manufactureYear: '',
};

export default function MyVehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  async function loadVehicles() {
    try {
      const data = await customerService.getVehicles();
      setVehicles(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load vehicles.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVehicles();
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setError('');
    setSuccess('');
    setShowForm(true);
  }

  function openEdit(vehicle) {
    setEditingId(vehicle.id);
    setForm({
      category: vehicle.category,
      brand: vehicle.brand,
      model: vehicle.model,
      registrationNumber: vehicle.registrationNumber,
      manufactureYear: vehicle.manufactureYear || '',
    });
    setFieldErrors({});
    setError('');
    setSuccess('');
    setShowForm(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    setFieldErrors({});
    try {
      const payload = {
        ...form,
        manufactureYear: form.manufactureYear ? Number(form.manufactureYear) : null,
      };
      if (editingId) {
        const updated = await customerService.updateVehicle(editingId, payload);
        setVehicles((prev) => prev.map((v) => (v.id === editingId ? updated : v)));
        setSuccess('Vehicle updated successfully.');
      } else {
        const created = await customerService.addVehicle(payload);
        setVehicles((prev) => [created, ...prev]);
        setSuccess('Vehicle added successfully.');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save vehicle.'));
      setFieldErrors(getApiFieldErrors(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setError('');
    setSuccess('');
    try {
      await customerService.deleteVehicle(deleteTarget.id);
      setVehicles((prev) => prev.filter((v) => v.id !== deleteTarget.id));
      setDeleteTarget(null);
      setSuccess('Vehicle removed.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to remove vehicle.'));
      setDeleteTarget(null);
    }
  }

  if (loading) return <Loader text="Loading your vehicles..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Vehicles</h1>
          <p className="page-subtitle">Save your bikes, scooters, cars, or SUVs for faster service booking.</p>
        </div>
        <button type="button" className="btn btn-accent" onClick={openAdd}>
          <Plus size={16} />
          Add Vehicle
        </button>
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      {showForm && (
        <div className="card mb-6">
          <h2 className="card-title">{editingId ? 'Edit Vehicle' : 'Add a New Vehicle'}</h2>
          <form onSubmit={handleSave} noValidate>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Category <span className="form-required">*</span></label>
                <select
                  className="form-select"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                >
                  <option value="TWO_WHEELER">Two Wheeler (Bike / Scooter)</option>
                  <option value="FOUR_WHEELER">Four Wheeler (Car / SUV)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Registration Number <span className="form-required">*</span></label>
                <input
                  type="text"
                  className={`form-input ${fieldErrors.registrationNumber ? 'has-error' : ''}`}
                  placeholder="e.g. TS09AB1234"
                  value={form.registrationNumber}
                  onChange={(e) => setForm((p) => ({ ...p, registrationNumber: e.target.value }))}
                />
                {fieldErrors.registrationNumber && <span className="form-error">{fieldErrors.registrationNumber}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Brand <span className="form-required">*</span></label>
                <input
                  type="text"
                  className={`form-input ${fieldErrors.brand ? 'has-error' : ''}`}
                  placeholder="e.g. Honda, Maruti, Royal Enfield"
                  value={form.brand}
                  onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                />
                {fieldErrors.brand && <span className="form-error">{fieldErrors.brand}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Model <span className="form-required">*</span></label>
                <input
                  type="text"
                  className={`form-input ${fieldErrors.model ? 'has-error' : ''}`}
                  placeholder="e.g. Activa 6G, Swift, Creta"
                  value={form.model}
                  onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
                />
                {fieldErrors.model && <span className="form-error">{fieldErrors.model}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Manufacture Year</label>
                <input
                  type="number"
                  min="1970"
                  max="2030"
                  className={`form-input ${fieldErrors.manufactureYear ? 'has-error' : ''}`}
                  placeholder="e.g. 2022"
                  value={form.manufactureYear}
                  onChange={(e) => setForm((p) => ({ ...p, manufactureYear: e.target.value }))}
                />
                {fieldErrors.manufactureYear && <span className="form-error">{fieldErrors.manufactureYear}</span>}
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Vehicle' : 'Save Vehicle'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title="No vehicles saved yet"
          description="Add your two-wheeler or four-wheeler details so booking takes only a few seconds."
          action={
            <button type="button" className="btn btn-accent" onClick={openAdd}>
              Add Your First Vehicle
            </button>
          }
        />
      ) : (
        <div className="cards-grid">
          {vehicles.map((v) => (
            <article key={v.id} className="mechanic-card">
              <div className="flex items-center justify-between">
                <span className="badge badge-navy">
                  {v.category === 'TWO_WHEELER' ? <Bike size={13} /> : <Car size={13} />}
                  {formatCategory(v.category)}
                </span>
                {v.manufactureYear && <span className="text-xs text-muted">{v.manufactureYear}</span>}
              </div>
              <div>
                <h3>{v.brand} {v.model}</h3>
                <p className="text-sm text-muted">{v.registrationNumber}</p>
              </div>
              <div className="flex gap-2 mt-2">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(v)}>
                  <Edit2 size={14} />
                  Edit Vehicle
                </button>
                <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setDeleteTarget(v)}>
                  <Trash2 size={14} />
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove vehicle?"
        message={deleteTarget ? `Remove ${deleteTarget.brand} ${deleteTarget.model} (${deleteTarget.registrationNumber}) from your account?` : ''}
        confirmLabel="Remove Vehicle"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
