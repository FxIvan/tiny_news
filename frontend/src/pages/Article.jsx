import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchNote } from '../api.js';

const Article = () => {
  const { slug } = useParams();
  const [note, setNote] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchNote(slug);
        setNote(data);
      } catch (err) {
        console.log(err);
        setError('No se encontró la nota');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const paragraphs = String(note?.body || '')
    .split('\n')
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text) => (
      <p key={text} className="article-paragraph">
        {text}
      </p>
    ));

  const getArticle = () => {
    if (loading) return <p className="status-text">Cargando nota...</p>;
    if (error || !note) return <p className="status-text">{error || 'Nota no encontrada'}</p>;
    return (
      <article className="article">
        <h1 className="article-title">{note.title}</h1>
        {note.deck ? <p className="article-deck">{note.deck}</p> : null}
        <p className="story-card-date">
          Por {note.author}
        </p>
        {note.imageUrl ? (
          <img className="article-image" src={note.imageUrl} alt={note.title} />
        ) : null}
        <div className="article-body">{paragraphs}</div>
        <Link to="/" className="back-link">
          Volver a portada
        </Link>
      </article>
    );
  };

  return (
    <main className="new-centered-layout">
      <div className="new-centered-body">{getArticle()}</div>
    </main>
  );
};

export default Article;
