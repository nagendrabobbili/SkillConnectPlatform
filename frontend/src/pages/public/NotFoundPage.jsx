import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import EmptyState from '../../components/EmptyState';

export default function NotFoundPage() {
  return (
    <div className="container" style={{ padding: '4rem 1.5rem' }}>
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you requested does not exist or may have been moved."
        action={
          <Link to="/" className="btn btn-primary">
            Return to Home
          </Link>
        }
      />
    </div>
  );
}
