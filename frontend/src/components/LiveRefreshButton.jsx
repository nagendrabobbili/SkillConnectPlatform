import { useState } from 'react';
import { RefreshCw } from 'lucide-react';

export default function LiveRefreshButton({ onRefresh, label = 'Refresh' }) {
  const [refreshing, setRefreshing] = useState(false);

  async function handleClick() {
    if (refreshing || !onRefresh) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      window.setTimeout(() => setRefreshing(false), 300);
    }
  }

  return (
    <button
      type="button"
      className="btn btn-secondary btn-sm live-refresh-btn"
      onClick={handleClick}
      disabled={refreshing}
      title="Auto-updates every 12 seconds while this tab is open"
    >
      <span className="live-dot" aria-hidden="true" />
      <RefreshCw size={14} className={refreshing ? 'sc-spin-icon' : ''} />
      <span>{refreshing ? 'Refreshing...' : label}</span>
    </button>
  );
}
