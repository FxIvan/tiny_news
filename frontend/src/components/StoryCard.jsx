import React from 'react';
import { Link } from 'react-router-dom';

const StoryCard = ({ note, showDeck = false, big = false }) => {
  if (!note) return null;

  const getInfo = () => (
    <div className="story-card-info">
      <h2 className={big ? 'story-card-hl story-card-hl-big headline-link' : 'story-card-hl headline-link'}>
        <span className="story-card-hl-text">{note.title}</span>
      </h2>
      {showDeck && note.deck ? <h3 className="story-card-deck">{note.deck}</h3> : null}
      <div className="story-card-details-ctn">
        <p className="story-card-author-ctn">
          Por <b className="story-card-author-name">{note.author}</b>
        </p>
      </div>
    </div>
  );

  const getImage = () => {
    if (!note.imageUrl) return null;
    return (
      <div className="story-card-img-ctn">
        <img className="global-image story-card-img" src={note.imageUrl} alt={note.title} />
      </div>
    );
  };

  return (
    <Link to={`/nota/${note.slug}`} className="story-card-ctn">
      {getInfo()}
      {getImage()}
    </Link>
  );
};

export default StoryCard;
