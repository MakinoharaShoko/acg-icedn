import React, {useState} from 'react';

interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  isFlipped?: boolean;
  onToggle?: () => void;
}

const FlipCard: React.FC<FlipCardProps> = ({front, back, isFlipped, onToggle}) => {
  const [innerFlipped, setInnerFlipped] = useState(false);
  const flipped = isFlipped ?? innerFlipped;

  const handleClick = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInnerFlipped((prev) => !prev);
    }
  };

  return (
    <div className="flip-card" onClick={handleClick}>
      <div className={`flip-card-inner ${flipped ? 'flipped' : ''}`}>
        <div className="flip-card-front">
          {front}
        </div>
        <div className="flip-card-back">
          {back}
        </div>
      </div>
    </div>
  );
};

export default FlipCard;
