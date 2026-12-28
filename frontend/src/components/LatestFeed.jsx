import React from 'react';
import { Link } from 'react-router-dom';

const LatestFeed = ({ notes = [] }) => {
  const items = notes.slice(0, 8).map((note) => (
    <li key={note.id} className="latest-feed-item">
      <Link to={`/nota/${note.slug}`} className="latest-feed-link">
        <span className="latest-feed-headline">{note.title}</span>
      </Link>
    </li>
  ));

  return (
    <aside className="latest-feed">
      <ul className="latest-feed-list">{items}</ul>
    </aside>
  );
};

export default LatestFeed;
