import { Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/', light = false }) {
  return (
    <Link to={to} className={`brand-mark ${light ? 'light' : ''}`}>
      <span className="brand-icon-box" aria-hidden="true">
        <Wrench size={18} strokeWidth={2.2} />
      </span>
      <span>
        Skill<span className="brand-accent">Connect</span>
      </span>
    </Link>
  );
}
