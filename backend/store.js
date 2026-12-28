import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { Firestore } from '@google-cloud/firestore';
import { seedNotes } from './seed.js';
import { nowIso, slugify } from './utils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'notes.json');
const ADS_FILE = path.join(DATA_DIR, 'ads.json');
const EVENT_FILE = path.join(DATA_DIR, 'event.json');

const useFirestore = String(process.env.USE_FIRESTORE || 'false') === 'true';
const COLLECTION = 'notes';
const ADS_DOC = 'megalaterals';
const EVENT_DOC = 'event';

const EMPTY_ADS = {
  leftImageUrl: '',
  rightImageUrl: '',
};

const EMPTY_EVENT = {
  arrivedText: '',
  countdownText: '',
  eventDate: '',
};

let firestoreDb = null;

const getDb = () => {
  if (!firestoreDb) {
    firestoreDb = new Firestore({
      databaseId: process.env.FIRESTORE_DATABASE || 'tinynews',
      projectId: process.env.FIRESTORE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT,
    });
  }
  return firestoreDb;
};

const ensureLocalFile = async () => {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch (err) {
    console.log(err);
    await fs.writeFile(DATA_FILE, JSON.stringify(seedNotes, null, 2), 'utf8');
  }
};

const readLocal = async () => {
  await ensureLocalFile();
  const raw = await fs.readFile(DATA_FILE, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.log(err);
    return [];
  }
};

const writeLocal = async (notes) => {
  await ensureLocalFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(notes, null, 2), 'utf8');
};

const readFirestore = async () => {
  const snap = await getDb().collection(COLLECTION).get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

const writeFirestoreNote = async (note) => {
  const { id, ...data } = note;
  await getDb().collection(COLLECTION).doc(id).set(data);
};

const readAll = async () => (useFirestore ? readFirestore() : readLocal());

const sortNotes = (notes) =>
  [...notes].sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));

export const getStoreMode = () => (useFirestore ? 'firestore' : 'local');

export const ensureSeed = async () => {
  if (!useFirestore) {
    await ensureLocalFile();
    return;
  }
  const notes = await readFirestore();
  if (notes.length) return;
  await Promise.all(seedNotes.map((note) => writeFirestoreNote(note)));
};

export const listNotes = async ({ status, section } = {}) => {
  const notes = await readAll();
  const filtered = notes.filter((note) => {
    const statusOk = status ? note.status === status : true;
    const sectionOk = section ? note.section === section : true;
    return statusOk && sectionOk;
  });
  return sortNotes(filtered);
};

export const getNoteBySlug = async (slug) => {
  const notes = await readAll();
  return notes.find((note) => note.slug === slug) || null;
};

export const getNoteById = async (id) => {
  const notes = await readAll();
  return notes.find((note) => note.id === id) || null;
};

const uniqueSlug = (notes, base, ignoreId) => {
  let slug = base || `nota-${Date.now()}`;
  let i = 2;
  while (notes.some((note) => note.slug === slug && note.id !== ignoreId)) {
    slug = `${base}-${i}`;
    i += 1;
  }
  return slug;
};

const HOME_SLOTS = ['main', 'sideTop', 'sideBottom'];

const normalizeHomeSlot = (value) => {
  const slot = String(value || '').trim();
  if (HOME_SLOTS.includes(slot)) return slot;
  return '';
};

const clearHomeSlot = async (notes, slot, keepId) => {
  if (!HOME_SLOTS.includes(slot)) return notes;
  const nextNotes = [];
  for (const note of notes) {
    if (note.id !== keepId && note.homeSlot === slot) {
      const cleared = { ...note, homeSlot: '' };
      if (useFirestore) await writeFirestoreNote(cleared);
      nextNotes.push(cleared);
    } else {
      nextNotes.push(note);
    }
  }
  return nextNotes;
};

