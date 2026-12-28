import React from 'react';
import { Link } from 'react-router-dom';
import { LOGO_URL, ROUTE_ADMIN, ROUTE_HOME, SITE_NAME } from '../constants.js';

const CLASS_HEADER = 'masthead-navbar';
const CLASS_SITE_HEADER = 'site-header';
const CLASS_NAV = 'sectionnav-container';
const CLASS_LOGO = 'site-logo visible';
const CLASS_LOGO_IMG = 'logo-img';
const CLASS_ADMIN_LINK = 'admin-link';
const TEXT_ADMIN = 'Admin';

const Masthead = () => {
  const getLogo = () => (
    <Link to={ROUTE_HOME} className={CLASS_LOGO} aria-label={SITE_NAME}>
      <img className={CLASS_LOGO_IMG} src={LOGO_URL} alt={SITE_NAME} />
    </Link>
  );

  return (
    <header className={CLASS_HEADER}>
      <div className={CLASS_SITE_HEADER}>
        <div className={CLASS_NAV}>
          {getLogo()}
          {/* <Link to={ROUTE_ADMIN} className={CLASS_ADMIN_LINK}>
            {TEXT_ADMIN}
          </Link> */}
        </div>
      </div>
    </header>
  );
};

export default Masthead;
