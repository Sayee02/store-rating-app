import React, { useState } from 'react';

/**
 * Click-to-rate 1-5 star widget.
 * `value` = the currently saved rating (or 0/undefined if none yet).
 * `onChange(newValue)` fires when the user clicks a star.
 * `readOnly` renders a static display (used for showing overall averages).
 */
export default function StarRating({ value = 0, onChange, readOnly = false, size = 22 }) {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;

  return (
    <div className="star-rating" role="img" aria-label={`Rating: ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star ${star <= display ? 'star-filled' : 'star-empty'}`}
          style={{ fontSize: size, cursor: readOnly ? 'default' : 'pointer' }}
          onMouseEnter={() => !readOnly && setHovered(star)}
          onMouseLeave={() => !readOnly && setHovered(0)}
          onClick={() => !readOnly && onChange && onChange(star)}
        >
          &#9733;
        </span>
      ))}
    </div>
  );
}
