import React, { useEffect, useState } from 'react';
import EventBanner from '../components/EventBanner.jsx';
import PageLayout from '../components/PageLayout.jsx';
import StoryCard from '../components/StoryCard.jsx';
import { fetchNotes } from '../api.js';

const CLASS_STATUS = 'status-text';
const CLASS_ITEM = 'three-elements-chain-item';
const CLASS_ITEM_BIG = 'three-elements-chain-item three-elements-chain-big-card';
const CLASS_CHAIN = 'three-elements-chain';
const CLASS_CHAIN_CTN = 'three-elements-chain-ctn three-elements-chain-left';
const CLASS_DEFAULT_CTN = 'default-chain-ctn';
const CLASS_DEFAULT_INNER = 'default-chain-inner-ctn default-chain-3';
const TOP_COUNT = 3;
const ROW_SIZE = 3;
const TEXT_LOADING = 'Cargando notas...';
const TEXT_EMPTY = 'No hay notas publicadas.';
const TEXT_ERROR = 'No se pudieron cargar las notas';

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

  const getStatus = () => {
    if (loading) return <p className={CLASS_STATUS}>{TEXT_LOADING}</p>;
    if (error) return <p className={CLASS_STATUS}>{error}</p>;
    if (!notes.length) return <p className={CLASS_STATUS}>{TEXT_EMPTY}</p>;
    return null;
  };

  const topNotes = notes.slice(0, TOP_COUNT);
  const restNotes = notes.slice(TOP_COUNT);

  const topItems = topNotes.map((note, index) => {
    const isBig = index === 0;
    const itemClass = isBig ? CLASS_ITEM_BIG : CLASS_ITEM;
    return (
      <div key={note.id} className={itemClass}>
        <StoryCard note={note} showDeck={isBig} big={isBig} />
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
          <EventBanner />
          {getStatus()}
        </>
      );
    }
    return (
      <>
        <EventBanner />
        {getThreeChain()}
        {restChains}
      </>
    );
  };

  return <PageLayout>{getBody()}</PageLayout>;
};

export default Home;
