import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange, size = 18 }) {
  const interactive = typeof onChange === 'function';

  return (
    <span className="stars-row" role={interactive ? 'radiogroup' : 'img'} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (interactive) {
          return (
            <button
              key={star}
              type="button"
              className={`star-btn ${filled ? 'filled' : ''}`}
              onClick={() => onChange(star)}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            >
              <Star size={size} fill={filled ? '#e87524' : 'none'} />
            </button>
          );
        }
        return (
          <Star
            key={star}
            size={size}
            color={filled ? '#e87524' : '#d0d5dd'}
            fill={filled ? '#e87524' : 'none'}
            aria-hidden="true"
          />
        );
      })}
    </span>
  );
}
