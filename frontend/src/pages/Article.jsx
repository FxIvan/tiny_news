import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageLayout from '../components/PageLayout.jsx';
import { fetchNote } from '../api.js';
import { ROUTE_HOME } from '../constants.js';

const CLASS_STATUS = 'status-text';
const CLASS_ARTICLE = 'article';
const CLASS_TITLE = 'article-title';
const CLASS_DECK = 'article-deck';
const CLASS_DATE = 'story-card-date';
const CLASS_IMAGE = 'article-image';
const CLASS_BODY = 'article-body';
const CLASS_PARAGRAPH = 'article-paragraph';
const CLASS_BACK = 'back-link';
const TEXT_LOADING = 'Cargando nota...';
const TEXT_NOT_FOUND = 'Nota no encontrada';
const TEXT_ERROR = 'No se encontró la nota';
const TEXT_BACK = 'Volver a portada';
const AUTHOR_PREFIX = 'Por ';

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
        setError(TEXT_ERROR);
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
      <p key={text} className={CLASS_PARAGRAPH}>
        {text}
      </p>
    ));

  const getDeck = () => {
    if (!note.deck) return null;
    return <p className={CLASS_DECK}>{note.deck}</p>;
  };

  const getImage = () => {
    if (!note.imageUrl) return null;
    return <img className={CLASS_IMAGE} src={note.imageUrl} alt={note.title} />;
  };

  const getArticle = () => {
    if (loading) return <p className={CLASS_STATUS}>{TEXT_LOADING}</p>;
    if (error || !note) {
      const statusText = error || TEXT_NOT_FOUND;
      return <p className={CLASS_STATUS}>{statusText}</p>;
    }
    return (
      <article className={CLASS_ARTICLE}>
        <h1 className={CLASS_TITLE}>{note.title}</h1>
        {getDeck()}
        <p className={CLASS_DATE}>
          {AUTHOR_PREFIX}
          {note.author}
        </p>
        {getImage()}
        <div className={CLASS_BODY}>{paragraphs}</div>
        <Link to={ROUTE_HOME} className={CLASS_BACK}>
          {TEXT_BACK}
        </Link>
      </article>
    );
  };

  return <PageLayout>{getArticle()}</PageLayout>;
};

export default Article;
