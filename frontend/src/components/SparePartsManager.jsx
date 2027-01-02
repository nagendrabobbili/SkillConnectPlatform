import { useEffect, useState } from 'react';
import { PackageCheck, Plus, Trash2 } from 'lucide-react';
import { mechanicService } from '../services/mechanicService';
import { getApiErrorMessage } from '../services/formatUtils';
import { SERVICE_CATEGORIES, formatServiceType } from '../services/serviceCategories';
import AlertBanner from './AlertBanner';

/**
 * Allows mechanics and local service professionals to list real spare parts
 * or materials they carry in stock for AI recommendation matching.
 */
export default function SparePartsManager() {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [partName, setPartName] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const list = await mechanicService.getSpareParts();
        if (active) setParts(list);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Unable to load spare parts inventory.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  async function handleAddPart(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (!partName.trim()) {
      setError('Enter a spare part or material name.');
      return;
    }
    setSaving(true);
    try {
      const added = await mechanicService.addSparePart({
        partName: partName.trim(),
        serviceType: serviceType || null,
        inStock: true,
        estimatedPrice: estimatedPrice !== '' ? Number(estimatedPrice) : null,
      });
      setParts((prev) => [...prev, added].sort((a, b) => a.partName.localeCompare(b.partName)));
      setPartName('');
      setEstimatedPrice('');
      setSuccess('Added to your available spare parts / materials.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not add spare part.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStock(part) {
    setError('');
    try {
      const updated = await mechanicService.updateSparePart(part.id, {
        partName: part.partName,
        serviceType: part.serviceType,
        inStock: !part.inStock,
        estimatedPrice: part.estimatedPrice,
      });
      setParts((prev) => prev.map((p) => (p.id === part.id ? updated : p)));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update stock status.'));
    }
  }

  async function handleDelete(partId) {
    setError('');
    try {
      await mechanicService.deleteSparePart(partId);
      setParts((prev) => prev.filter((p) => p.id !== partId));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not remove spare part.'));
    }
  }

  return (
    <div className="card mt-6">
      <div className="flex items-center gap-2 mb-1">
        <PackageCheck size={20} color="#e87524" />
        <h2 className="card-title" style={{ marginBottom: 0 }}>My Spare Parts &amp; Materials Inventory</h2>
      </div>
      <p className="text-sm text-muted mb-4">
        List the parts or materials you keep in stock (e.g., Spark Plug, Brake Pad, PVC Pipe, MCB Breaker, AC Gas).
        Our Smart AI Finder prioritizes nearby professionals who have the needed parts in stock.
      </p>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      <form onSubmit={handleAddPart} className="filter-bar" style={{ gridTemplateColumns: '2fr 1.5fr 1fr auto', marginBottom: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Part / Material Name</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Brake Pad, PVC Pipe, Fan Capacitor"
            value={partName}
            onChange={(e) => setPartName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Service Category (Optional)</label>
          <select
            className="form-select"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            <option value="">Any category</option>
            {SERVICE_CATEGORIES.map((c) => (
              <option key={c.code} value={c.code}>{c.label}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Est. Price (₹)</label>
          <input
            type="number"
            min="0"
            step="any"
            className="form-input"
            placeholder="Optional"
            value={estimatedPrice}
            onChange={(e) => setEstimatedPrice(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Plus size={15} />
          <span>{saving ? 'Adding...' : 'Add Part'}</span>
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-muted">Loading inventory...</p>
      ) : parts.length === 0 ? (
        <p className="text-sm text-muted">No spare parts or materials added yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Part / Material</th>
                <th>Category</th>
                <th>Est. Price</th>
                <th>Stock Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {parts.map((part) => (
                <tr key={part.id}>
                  <td className="font-semibold">{part.partName}</td>
                  <td>{part.serviceType ? formatServiceType(part.serviceType) : 'General'}</td>
                  <td>{part.estimatedPrice != null ? `₹${part.estimatedPrice}` : '—'}</td>
                  <td>
                    <span className={`badge ${part.inStock ? 'badge-success' : 'badge-neutral'}`}>
                      {part.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleToggleStock(part)}
                      >
                        {part.inStock ? 'Mark Out' : 'Mark In Stock'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => handleDelete(part.id)}
                        title="Remove part"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
