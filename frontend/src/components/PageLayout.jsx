import React, { useEffect, useState } from 'react';
import { fetchAds } from '../api.js';
import { SIDE_LEFT, SIDE_RIGHT } from '../constants.js';
import Megalateral from './Megalateral.jsx';

const CLASS_LAYOUT = 'new-centered-layout';
const CLASS_BODY = 'new-centered-body';

const EMPTY_ADS = {
  leftImageUrl: '',
  rightImageUrl: '',
};

const PageLayout = ({ children }) => {
  const [ads, setAds] = useState(EMPTY_ADS);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchAds();
        setAds({ ...EMPTY_ADS, ...data });
      } catch (err) {
        console.log(err);
      }
    };
    load();
  }, []);

  return (
    <main className={CLASS_LAYOUT}>
      <Megalateral side={SIDE_LEFT} imageUrl={ads.leftImageUrl} />
      <div className={CLASS_BODY}>{children}</div>
      <Megalateral side={SIDE_RIGHT} imageUrl={ads.rightImageUrl} />
    </main>
  );
};

export default PageLayout;
