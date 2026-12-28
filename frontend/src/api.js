import { API_ADS, API_EVENT, API_NOTES } from './constants.js';

const HEADER_AUTH = 'Authorization';
const HEADER_JSON = 'Content-Type';
const TYPE_JSON = 'application/json';
const TOKEN_PREFIX = 'Bearer ';
const QUERY_ADMIN = 'admin';
const QUERY_SECTION = 'section';
const ADMIN_FLAG = '1';
const METHOD_PUT = 'PUT';
const METHOD_POST = 'POST';
const METHOD_DELETE = 'DELETE';
const TEXT_NOTES_ERROR = 'Error al cargar notas';
const TEXT_NOTE_ERROR = 'Nota no encontrada';
const TEXT_SAVE_ERROR = 'No se pudo guardar';
const TEXT_ADS_ERROR = 'Error al cargar avisos';
const TEXT_ADS_SAVE_ERROR = 'No se pudieron guardar los avisos';
const TEXT_EVENT_ERROR = 'Error al cargar el evento';
const TEXT_EVENT_SAVE_ERROR = 'No se pudo guardar el evento';
const TEXT_DELETE_ERROR = 'No se pudo borrar';

const parseJson = async (res) => {
  try {
    return await res.json();
  } catch (err) {
    console.log(err);
    return {};
  }
};

const getAuthHeaders = (token) => {
  const headers = {};
  if (token) headers[HEADER_AUTH] = `${TOKEN_PREFIX}${token}`;
  return headers;
};

export const fetchNotes = async ({ section, admin, token } = {}) => {
  const params = new URLSearchParams();
  if (section) params.set(QUERY_SECTION, section);
  if (admin) params.set(QUERY_ADMIN, ADMIN_FLAG);
  const query = params.toString() ? `?${params.toString()}` : '';
  const headers = getAuthHeaders(token);
  const res = await fetch(`${API_NOTES}${query}`, { headers });
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || TEXT_NOTES_ERROR);
  }
  return data;
};

export const fetchNote = async (slug) => {
  const res = await fetch(`${API_NOTES}/${slug}`);
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || TEXT_NOTE_ERROR);
  }
  return data;
};

export const saveNote = async ({ token, note, id }) => {
  const url = id ? `${API_NOTES}/${id}` : API_NOTES;
  const method = id ? METHOD_PUT : METHOD_POST;
  const res = await fetch(url, {
    method,
    headers: {
      ...getAuthHeaders(token),
      [HEADER_JSON]: TYPE_JSON,
    },
    body: JSON.stringify(note),
  });
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || TEXT_SAVE_ERROR);
  }
  return data;
};

export const fetchAds = async () => {
  const res = await fetch(API_ADS);
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || TEXT_ADS_ERROR);
  }
  return data;
};

export const saveAds = async ({ token, ads }) => {
  const res = await fetch(API_ADS, {
    method: METHOD_PUT,
    headers: {
      ...getAuthHeaders(token),
      [HEADER_JSON]: TYPE_JSON,
    },
    body: JSON.stringify(ads),
  });
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || TEXT_ADS_SAVE_ERROR);
  }
  return data;
};

export const fetchEvent = async () => {
  const res = await fetch(API_EVENT);
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || TEXT_EVENT_ERROR);
  }
  return data;
};

export const saveEvent = async ({ token, event }) => {
  const res = await fetch(API_EVENT, {
    method: METHOD_PUT,
    headers: {
      ...getAuthHeaders(token),
      [HEADER_JSON]: TYPE_JSON,
    },
    body: JSON.stringify(event),
  });
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || TEXT_EVENT_SAVE_ERROR);
  }
  return data;
};

export const removeNote = async ({ token, id }) => {
  const res = await fetch(`${API_NOTES}/${id}`, {
    method: METHOD_DELETE,
    headers: getAuthHeaders(token),
  });
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || TEXT_DELETE_ERROR);
  }
  return data;
};
