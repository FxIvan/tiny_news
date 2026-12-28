import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Masthead from './components/Masthead.jsx';
import Admin from './pages/Admin.jsx';
import Article from './pages/Article.jsx';
import Home from './pages/Home.jsx';

const App = () => {
  const getFooter = () => (
    <footer className="site-footer">
      <p className="site-footer-text">TINYNEWS</p>
    </footer>
  );

  return (
    <div className="fusion-app">
      <div className="top centered-top">
        <Masthead />
      </div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/nota/:slug" element={<Article />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
      {getFooter()}
    </div>
  );
};

export default App;
