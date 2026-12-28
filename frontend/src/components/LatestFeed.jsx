import React from 'react';
import { Link } from 'react-router-dom';
import { getNotePath } from '../constants.js';

const CLASS_FEED = 'latest-feed';
const CLASS_LIST = 'latest-feed-list';
const CLASS_ITEM = 'latest-feed-item';
const CLASS_LINK = 'latest-feed-link';
const CLASS_HEADLINE = 'latest-feed-headline';
const FEED_LIMIT = 8;

const LatestFeed = ({ notes = [] }) => {
  const items = notes.slice(0, FEED_LIMIT).map((note) => {
    const notePath = getNotePath(note.slug);
    return (
      <li key={note.id} className={CLASS_ITEM}>
        <Link to={notePath} className={CLASS_LINK}>
          <span className={CLASS_HEADLINE}>{note.title}</span>
        </Link>
      </li>
    );
  });

  return (
    <aside className={CLASS_FEED}>
      <ul className={CLASS_LIST}>{items}</ul>
    </aside>
  );
};

export default LatestFeed;
