import { LOGO_URL, SITE_NAME } from './constants.js';

export const SITE_DESCRIPTION = 'TINYNEWS: portal de noticias. Últimas notas, coberturas y actualidad.';

export const getBaseUrl = () => window.location.origin;

export const toAbsoluteUrl = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('/')) return `${getBaseUrl()}${raw}`;
  return `${getBaseUrl()}/${raw}`;
};

export const clipText = (value, max = 160) => {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trim()}…`;
};

const publisherLd = (baseUrl) => ({
  '@type': 'NewsMediaOrganization',
  '@id': `${baseUrl}/#organization`,
  name: SITE_NAME,
  url: `${baseUrl}/`,
  logo: {
    '@type': 'ImageObject',
    url: LOGO_URL,
  },
});

export const buildHomeJsonLd = (notes = []) => {
  const baseUrl = getBaseUrl();
  const items = notes.slice(0, 20).map((note, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: `${baseUrl}/nota/${note.slug}`,
    name: note.title,
  }));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      publisherLd(baseUrl),
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        name: SITE_NAME,
        url: `${baseUrl}/`,
        description: SITE_DESCRIPTION,
        inLanguage: 'es',
        publisher: { '@id': `${baseUrl}/#organization` },
      },
      {
        '@type': 'CollectionPage',
        '@id': `${baseUrl}/#home`,
        name: `${SITE_NAME} | Noticias`,
        url: `${baseUrl}/`,
        isPartOf: { '@id': `${baseUrl}/#website` },
        about: { '@id': `${baseUrl}/#organization` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: items,
        },
      },
    ],
  };
};

export const buildArticleJsonLd = (note) => {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}/nota/${note.slug}`;
  const image = toAbsoluteUrl(note.imageUrl) || LOGO_URL;
  const published = note.publishedAt || note.createdAt;
  const modified = note.updatedAt || published;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      publisherLd(baseUrl),
      {
        '@type': 'NewsArticle',
        '@id': `${url}#article`,
        headline: clipText(note.title, 110),
        description: clipText(note.deck || note.body || SITE_DESCRIPTION),
        image: [
          {
            '@type': 'ImageObject',
            url: image,
          },
        ],
        datePublished: published,
        dateModified: modified,
        inLanguage: 'es',
        wordCount: String(note.body || '')
          .replace(/\s+/g, ' ')
          .trim()
          .split(' ')
          .filter(Boolean).length,
        isAccessibleForFree: true,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': url,
        },
        author: {
          '@type': 'Person',
          name: note.author || 'Redacción Tiny',
        },
        publisher: { '@id': `${baseUrl}/#organization` },
        articleSection: note.section || 'noticias',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: note.title, item: url },
        ],
      },
    ],
  };
};

export const formatNoteDate = (value) => {
  if (!value) return '';
  try {
    return new Date(value).toLocaleString('es-AR', {
      dateStyle: 'long',
      timeStyle: 'short',
    });
  } catch (err) {
    console.log(err);
    return '';
  }
};
