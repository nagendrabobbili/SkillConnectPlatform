import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBookingDraft } from '../../context/BookingDraftContext';
import { SERVICE_CATEGORIES } from '../../services/serviceCategories';
import BackButton from '../../components/BackButton';
import Breadcrumbs from '../../components/Breadcrumbs';

export default function VehicleSelectionPage() {
  const navigate = useNavigate();
  const { updateDraft } = useBookingDraft();

  function selectService(cat) {
    updateDraft({
      category: cat.legacyVehicleCategory || '',
      vehicleId: '',
    });
    navigate(`/customer/mechanics?serviceType=${cat.code}${cat.legacyVehicleCategory ? `&category=${cat.legacyVehicleCategory}` : ''}`);
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/customer/dashboard' },
          { label: 'Browse Local Services' },
        ]}
      />
      <BackButton to="/customer/dashboard" label="Back to Dashboard" />

      <div className="page-header">
        <div>
          <h1 className="page-title">Step 1: Choose the Service You Need</h1>
          <p className="page-subtitle">
            Browse verified local mechanics and home service professionals — or describe your problem by voice with our AI Finder.
          </p>
        </div>
        <Link to="/customer/assistant" className="btn btn-accent">
          <Sparkles size={16} />
          Not Sure? Use AI Voice Finder
        </Link>
      </div>

      <div className="cards-grid">
        {SERVICE_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <article key={cat.code} className="mechanic-card">
              <div className="flex items-center gap-3">
                <span className="benefit-icon" style={{ marginBottom: 0 }} aria-hidden="true">
                  <Icon size={20} color="#e87524" />
                </span>
                <div>
                  <h2 style={{ fontSize: '1.05rem' }}>{cat.label}</h2>
                  <span className="text-xs text-muted">{cat.shortLabel}</span>
                </div>
              </div>
              <p className="text-sm text-muted">{cat.description}</p>
              <button
                type="button"
                className="btn btn-primary mt-2"
                onClick={() => selectService(cat)}
              >
                <span>Find Nearby Pros</span>
                <ArrowRight size={15} />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
