const SITE_NAME = 'TINYNEWS';
const SITE_DESCRIPTION = 'TINYNEWS: portal de noticias. Últimas notas, coberturas y actualidad.';
const LOGO_URL = 'https://storage.googleapis.com/tinynews/tiny_news_logo.png';
const FAVICON_URL = 'https://storage.googleapis.com/tinynews/tiny_news_solo_cara.png';
const DEFAULT_AUTHOR = 'Redacción Tiny';
const LOCALE = 'es_AR';
const LANGUAGE = 'es';

export const escapeHtml = (value) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const escapeXml = (value) => escapeHtml(value).replace(/'/g, '&apos;');

const stripText = (value) => String(value || '').replace(/\s+/g, ' ').trim();

export const getBaseUrl = (req) => {
  if (process.env.SITE_URL) return String(process.env.SITE_URL).replace(/\/$/, '');
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost').split(',')[0].trim();
  return `${proto}://${host}`;
};

export const toAbsoluteUrl = (baseUrl, value) => {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('/')) return `${baseUrl}${raw}`;
  return `${baseUrl}/${raw}`;
};

const clip = (value, max = 160) => {
  const text = stripText(value);
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trim()}…`;
};

const getNoteDescription = (note) => clip(note.deck || note.body || SITE_DESCRIPTION);

const getWordCount = (note) =>
  stripText(note.body)
    .split(' ')
    .filter(Boolean).length;

const NEWS_SITEMAP_MAX_AGE_MS = 2 * 24 * 60 * 60 * 1000;

const isRecentNews = (note) => {
  const published = Date.parse(note.publishedAt || note.createdAt || '');
  if (!published) return false;
  return Date.now() - published <= NEWS_SITEMAP_MAX_AGE_MS;
};

const toRfc822 = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toUTCString();
};

const jsonLdScript = (data) =>
  `<script type="application/ld+json" id="seo-jsonld">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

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

