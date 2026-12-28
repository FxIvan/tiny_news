import React from 'react';

const CLASS_BAR = 'title-bar';
const CLASS_TEXT = 'title-bar-text';
const CLASS_SUBTITLE = 'title-bar-subtitle';

const TitleBar = ({ title, subtitle }) => {
  const getSubtitle = () => {
    if (!subtitle) return null;
    return <span className={CLASS_SUBTITLE}>{subtitle}</span>;
  };

  return (
    <div className={CLASS_BAR}>
      <h2 className={CLASS_TEXT}>
        {title}
        {getSubtitle()}
      </h2>
    </div>
  );
};

export default TitleBar;
