import React, { useEffect, useMemo, useState } from 'react';
import EventBanner from '../components/EventBanner.jsx';
import PageLayout from '../components/PageLayout.jsx';
import Seo from '../components/Seo.jsx';
import StoryCard from '../components/StoryCard.jsx';
import { fetchNotes } from '../api.js';
import { LOGO_URL, SITE_NAME } from '../constants.js';
import { SITE_DESCRIPTION, buildHomeJsonLd, getBaseUrl } from '../seo.js';

const CLASS_SR_ONLY = 'sr-only';
const CLASS_STATUS = 'status-text';
const CLASS_ITEM = 'three-elements-chain-item';
const CLASS_ITEM_BIG = 'three-elements-chain-item three-elements-chain-big-card';
const CLASS_CHAIN = 'three-elements-chain';
const CLASS_CHAIN_CTN = 'three-elements-chain-ctn three-elements-chain-left';
const CLASS_DEFAULT_CTN = 'default-chain-ctn';
const CLASS_DEFAULT_INNER = 'default-chain-inner-ctn default-chain-3';
const SLOT_MAIN = 'main';
const SLOT_SIDE_TOP = 'sideTop';
const SLOT_SIDE_BOTTOM = 'sideBottom';
const ROW_SIZE = 3;
const TEXT_LOADING = 'Cargando notas...';
const TEXT_EMPTY = 'No hay notas publicadas.';
const TEXT_ERROR = 'No se pudieron cargar las notas';

const takeSlotNote = (notes, slot, usedIds) => {
  const assigned = notes.find((note) => note.homeSlot === slot && !usedIds.has(note.id));
  if (assigned) {
    usedIds.add(assigned.id);
    return assigned;
  }
  const fallback = notes.find((note) => !usedIds.has(note.id));
  if (!fallback) return null;
  usedIds.add(fallback.id);
  return fallback;
};

const buildHomeNotes = (notes) => {
  const usedIds = new Set();
  const mainNote = takeSlotNote(notes, SLOT_MAIN, usedIds);
  const sideTopNote = takeSlotNote(notes, SLOT_SIDE_TOP, usedIds);
  const sideBottomNote = takeSlotNote(notes, SLOT_SIDE_BOTTOM, usedIds);
  const topNotes = [mainNote, sideTopNote, sideBottomNote].filter(Boolean);
  const restNotes = notes.filter((note) => !usedIds.has(note.id));
  return { restNotes, topNotes };
};

const Home = () => {
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchNotes();
        setNotes(data);
      } catch (err) {
        console.log(err);
        setError(TEXT_ERROR);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const jsonLd = useMemo(() => buildHomeJsonLd(notes), [notes]);
  const homeUrl = `${getBaseUrl()}/`;

  const getSeo = () => (
    <Seo
      title={`${SITE_NAME} | Noticias`}
      description={SITE_DESCRIPTION}
      image={LOGO_URL}
      url={homeUrl}
      jsonLd={jsonLd}
      author={SITE_NAME}
    />
  );

  const getStatus = () => {
    if (loading) return <p className={CLASS_STATUS}>{TEXT_LOADING}</p>;
    if (error) return <p className={CLASS_STATUS}>{error}</p>;
    if (!notes.length) return <p className={CLASS_STATUS}>{TEXT_EMPTY}</p>;
    return null;
  };

  const { restNotes, topNotes } = buildHomeNotes(notes);

  const topItems = topNotes.map((note, index) => {
    const isBig = index === 0;
    const itemClass = isBig ? CLASS_ITEM_BIG : CLASS_ITEM;
    return (
      <div key={note.id} className={itemClass}>
        <StoryCard note={note} big={isBig} />
      </div>
    );
  });

  const restRows = [];
  for (let i = 0; i < restNotes.length; i += ROW_SIZE) {
    restRows.push(restNotes.slice(i, i + ROW_SIZE));
  }

  const restChains = restRows.map((row) => {
    const rowCards = row.map((note) => <StoryCard key={note.id} note={note} />);
    return (
      <div key={row[0].id} className={CLASS_DEFAULT_CTN}>
        <div className={CLASS_DEFAULT_INNER}>{rowCards}</div>
      </div>
    );
  });

  const getThreeChain = () => {
    if (!topItems.length) return null;
    return (
      <div className={CLASS_CHAIN}>
        <div className={CLASS_CHAIN_CTN}>{topItems}</div>
      </div>
    );
  };

  const getBody = () => {
    if (loading || error || !notes.length) {
      return (
        <>
          {getSeo()}
          <h1 className={CLASS_SR_ONLY}>{SITE_NAME}</h1>
          <EventBanner />
          {getStatus()}
        </>
      );
    }
    return (
      <>
        {getSeo()}
        <h1 className={CLASS_SR_ONLY}>{SITE_NAME}</h1>
        <EventBanner />
        {getThreeChain()}
        {restChains}
      </>
    );
  };

  return <PageLayout>{getBody()}</PageLayout>;
};

export default Home;
