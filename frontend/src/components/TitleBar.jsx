import React from 'react';

const TitleBar = ({ title, subtitle }) => (
  <div className="title-bar">
    <h2 className="title-bar-text">
      {title}
      {subtitle ? <span className="title-bar-subtitle">{subtitle}</span> : null}
    </h2>
  </div>
);

export default TitleBar;
