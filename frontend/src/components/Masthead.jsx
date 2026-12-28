import React from 'react';
import { Link } from 'react-router-dom';

const Masthead = () => {
  const getLogo = () => (
    <Link to="/" className="site-logo visible" aria-label="TINYNEWS">
      <span className="logo-text">TINYNEWS</span>
    </Link>
  );

  return (
    <header className="masthead-navbar">
      <div className="site-header">
        <div className="sectionnav-container">
          {getLogo()}
          <Link to="/admin" className="admin-link">
            Admin
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Masthead;
