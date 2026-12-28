import React from 'react';
import { SIDE_LEFT } from '../constants.js';

const CLASS_RAIL_LEFT = 'new-span-rail-left rail-section';
const CLASS_RAIL_RIGHT = 'new-span-rail-right rail-section';
const CLASS_MEGALATERAL = 'megalateral';
const CLASS_IMG = 'megalateral-img';

const Megalateral = ({ imageUrl, side }) => {
  const railClass = side === SIDE_LEFT ? CLASS_RAIL_LEFT : CLASS_RAIL_RIGHT;
  const altText = `Publicidad ${side}`;

  const getAd = () => {
    if (!imageUrl) return null;
    return (
      <aside className={railClass}>
        <div className={CLASS_MEGALATERAL}>
          <img className={CLASS_IMG} src={imageUrl} alt={altText} />
        </div>
      </aside>
    );
  };

  return getAd();
};

export default Megalateral;
