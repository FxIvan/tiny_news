import React from 'react';
import { Link } from 'react-router-dom';
import { getNotePath } from '../constants.js';

const CLASS_CTN = 'story-card-ctn';
const CLASS_INFO = 'story-card-info';
const CLASS_HL = 'story-card-hl headline-link';
const CLASS_HL_BIG = 'story-card-hl story-card-hl-big headline-link';
const CLASS_HL_TEXT = 'story-card-hl-text';
const CLASS_DECK = 'story-card-deck';
const CLASS_DETAILS = 'story-card-details-ctn';
const CLASS_AUTHOR = 'story-card-author-ctn';
const CLASS_AUTHOR_NAME = 'story-card-author-name';
const CLASS_IMG_CTN = 'story-card-img-ctn';
const CLASS_IMG = 'global-image story-card-img';
const AUTHOR_PREFIX = 'Por ';

const StoryCard = ({ note, big = false }) => {
  const headlineClass = big ? CLASS_HL_BIG : CLASS_HL;
  const notePath = getNotePath(note?.slug);

  const getDeck = () => {
    const showDeck = note.showDeckOnHome == null ? big : Boolean(note.showDeckOnHome);
    if (!showDeck || !note.deck) return null;
    return <h3 className={CLASS_DECK}>{note.deck}</h3>;
  };

  const getInfo = () => (
    <div className={CLASS_INFO}>
      <h2 className={headlineClass}>
        <span className={CLASS_HL_TEXT}>{note.title}</span>
      </h2>
      {getDeck()}
      <div className={CLASS_DETAILS}>
        <p className={CLASS_AUTHOR}>
          {AUTHOR_PREFIX}
          <b className={CLASS_AUTHOR_NAME}>{note.author}</b>
        </p>
      </div>
    </div>
  );

  const getImage = () => {
    if (!note.imageUrl) return null;
    return (
      <div className={CLASS_IMG_CTN}>
        <img className={CLASS_IMG} src={note.imageUrl} alt={note.title} />
      </div>
    );
  };

  const getCard = () => {
    if (!note) return null;
    return (
      <Link to={notePath} className={CLASS_CTN}>
        {getInfo()}
        {getImage()}
      </Link>
    );
  };

  return getCard();
};

export default StoryCard;
