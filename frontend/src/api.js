const parseJson = async (res) => {
  try {
    return await res.json();
  } catch (err) {
    console.log(err);
    return {};
  }
};

export const fetchNotes = async ({ section, admin, token } = {}) => {
  const params = new URLSearchParams();
  if (section) params.set('section', section);
  if (admin) params.set('admin', '1');
  const query = params.toString() ? `?${params.toString()}` : '';
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api/notes${query}`, { headers });
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || 'Error al cargar notas');
  }
  return data;
};

export const fetchNote = async (slug) => {
  const res = await fetch(`/api/notes/${slug}`);
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || 'Nota no encontrada');
  }
  return data;
};

export const saveNote = async ({ token, note, id }) => {
  const res = await fetch(id ? `/api/notes/${id}` : '/api/notes', {
    method: id ? 'PUT' : 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(note),
  });
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo guardar');
  }
  return data;
};

export const removeNote = async ({ token, id }) => {
  const res = await fetch(`/api/notes/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo borrar');
  }
  return data;
};
