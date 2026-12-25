import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Displays a crisp Warm Orange top progress bar and scrolls cleanly to top
 * whenever the user navigates between pages.
 */
export default function RouteProgressBar() {
  const { pathname, search } = useLocation();
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setAnimating(true);
    const timer = window.setTimeout(() => setAnimating(false), 480);
    return () => window.clearTimeout(timer);
  }, [pathname, search]);

  return (
    <div
      className={`route-progress-track ${animating ? 'active' : ''}`}
      aria-hidden="true"
    >
      <div className="route-progress-bar" />
    </div>
  );
}
