import { useEffect } from 'react';

const upsertMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertLink = (rel, href) => {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

const upsertJsonLd = (data) => {
  let el = document.getElementById('seo-jsonld');
  if (!data) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'seo-jsonld';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
};

const Seo = ({
  author,
  description,
  image,
  imageAlt,
  jsonLd,
  modifiedAt,
  noindex = false,
  publishedAt,
  section,
  title,
  type = 'website',
  url,
}) => {
  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large');
    upsertMeta('name', 'author', author);
    upsertLink('canonical', url);
    upsertMeta('property', 'og:site_name', 'TINYNEWS');
    upsertMeta('property', 'og:locale', 'es_AR');
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', image);
    upsertMeta('property', 'og:image:alt', imageAlt || title);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', image);
    upsertMeta('property', 'article:published_time', publishedAt);
    upsertMeta('property', 'article:modified_time', modifiedAt);
    upsertMeta('property', 'article:author', type === 'article' ? author : '');
    upsertMeta('property', 'article:section', type === 'article' ? section : '');
    upsertJsonLd(jsonLd);
  }, [author, description, image, imageAlt, jsonLd, modifiedAt, noindex, publishedAt, section, title, type, url]);

  return null;
};

export default Seo;