export const createNote = async (payload) => {
  const notes = await readAll();
  const title = String(payload.title || '').trim();
  const baseSlug = slugify(payload.slug || title);
  const homeSlot = normalizeHomeSlot(payload.homeSlot);
  const note = {
    id: `n${Date.now()}`,
    title,
    deck: String(payload.deck || '').trim(),
    body: String(payload.body || '').trim(),
    imageUrl: String(payload.imageUrl || '').trim(),
    slug: uniqueSlug(notes, baseSlug),
    section: String(payload.section || 'noticias').trim().toLowerCase(),
    author: String(payload.author || 'Redacción Tiny').trim(),
    status: payload.status === 'draft' ? 'draft' : 'published',
    showDeckOnHome: Boolean(payload.showDeckOnHome),
    homeSlot,
    publishedAt: payload.publishedAt || nowIso(),
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const nextNotes = await clearHomeSlot(notes, homeSlot, note.id);
  if (useFirestore) {
    await writeFirestoreNote(note);
  } else {
    nextNotes.push(note);
    await writeLocal(nextNotes);
  }
  return note;
};

export const updateNote = async (id, payload) => {
  const notes = await readAll();
  const index = notes.findIndex((note) => note.id === id);
  if (index < 0) return null;
  const current = notes[index];
  const title = payload.title != null ? String(payload.title).trim() : current.title;
  const nextSlug = payload.slug || payload.title ? slugify(payload.slug || title) : current.slug;
  const homeSlot = payload.homeSlot != null ? normalizeHomeSlot(payload.homeSlot) : normalizeHomeSlot(current.homeSlot);
  const updated = {
    ...current,
    title,
    deck: payload.deck != null ? String(payload.deck).trim() : current.deck,
    body: payload.body != null ? String(payload.body).trim() : current.body,
    imageUrl: payload.imageUrl != null ? String(payload.imageUrl).trim() : current.imageUrl,
    slug: uniqueSlug(notes, nextSlug, id),
    section: payload.section != null ? String(payload.section).trim().toLowerCase() : current.section || 'noticias',
    author: payload.author != null ? String(payload.author).trim() : current.author,
    status: payload.status === 'draft' || payload.status === 'published' ? payload.status : current.status,
    showDeckOnHome: payload.showDeckOnHome != null ? Boolean(payload.showDeckOnHome) : Boolean(current.showDeckOnHome),
    homeSlot,
    publishedAt: payload.publishedAt || current.publishedAt,
    updatedAt: nowIso(),
  };
  const nextNotes = await clearHomeSlot(notes, homeSlot, id);
  if (useFirestore) {
    await writeFirestoreNote(updated);
  } else {
    nextNotes[index] = updated;
    await writeLocal(nextNotes);
  }
  return updated;
};

export const deleteNote = async (id) => {
  if (useFirestore) {
    const ref = getDb().collection(COLLECTION).doc(id);
    const snap = await ref.get();
    if (!snap.exists) return false;
    await ref.delete();
    return true;
  }
  const notes = await readLocal();
  const next = notes.filter((note) => note.id !== id);
  if (next.length === notes.length) return false;
  await writeLocal(next);
  return true;
};

const normalizeAds = (payload = {}) => ({
  leftImageUrl: String(payload.leftImageUrl || '').trim(),
  rightImageUrl: String(payload.rightImageUrl || '').trim(),
});

const readLocalAds = async () => {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(ADS_FILE, 'utf8');
    try {
      return normalizeAds(JSON.parse(raw));
    } catch (err) {
      console.log(err);
      return { ...EMPTY_ADS };
    }
  } catch (err) {
    console.log(err);
    return { ...EMPTY_ADS };
  }
};

export const getAds = async () => {
  if (!useFirestore) return readLocalAds();
  const snap = await getDb().collection('config').doc(ADS_DOC).get();
  if (!snap.exists) return { ...EMPTY_ADS };
  return normalizeAds(snap.data());
};

export const saveAds = async (payload) => {
  const ads = normalizeAds(payload);
  if (useFirestore) {
    await getDb().collection('config').doc(ADS_DOC).set(ads);
    return ads;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(ADS_FILE, JSON.stringify(ads, null, 2), 'utf8');
  return ads;
};

const normalizeEvent = (payload = {}) => ({
  arrivedText: String(payload.arrivedText || '').trim(),
  countdownText: String(payload.countdownText || '').trim(),
  eventDate: String(payload.eventDate || '').trim(),
});

const readLocalEvent = async () => {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(EVENT_FILE, 'utf8');
    try {
      return normalizeEvent(JSON.parse(raw));
    } catch (err) {
      console.log(err);
      return { ...EMPTY_EVENT };
    }
  } catch (err) {
    console.log(err);
    return { ...EMPTY_EVENT };
  }
};

export const getEvent = async () => {
  if (!useFirestore) return readLocalEvent();
  const snap = await getDb().collection('config').doc(EVENT_DOC).get();
  if (!snap.exists) return { ...EMPTY_EVENT };
  return normalizeEvent(snap.data());
};

export const saveEvent = async (payload) => {
  const event = normalizeEvent(payload);
  if (useFirestore) {
    await getDb().collection('config').doc(EVENT_DOC).set(event);
    return event;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(EVENT_FILE, JSON.stringify(event, null, 2), 'utf8');
  return event;
};
