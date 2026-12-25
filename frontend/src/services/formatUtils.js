export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ERR_NETWORK') {
    return 'Unable to connect to the server. Make sure the backend is running on port 8081.';
  }
  return fallback;
}

export function getApiFieldErrors(error) {
  return error?.response?.data?.fieldErrors || {};
}

export function formatCategory(category) {
  if (category === 'TWO_WHEELER') return 'Two Wheeler';
  if (category === 'FOUR_WHEELER') return 'Four Wheeler';
  return category || '—';
}

export function formatServiceMode(mode) {
  if (mode === 'HOME_SERVICE') return 'Home Service';
  if (mode === 'WORKSHOP_SERVICE') return 'Workshop Service';
  return mode || '—';
}

export function formatStatusLabel(status) {
  if (!status) return '—';
  return status
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}
