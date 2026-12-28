import React, { useEffect, useState } from 'react';
import StoryCard from '../components/StoryCard.jsx';
import { fetchNotes } from '../api.js';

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
        setError('No se pudieron cargar las notas');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getStatus = () => {
    if (loading) return <p className="status-text">Cargando notas...</p>;
    if (error) return <p className="status-text">{error}</p>;
    if (!notes.length) return <p className="status-text">No hay notas publicadas.</p>;
    return null;
  };

  const topNotes = notes.slice(0, 3);
  const restNotes = notes.slice(3);

  const topItems = topNotes.map((note, index) => (
    <div
      key={note.id}
      className={index === 0 ? 'three-elements-chain-item three-elements-chain-big-card' : 'three-elements-chain-item'}
    >
      <StoryCard note={note} showDeck={index === 0} big={index === 0} />
    </div>
  ));

  const restRows = [];
  for (let i = 0; i < restNotes.length; i += 3) {
    restRows.push(restNotes.slice(i, i + 3));
  }

  const restChains = restRows.map((row) => {
    const rowCards = row.map((note) => <StoryCard key={note.id} note={note} />);
    return (
      <div key={row[0].id} className="default-chain-ctn">
        <div className="default-chain-inner-ctn default-chain-3">{rowCards}</div>
      </div>
    );
  });

  const getThreeChain = () => {
    if (!topItems.length) return null;
    return (
      <div className="three-elements-chain">
        <div className="three-elements-chain-ctn three-elements-chain-left">{topItems}</div>
      </div>
    );
  };

  const getBody = () => {
    if (loading || error || !notes.length) return getStatus();
    return (
      <>
        {getThreeChain()}
        {restChains}
      </>
    );
  };

  return (
    <main className="new-centered-layout">
      <div className="new-centered-body">{getBody()}</div>
    </main>
  );
};

export default Home;
