import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageLayout from '../components/PageLayout.jsx';
import Seo from '../components/Seo.jsx';
import { fetchNote } from '../api.js';
import { LOGO_URL, ROUTE_HOME, SITE_NAME } from '../constants.js';
import { SITE_DESCRIPTION, buildArticleJsonLd, clipText, formatNoteDate, getBaseUrl, toAbsoluteUrl } from '../seo.js';

const CLASS_STATUS = 'status-text';
const CLASS_ARTICLE = 'article';
const CLASS_TITLE = 'article-title';
const CLASS_DECK = 'article-deck';
const CLASS_DATE = 'article-date';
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

  const jsonLd = useMemo(() => {
    if (!note) return null;
    return buildArticleJsonLd(note);
  }, [note]);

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

  const getDate = () => {
    const published = note.publishedAt || note.createdAt;
    const label = formatNoteDate(published);
    if (!label) return null;
    return (
      <time className={CLASS_DATE} dateTime={published}>
        {label}
      </time>
    );
  };

  const getSeo = () => {
    if (loading) return null;
    if (!note) {
      return (
        <Seo
          title={`${TEXT_NOT_FOUND} | ${SITE_NAME}`}
          description={SITE_DESCRIPTION}
          image={LOGO_URL}
          url={`${getBaseUrl()}/`}
          noindex
        />
      );
    }
    const description = clipText(note.deck || note.body || SITE_DESCRIPTION);
    return (
      <Seo
        title={`${note.title} | ${SITE_NAME}`}
        description={description}
        image={toAbsoluteUrl(note.imageUrl) || LOGO_URL}
        imageAlt={note.title}
        url={`${getBaseUrl()}/nota/${note.slug}`}
        type="article"
        author={note.author}
        section={note.section || 'noticias'}
        publishedAt={note.publishedAt || note.createdAt}
        modifiedAt={note.updatedAt || note.publishedAt || note.createdAt}
        jsonLd={jsonLd}
      />
    );
  };

  const getArticle = () => {
    if (loading) {
      return (
        <>
          {getSeo()}
          <p className={CLASS_STATUS}>{TEXT_LOADING}</p>
        </>
      );
    }
    if (error || !note) {
      const statusText = error || TEXT_NOT_FOUND;
      return (
        <>
          {getSeo()}
          <p className={CLASS_STATUS}>{statusText}</p>
        </>
      );
    }
    return (
      <article className={CLASS_ARTICLE}>
        {getSeo()}
        <h1 className={CLASS_TITLE}>{note.title}</h1>
        {getDeck()}
        <p className={CLASS_DATE}>
          {AUTHOR_PREFIX}
          {note.author}
        </p>
        {getDate()}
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
