import { Link } from 'react-router-dom';
import {
  Bike,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Home,
  MapPin,
  Search,
  ShieldCheck,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { SERVICE_CATEGORIES } from '../../services/serviceCategories';
import heroWorkshopImg from '../../assets/hero-workshop.jpg';
import twoWheelerImg from '../../assets/two-wheeler.jpg';
import fourWheelerImg from '../../assets/four-wheeler.jpg';

const STEPS = [
  {
    step: '1',
    title: 'Choose Vehicle Category',
    description: 'Select Two Wheeler (Bikes & Scooters) or Four Wheeler (Cars & SUVs) so you only see qualified mechanics.',
  },
  {
    step: '2',
    title: 'Compare Verified Mechanics',
    description: 'Filter by city, specialization, experience, rating, and availability. Inspect workshop location on the map.',
  },
  {
    step: '3',
    title: 'Book Home or Workshop Service',
    description: 'Pick your vehicle, describe the problem, choose a preferred date and time, and confirm your booking.',
  },
  {
    step: '4',
    title: 'Track Progress & Review',
    description: 'Follow status updates from request acceptance to completion, then share your rating and feedback.',
  },
];

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Admin-Verified Mechanics',
    description: 'Every mechanic registration is reviewed and approved by the SkillConnect administrator before accepting jobs.',
  },
  {
    icon: Home,
    title: 'Home & Workshop Options',
    description: 'Have a mechanic come to your home address or drive directly to the workshop that fits your schedule.',
  },
  {
    icon: MapPin,
    title: 'Location-Based Discovery',
    description: 'View mechanic cities and workshop locations directly on OpenStreetMap before making your choice.',
  },
  {
    icon: Search,
    title: 'Category-Matched Results',
    description: 'We only show mechanics who service your exact vehicle category — two wheelers or four wheelers.',
  },
  {
    icon: ClipboardCheck,
    title: 'Transparent Job Tracking',
    description: 'Every booking follows a clear lifecycle: Pending, Accepted, In Progress, and Completed.',
  },
  {
    icon: UserCheck,
    title: 'Role-Protected Accounts',
    description: 'Separate customer, mechanic, and admin portals keep bookings and personal details private.',
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="fade-up">
            <span className="hero-eyebrow">
              <Wrench size={14} />
              Vehicle Service Platform
            </span>
            <h1 className="hero-title">
              Trusted local mechanics &amp; home service professionals at your doorstep.
            </h1>
            <p className="hero-description">
              Find verified local pros for Two &amp; Four Wheeler servicing, Plumbing, Electrical,
              Carpentry, AC &amp; Appliance Repair, Cleaning, and Painting. Speak your problem with
              voice assist and get matched with nearby pros who carry the right spare parts.
            </p>
            <div className="hero-ctas">
              <Link to="/register/customer" className="btn btn-accent btn-lg">
                <Search size={18} />
                Find a Mechanic
              </Link>
              <Link to="/register/mechanic" className="btn btn-secondary btn-lg">
                Join as a Mechanic
              </Link>
            </div>
            <div className="hero-trust-row">
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="#16845b" />
                Verified mechanics
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="#16845b" />
                Home &amp; workshop service
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="#16845b" />
                Clear status tracking
              </span>
            </div>
          </div>

          <div className="hero-image-wrap fade-up fade-up-delay-1">
            <img
              src={heroWorkshopImg}
              alt="Certified mechanic inspecting a car engine bay in a clean workshop"
            />
          </div>
        </div>
      </section>

      {/* All Available Local Services */}
      <section className="home-section">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Local Services Directory</div>
            <h2 className="section-title">One platform for every local repair &amp; home service</h2>
            <p className="section-desc">
              Choose the service you need — book at your home or visit a nearby workshop.
            </p>
          </div>

          <div className="benefits-grid">
            {SERVICE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.code}
                  to={`/customer/mechanics?serviceType=${cat.code}${cat.legacyVehicleCategory ? `&category=${cat.legacyVehicleCategory}` : ''}`}
                  className="benefit-card"
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}
                >
                  <span className="benefit-icon" aria-hidden="true" style={{ marginBottom: 0 }}>
                    <Icon size={20} color="#e87524" />
                  </span>
                  <h3>{cat.label}</h3>
                  <p className="text-sm text-muted">{cat.description}</p>
                  <span className="text-xs font-semibold mt-1" style={{ color: 'var(--color-accent)' }}>
                    Explore nearby pros →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Supported Vehicle Categories */}
      <section id="services" className="home-section">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Supported Vehicle Categories</div>
            <h2 className="section-title">Focused strictly on vehicle care</h2>
            <p className="section-desc">
              Choose the category that matches your vehicle. Mechanics on SkillConnect are
              listed only for the categories they are equipped to service.
            </p>
          </div>

          <div className="category-grid">
            <article className="category-card">
              <img
                src={twoWheelerImg}
                alt="Mechanic servicing a motorcycle on a hydraulic lift"
              />
              <div className="category-card-body">
                <div className="flex items-center gap-2">
                  <Bike size={20} color="#e87524" />
                  <h3>Two Wheeler Service</h3>
                </div>
                <p className="text-sm text-muted">
                  Routine maintenance, brake inspection, engine tuning, and roadside breakdown
                  repairs for bikes and scooters.
                </p>
                <ul className="category-list">
                  <li><CheckCircle2 size={15} color="#16845b" /> Motorcycles and commuter bikes</li>
                  <li><CheckCircle2 size={15} color="#16845b" /> Gearless and electric-free scooters</li>
                  <li><CheckCircle2 size={15} color="#16845b" /> Home visits or workshop drop-off</li>
                </ul>
                <div className="mt-2">
                  <Link to="/customer/mechanics?category=TWO_WHEELER" className="btn btn-primary">
                    Find Two Wheeler Mechanics
                  </Link>
                </div>
              </div>
            </article>

            <article className="category-card">
              <img
                src={fourWheelerImg}
                alt="Technician inspecting the brake assembly of a compact SUV"
              />
              <div className="category-card-body">
                <div className="flex items-center gap-2">
                  <Car size={20} color="#e87524" />
                  <h3>Four Wheeler Service</h3>
                </div>
                <p className="text-sm text-muted">
                  Comprehensive servicing, engine diagnostics, suspension, brakes, AC, and
                  general repair work for cars and SUVs.
                </p>
                <ul className="category-list">
                  <li><CheckCircle2 size={15} color="#16845b" /> Hatchbacks, sedans, and SUVs</li>
                  <li><CheckCircle2 size={15} color="#16845b" /> Periodic maintenance and diagnostics</li>
                  <li><CheckCircle2 size={15} color="#16845b" /> Home inspection or workshop bays</li>
                </ul>
                <div className="mt-2">
                  <Link to="/customer/mechanics?category=FOUR_WHEELER" className="btn btn-primary">
                    Find Four Wheeler Mechanics
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="home-section">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">How SkillConnect Works</div>
            <h2 className="section-title">Book vehicle service in four simple steps</h2>
            <p className="section-desc">
              Designed so you always know what to do next — from picking your vehicle to
              reviewing completed work.
            </p>
          </div>

          <div className="steps-grid">
            {STEPS.map((item) => (
              <div key={item.step} className="step-card">
                <span className="step-number">{item.step}</span>
                <h3>{item.title}</h3>
                <p className="text-sm text-muted mt-2">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose SkillConnect */}
      <section id="why-skillconnect" className="home-section">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Why Choose SkillConnect</div>
            <h2 className="section-title">Built for clarity, safety, and reliability</h2>
            <p className="section-desc">
              No guesswork when selecting a mechanic or wondering when your vehicle will be ready.
            </p>
          </div>

          <div className="benefits-grid">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="benefit-card">
                  <span className="benefit-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <h3>{item.title}</h3>
                  <p className="text-sm text-muted mt-2">{item.description}</p>
                </div>
              );
            })}
          </div>

          <div className="cta-strip">
            <div>
              <h2>Are you a professional vehicle mechanic?</h2>
              <p className="mt-2">
                Register your workshop on SkillConnect, get verified by our administrator, and
                start receiving two-wheeler and four-wheeler booking requests.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/register/mechanic" className="btn btn-accent btn-lg">
                Join as a Mechanic
              </Link>
              <Link to="/login/customer" className="btn btn-secondary btn-lg">
                Customer Login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