export const buildHomeJsonLd = (baseUrl, notes = []) => {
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
        inLanguage: LANGUAGE,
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

export const buildArticleJsonLd = (baseUrl, note) => {
  const url = `${baseUrl}/nota/${note.slug}`;
  const image = toAbsoluteUrl(baseUrl, note.imageUrl) || LOGO_URL;
  const published = note.publishedAt || note.createdAt;
  const modified = note.updatedAt || published;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      publisherLd(baseUrl),
      {
        '@type': 'NewsArticle',
        '@id': `${url}#article`,
        headline: clip(note.title, 110),
        description: getNoteDescription(note),
        image: [
          {
            '@type': 'ImageObject',
            url: image,
          },
        ],
        datePublished: published,
        dateModified: modified,
        inLanguage: LANGUAGE,
        wordCount: getWordCount(note),
        isAccessibleForFree: true,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': url,
        },
        author: {
          '@type': 'Person',
          name: note.author || DEFAULT_AUTHOR,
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

export const buildHeadTags = (seo) => {
  const robots = seo.noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large';
  const image = seo.image || LOGO_URL;
  const tags = [
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<meta name="author" content="${escapeHtml(seo.author || SITE_NAME)}" />`,
    `<link rel="canonical" href="${escapeHtml(seo.url)}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="${LOCALE}" />`,
    `<meta property="og:type" content="${escapeHtml(seo.type || 'website')}" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.url)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(seo.imageAlt || seo.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
  ];
  if (seo.type === 'article') {
    if (seo.publishedAt) {
      tags.push(`<meta property="article:published_time" content="${escapeHtml(seo.publishedAt)}" />`);
    }
    if (seo.modifiedAt) {
      tags.push(`<meta property="article:modified_time" content="${escapeHtml(seo.modifiedAt)}" />`);
    }
    if (seo.author) {
      tags.push(`<meta property="article:author" content="${escapeHtml(seo.author)}" />`);
    }
    if (seo.section) {
      tags.push(`<meta property="article:section" content="${escapeHtml(seo.section)}" />`);
    }
  }
  if (seo.jsonLd) tags.push(jsonLdScript(seo.jsonLd));
  return tags.join('\n    ');
};

export const injectSeo = (html, seo) => {
  const withTitle = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`);
  const block = `<!--seo-start-->\n    ${buildHeadTags(seo)}\n    <!--seo-end-->`;
  if (withTitle.includes('<!--seo-start-->')) {
    return withTitle.replace(/<!--seo-start-->[\s\S]*?<!--seo-end-->/, block);
  }
  return withTitle.replace('</head>', `    ${block}\n  </head>`);
};

export const buildHomeSeo = (baseUrl, notes) => ({
  title: `${SITE_NAME} | Noticias`,
  description: SITE_DESCRIPTION,
  url: `${baseUrl}/`,
  image: LOGO_URL,
  type: 'website',
  author: SITE_NAME,
  jsonLd: buildHomeJsonLd(baseUrl, notes),
});

export const buildArticleSeo = (baseUrl, note) => ({
  title: `${note.title} | ${SITE_NAME}`,
  description: getNoteDescription(note),
  url: `${baseUrl}/nota/${note.slug}`,
  image: toAbsoluteUrl(baseUrl, note.imageUrl) || LOGO_URL,
  imageAlt: note.title,
  type: 'article',
  author: note.author || DEFAULT_AUTHOR,
  section: note.section || 'noticias',
  publishedAt: note.publishedAt || note.createdAt,
  modifiedAt: note.updatedAt || note.publishedAt || note.createdAt,
  jsonLd: buildArticleJsonLd(baseUrl, note),
});

export const buildAdminSeo = (baseUrl) => ({
  title: `Admin ${SITE_NAME}`,
  description: SITE_DESCRIPTION,
  url: `${baseUrl}/admin`,
  image: FAVICON_URL,
  type: 'website',
  noindex: true,
});

export const buildNotFoundSeo = (baseUrl) => ({
  title: `Nota no encontrada | ${SITE_NAME}`,
  description: SITE_DESCRIPTION,
  url: `${baseUrl}/`,
  image: LOGO_URL,
  type: 'website',
  noindex: true,
});

export const buildRobots = (baseUrl) =>
  `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\nSitemap: ${baseUrl}/news-sitemap.xml\n`;

export const buildSitemap = (baseUrl, notes) => {
  const urls = [
    `  <url>\n    <loc>${escapeXml(`${baseUrl}/`)}</loc>\n    <changefreq>hourly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    ...notes.map((note) => {
      const lastmod = escapeXml(note.updatedAt || note.publishedAt || note.createdAt || '');
      return `  <url>\n    <loc>${escapeXml(`${baseUrl}/nota/${note.slug}`)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>`;
    }),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
};

export const buildRss = (baseUrl, notes) => {
  const items = notes.slice(0, 30).map((note) => {
    const url = `${baseUrl}/nota/${note.slug}`;
    const published = toRfc822(note.publishedAt || note.createdAt);
    return `    <item>\n      <title>${escapeXml(note.title)}</title>\n      <link>${escapeXml(url)}</link>\n      <guid>${escapeXml(url)}</guid>\n      <pubDate>${escapeXml(published)}</pubDate>\n      <description>${escapeXml(getNoteDescription(note))}</description>\n      <author>${escapeXml(note.author || DEFAULT_AUTHOR)}</author>\n    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>${SITE_NAME}</title>\n    <link>${escapeXml(`${baseUrl}/`)}</link>\n    <description>${escapeXml(SITE_DESCRIPTION)}</description>\n    <language>${LANGUAGE}</language>\n${items.join('\n')}\n  </channel>\n</rss>\n`;
};

export const buildNewsSitemap = (baseUrl, notes) => {
  const urls = notes.filter(isRecentNews).map((note) => {
    const published = escapeXml(note.publishedAt || note.createdAt || '');
    return `  <url>\n    <loc>${escapeXml(`${baseUrl}/nota/${note.slug}`)}</loc>\n    <news:news>\n      <news:publication>\n        <news:name>${SITE_NAME}</news:name>\n        <news:language>${LANGUAGE}</news:language>\n      </news:publication>\n      <news:publication_date>${published}</news:publication_date>\n      <news:title>${escapeXml(note.title)}</news:title>\n    </news:news>\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${urls.join('\n')}\n</urlset>\n`;
};
