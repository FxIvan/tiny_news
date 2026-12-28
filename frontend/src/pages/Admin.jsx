import React, { useEffect, useState } from 'react';
import { fetchNotes, removeNote, saveNote } from '../api.js';

const EMPTY_FORM = {
  author: 'Redacción Tiny',
  body: '',
  deck: '',
  imageUrl: '',
  section: 'noticias',
  status: 'published',
  title: '',
};

const Admin = () => {
  const [token, setToken] = useState(() => localStorage.getItem('tinynews_token') || '');
  const [authInput, setAuthInput] = useState('');
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadNotes = async (currentToken) => {
    try {
      const data = await fetchNotes({ admin: true, token: currentToken });
      setNotes(data);
    } catch (err) {
      console.log(err);
      setError('Token inválido o API caída');
    }
  };

  useEffect(() => {
    if (!token) return;
    loadNotes(token);
  }, [token]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onLogin = (event) => {
    event.preventDefault();
    localStorage.setItem('tinynews_token', authInput);
    setToken(authInput);
    setAuthInput('');
    setError('');
  };

  const onLogout = () => {
    localStorage.removeItem('tinynews_token');
    setToken('');
    setNotes([]);
  };

  const onEdit = (note) => {
    setEditingId(note.id);
    setForm({
      author: note.author || '',
      body: note.body || '',
      deck: note.deck || '',
      imageUrl: note.imageUrl || '',
      section: note.section || 'noticias',
      status: note.status || 'published',
      title: note.title || '',
    });
    setMessage('');
    setError('');
  };

  const onReset = () => {
    setEditingId('');
    setForm(EMPTY_FORM);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      await saveNote({ token, note: form, id: editingId || undefined });
      setMessage(editingId ? 'Nota actualizada' : 'Nota publicada');
      onReset();
      await loadNotes(token);
    } catch (err) {
      console.log(err);
      setError(err.message || 'No se pudo guardar');
    }
  };

  const onDelete = async (id) => {
    setMessage('');
    setError('');
    try {
      await removeNote({ token, id });
      if (editingId === id) onReset();
      await loadNotes(token);
      setMessage('Nota borrada');
    } catch (err) {
      console.log(err);
      setError('No se pudo borrar');
    }
  };

  const noteItems = notes.map((note) => (
    <li key={note.id} className="admin-item">
      <div>
        <p className="admin-item-title">{note.title}</p>
        <p className="admin-item-meta">{note.status}</p>
      </div>
      <div className="admin-item-actions">
        <button type="button" className="btn btn-secondary" onClick={() => onEdit(note)}>
          Editar
        </button>
        <button type="button" className="btn btn-danger" onClick={() => onDelete(note.id)}>
          Borrar
        </button>
      </div>
    </li>
  ));

  const getLogin = () => (
    <form className="admin-login" onSubmit={onLogin}>
      <h1 className="article-title">Admin TINYNEWS</h1>
      <label className="field">
        Token
        <input
          className="input"
          type="password"
          value={authInput}
          onChange={(event) => setAuthInput(event.target.value)}
        />
      </label>
      <button type="submit" className="btn">
        Entrar
      </button>
    </form>
  );

  const getEditor = () => (
    <div className="admin-layout">
      <form className="admin-form" onSubmit={onSubmit}>
        <div className="admin-form-head">
          <h1 className="article-title">{editingId ? 'Editar nota' : 'Nueva nota'}</h1>
          <button type="button" className="btn btn-secondary" onClick={onLogout}>
            Salir
          </button>
        </div>
        <label className="field">
          Título
          <input className="input" name="title" value={form.title} onChange={onChange} required />
        </label>
        <label className="field">
          Bajada
          <input className="input" name="deck" value={form.deck} onChange={onChange} />
        </label>
        <label className="field">
          URL de foto
          <input
            className="input"
            name="imageUrl"
            value={form.imageUrl}
            onChange={onChange}
            placeholder="https://storage.googleapis.com/tu-bucket/foto.jpg"
          />
        </label>
        {form.imageUrl ? <img className="admin-preview" src={form.imageUrl} alt="Vista previa" /> : null}
        <label className="field">
          Cuerpo
          <textarea className="input textarea" name="body" value={form.body} onChange={onChange} rows="8" />
        </label>
        <label className="field">
          Autor
          <input className="input" name="author" value={form.author} onChange={onChange} />
        </label>
        <label className="field">
          Estado
          <select className="input" name="status" value={form.status} onChange={onChange}>
            <option value="published">published</option>
            <option value="draft">draft</option>
          </select>
        </label>
        <div className="admin-form-actions">
          <button type="submit" className="btn">
            {editingId ? 'Guardar cambios' : 'Publicar'}
          </button>
          {editingId ? (
            <button type="button" className="btn btn-secondary" onClick={onReset}>
              Cancelar
            </button>
          ) : null}
        </div>
        {message ? <p className="status-ok">{message}</p> : null}
        {error ? <p className="status-text">{error}</p> : null}
      </form>
      <aside className="admin-list">
        <h2 className="title-bar-text">Notas cargadas</h2>
        <ul className="admin-items">{noteItems}</ul>
      </aside>
    </div>
  );

  return (
    <main className="new-centered-layout">
      <div className="new-centered-body">{token ? getEditor() : getLogin()}</div>
    </main>
  );
};

export default Admin;
