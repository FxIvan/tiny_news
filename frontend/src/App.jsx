import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Masthead from './components/Masthead.jsx';
import { ROUTE_ADMIN, ROUTE_HOME, ROUTE_NOTE, SITE_NAME } from './constants.js';
import Admin from './pages/Admin.jsx';
import Article from './pages/Article.jsx';
import Home from './pages/Home.jsx';

const CLASS_APP = 'fusion-app';
const CLASS_TOP = 'top centered-top';
const CLASS_FOOTER = 'site-footer';
const CLASS_FOOTER_TEXT = 'site-footer-text';

const App = () => {
  const getFooter = () => (
    <footer className={CLASS_FOOTER}>
      <p className={CLASS_FOOTER_TEXT}>{SITE_NAME}</p>
    </footer>
  );

  return (
    <div className={CLASS_APP}>
      <div className={CLASS_TOP}>
        <Masthead />
      </div>
      <Routes>
        <Route path={ROUTE_HOME} element={<Home />} />
        <Route path={ROUTE_NOTE} element={<Article />} />
        <Route path={ROUTE_ADMIN} element={<Admin />} />
      </Routes>
      {getFooter()}
    </div>
  );
};

export default App;
