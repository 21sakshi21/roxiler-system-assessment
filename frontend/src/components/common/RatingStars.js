import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const RatingStars = ({ 
  rating, 
  totalStars = 5, 
  interactive = false, 
  onRatingChange = null,
  size = '1.2rem',
  showNumber = false
}) => {
  const handleClick = (index) => {
    if (interactive && onRatingChange) {
      onRatingChange(index + 1);
    }
  };

  const renderStar = (index) => {
    const starValue = index + 1;
    const isFilled = starValue <= Math.floor(rating);
    const isHalf = !isFilled && starValue - 0.5 <= rating;

    let StarIcon = FaRegStar;
    if (isFilled) StarIcon = FaStar;
    else if (isHalf) StarIcon = FaStarHalfAlt;

    return (
      <StarIcon
        key={index}
        className={isFilled || isHalf ? 'text-warning' : 'text-muted'}
        style={{ 
          cursor: interactive ? 'pointer' : 'default', 
          fontSize: size,
          marginRight: '2px',
          transition: 'transform 0.2s'
        }}
        onMouseEnter={(e) => interactive && (e.currentTarget.style.transform = 'scale(1.2)')}
        onMouseLeave={(e) => interactive && (e.currentTarget.style.transform = 'scale(1)')}
        onClick={() => handleClick(index)}
      />
    );
  };

  return (
    <span className="d-inline-flex align-items-center">
      {Array.from({ length: totalStars }, (_, i) => renderStar(i))}
      {showNumber && (
        <span className="ms-2 text-muted small">
          {rating ? rating.toFixed(1) : 'No rating'}
        </span>
      )}
    </span>
  );
};

export default RatingStars;