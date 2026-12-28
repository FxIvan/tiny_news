import cors from 'cors';
import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  buildAdminSeo,
  buildArticleSeo,
  buildHomeSeo,
  buildNewsSitemap,
  buildNotFoundSeo,
  buildRobots,
  buildRss,
  buildSitemap,
  getBaseUrl,
  injectSeo,
} from './seo.js';
import {
  createNote,
  deleteNote,
  ensureSeed,
  getAds,
  getEvent,
  getNoteBySlug,
  getStoreMode,
  listNotes,
  saveAds,
  saveEvent,
  updateNote,
} from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'tinynews';
const FRONTEND_DIST = process.env.FRONTEND_DIST || path.join(__dirname, '../frontend/dist');

app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const requireAdmin = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (token !== ADMIN_TOKEN) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }
  next();
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, store: getStoreMode() });
});

app.get('/api/ads', async (_req, res) => {
  try {
    const ads = await getAds();
    res.json(ads);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'No se pudieron leer los avisos' });
  }
});

app.put('/api/ads', requireAdmin, async (req, res) => {
  try {
    const ads = await saveAds(req.body || {});
    res.json(ads);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'No se pudieron guardar los avisos' });
  }
});

app.get('/api/event', async (_req, res) => {
  try {
    const event = await getEvent();
    res.json(event);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'No se pudo leer el evento' });
  }
});

app.put('/api/event', requireAdmin, async (req, res) => {
  try {
    const event = await saveEvent(req.body || {});
    res.json(event);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'No se pudo guardar el evento' });
  }
});

app.get('/api/notes', async (req, res) => {
  try {
    const status = req.query.admin === '1' ? undefined : 'published';
    const section = req.query.section ? String(req.query.section) : undefined;
    if (req.query.admin === '1') {
      requireAdmin(req, res, async () => {
        const notes = await listNotes({ section });
        res.json(notes);
      });
      return;
    }
    const notes = await listNotes({ status, section });
    res.json(notes);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'No se pudieron leer las notas' });
  }
});

app.get('/api/notes/:slug', async (req, res) => {
  try {
    const note = await getNoteBySlug(req.params.slug);
    if (!note || note.status !== 'published') {
      res.status(404).json({ error: 'Nota no encontrada' });
      return;
    }
    res.json(note);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'No se pudo leer la nota' });
  }
});

app.post('/api/notes', requireAdmin, async (req, res) => {
  try {
    if (!String(req.body?.title || '').trim()) {
      res.status(400).json({ error: 'El título es obligatorio' });
      return;
    }
    const note = await createNote(req.body || {});
    res.status(201).json(note);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'No se pudo crear la nota' });
  }
});

app.put('/api/notes/:id', requireAdmin, async (req, res) => {
  try {
    const note = await updateNote(req.params.id, req.body || {});
    if (!note) {
      res.status(404).json({ error: 'Nota no encontrada' });
      return;
    }
    res.json(note);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'No se pudo actualizar la nota' });
  }
});

app.delete('/api/notes/:id', requireAdmin, async (req, res) => {
  try {
    const ok = await deleteNote(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Nota no encontrada' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'No se pudo borrar la nota' });
  }
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(buildRobots(getBaseUrl(req)));
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    const notes = await listNotes({ status: 'published' });
    res.type('application/xml').send(buildSitemap(getBaseUrl(req), notes));
  } catch (err) {
    console.log(err);
    res.status(500).send('No se pudo generar el sitemap');
  }
});

app.get('/news-sitemap.xml', async (req, res) => {
  try {
    const notes = await listNotes({ status: 'published' });
    res.type('application/xml').send(buildNewsSitemap(getBaseUrl(req), notes));
  } catch (err) {
    console.log(err);
    res.status(500).send('No se pudo generar el sitemap de noticias');
  }
});

app.get('/rss.xml', async (req, res) => {
  try {
    const notes = await listNotes({ status: 'published' });
    res.type('application/rss+xml').send(buildRss(getBaseUrl(req), notes));
  } catch (err) {
    console.log(err);
    res.status(500).send('No se pudo generar el RSS');
  }
});

app.use(express.static(FRONTEND_DIST, { index: false }));
app.get('*', async (req, res, next) => {
  if (req.path.startsWith('/api')) {
    next();
    return;
  }
  try {
    const html = await fs.readFile(path.join(FRONTEND_DIST, 'index.html'), 'utf8');
    const baseUrl = getBaseUrl(req);
    const noteMatch = req.path.match(/^\/nota\/([^/]+)\/?$/);
    if (req.path === '/admin' || req.path.startsWith('/admin/')) {
      res.type('html').send(injectSeo(html, buildAdminSeo(baseUrl)));
      return;
    }
    if (noteMatch) {
      const note = await getNoteBySlug(decodeURIComponent(noteMatch[1]));
      if (!note || note.status !== 'published') {
        res.status(404).type('html').send(injectSeo(html, buildNotFoundSeo(baseUrl)));
        return;
      }
      res.type('html').send(injectSeo(html, buildArticleSeo(baseUrl, note)));
      return;
    }
    const notes = await listNotes({ status: 'published' });
    res.type('html').send(injectSeo(html, buildHomeSeo(baseUrl, notes)));
  } catch (err) {
    console.log(err);
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'), (sendErr) => {
      if (sendErr) next();
    });
  }
});

const start = async () => {
  try {
    await ensureSeed();
  } catch (err) {
    console.log(err);
  }
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TINYNEWS API en puerto ${PORT} (${getStoreMode()})`);
  });
};

start();
