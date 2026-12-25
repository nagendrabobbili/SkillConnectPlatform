import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bike, Car, CheckCircle2 } from 'lucide-react';
import { useBookingDraft } from '../../context/BookingDraftContext';
import BackButton from '../../components/BackButton';
import Breadcrumbs from '../../components/Breadcrumbs';
import twoWheelerImg from '../../assets/two-wheeler.jpg';
import fourWheelerImg from '../../assets/four-wheeler.jpg';

export default function VehicleSelectionPage() {
  const navigate = useNavigate();
  const { updateDraft } = useBookingDraft();

  function selectCategory(category) {
    updateDraft({ category, vehicleId: '' });
    navigate(`/customer/mechanics?category=${category}`);
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/customer/dashboard' },
          { label: 'Select Vehicle Category' },
        ]}
      />
      <BackButton to="/customer/dashboard" label="Back to Dashboard" />

      <div className="page-header">
        <div>
          <h1 className="page-title">Step 1: Choose Your Vehicle Category</h1>
          <p className="page-subtitle">
            We will only show verified mechanics who support your selected vehicle type.
          </p>
        </div>
      </div>

      <div className="category-grid">
        <article className="category-card">
          <img src={twoWheelerImg} alt="Mechanic servicing a two-wheeler motorcycle" />
          <div className="category-card-body">
            <div className="flex items-center gap-2">
              <Bike size={22} color="#e87524" />
              <h2>Two Wheeler</h2>
            </div>
            <p className="text-sm text-muted">Bikes and scooters — routine maintenance, brakes, clutch, and engine repair.</p>
            <ul className="category-list">
              <li><CheckCircle2 size={15} color="#16845b" /> Bikes &amp; motorcycles</li>
              <li><CheckCircle2 size={15} color="#16845b" /> Scooters &amp; mopeds</li>
            </ul>
            <button
              type="button"
              className="btn btn-accent mt-2"
              onClick={() => selectCategory('TWO_WHEELER')}
            >
              <span>Continue with Two Wheeler</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </article>

        <article className="category-card">
          <img src={fourWheelerImg} alt="Technician inspecting a four-wheeler SUV" />
          <div className="category-card-body">
            <div className="flex items-center gap-2">
              <Car size={22} color="#e87524" />
              <h2>Four Wheeler</h2>
            </div>
            <p className="text-sm text-muted">Cars and SUVs — diagnostics, engine work, brakes, suspension, AC, and servicing.</p>
            <ul className="category-list">
              <li><CheckCircle2 size={15} color="#16845b" /> Hatchbacks &amp; sedans</li>
              <li><CheckCircle2 size={15} color="#16845b" /> SUVs &amp; passenger cars</li>
            </ul>
            <button
              type="button"
              className="btn btn-accent mt-2"
              onClick={() => selectCategory('FOUR_WHEELER')}
            >
              <span>Continue with Four Wheeler</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
