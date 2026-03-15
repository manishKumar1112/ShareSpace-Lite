import { Star, StarHalf } from 'lucide-react';

const StarDisplay = ({ rating, numRatings, showCount = true, size = 'sm' }) => {
  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };
  
  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const currentSize = iconSizes[size] || iconSizes.sm;
  const currentTextSize = textSizes[size] || textSizes.sm;
  
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex text-yellow-400">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} className={`${currentSize} fill-yellow-400`} />
        ))}
        {hasHalfStar && (
          <div className="relative">
            <Star className={`${currentSize} text-gray-200 fill-gray-200`} />
            <div className="absolute inset-0 overflow-hidden w-[50%]">
              <Star className={`${currentSize} text-yellow-400 fill-yellow-400`} />
            </div>
          </div>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={`empty-${i}`} className={`${currentSize} text-gray-200 fill-gray-200`} />
        ))}
      </div>
      
      {showCount && (
        <span className={`${currentTextSize} font-medium text-gray-500 whitespace-nowrap`}>
          {rating > 0 ? rating.toFixed(1) : 'No ratings'} 
          {numRatings !== undefined && ` (${numRatings})`}
        </span>
      )}
    </div>
  );
};

export default StarDisplay;
