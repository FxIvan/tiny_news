import React, { useEffect, useState } from 'react';
import Seo from '../components/Seo.jsx';
import { fetchAds, fetchEvent, fetchNotes, removeNote, saveAds, saveEvent, saveNote } from '../api.js';
import { TOKEN_KEY } from '../constants.js';
import { SITE_DESCRIPTION, getBaseUrl } from '../seo.js';

const CLASS_LAYOUT = 'new-centered-layout';
const CLASS_BODY = 'new-centered-body';
const CLASS_LOGIN = 'admin-login';
const CLASS_FORM = 'admin-form';
const CLASS_LIST = 'admin-list';
const CLASS_ADMIN_LAYOUT = 'admin-layout';
const CLASS_FORM_HEAD = 'admin-form-head';
const CLASS_ITEM = 'admin-item';
const CLASS_ITEM_TITLE = 'admin-item-title';
const CLASS_ITEM_META = 'admin-item-meta';
const CLASS_ITEM_ACTIONS = 'admin-item-actions';
const CLASS_FORM_ACTIONS = 'admin-form-actions';
const CLASS_FIELD = 'field';
const CLASS_FIELD_CHECK = 'field field-check';
const CLASS_INPUT = 'input';
const CLASS_TEXTAREA = 'input textarea';
const CLASS_BTN = 'btn';
const CLASS_BTN_SECONDARY = 'btn btn-secondary';
const CLASS_BTN_DANGER = 'btn btn-danger';
const CLASS_ADS = 'admin-ads';
const CLASS_EVENT = 'admin-event';
const CLASS_PREVIEW = 'admin-preview';
const CLASS_PREVIEW_AD = 'admin-preview admin-preview-ad';
const CLASS_ITEMS = 'admin-items';
const CLASS_TITLE = 'article-title';
const CLASS_LIST_TITLE = 'title-bar-text';
const CLASS_STATUS = 'status-text';
const CLASS_STATUS_OK = 'status-ok';

const STATUS_PUBLISHED = 'published';
const STATUS_DRAFT = 'draft';
const SECTION_NEWS = 'noticias';
const DEFAULT_AUTHOR = 'Redacción Tiny';
const INPUT_PASSWORD = 'password';
const INPUT_BUTTON = 'button';
const INPUT_CHECKBOX = 'checkbox';
const INPUT_DATE = 'date';
const INPUT_SUBMIT = 'submit';
const BODY_ROWS = '8';

const TEXT_ADMIN_TITLE = 'Admin TINYNEWS';
const TEXT_TOKEN = 'Token';
const TEXT_ENTER = 'Entrar';
const TEXT_LOGOUT = 'Salir';
const TEXT_NEW_NOTE = 'Nueva nota';
const TEXT_EDIT_NOTE = 'Editar nota';
const TEXT_TITLE = 'Título';
const TEXT_DECK = 'Bajada';
const TEXT_IMAGE_URL = 'URL de foto';
const TEXT_BODY = 'Cuerpo';
const TEXT_AUTHOR = 'Autor';
const TEXT_STATUS = 'Estado';
const TEXT_PUBLISH = 'Publicar';
const TEXT_SAVE = 'Guardar cambios';
const TEXT_CANCEL = 'Cancelar';
const TEXT_EDIT = 'Editar';
const TEXT_DELETE = 'Borrar';
const TEXT_NOTES = 'Notas cargadas';
const TEXT_ADS = 'Megalaterales';
const TEXT_EVENT = 'Evento';
const TEXT_EVENT_DATE = 'Día del evento';
const TEXT_COUNTDOWN = 'Texto previo';
const TEXT_ARRIVED = 'Texto del día';
const TEXT_SAVE_EVENT = 'Guardar evento';
const TEXT_EVENT_SAVED = 'Evento guardado';
const TEXT_EVENT_ERROR = 'No se pudo guardar el evento';
const PLACEHOLDER_COUNTDOWN = 'MEDRANISMO AWARDS';
const PLACEHOLDER_ARRIVED = 'Llego el dia';
const FIELD_EVENT_DATE = 'eventDate';
const FIELD_COUNTDOWN = 'countdownText';
const FIELD_ARRIVED = 'arrivedText';
const TEXT_LEFT_IMAGE = 'Imagen izquierda';
const TEXT_RIGHT_IMAGE = 'Imagen derecha';
const TEXT_SAVE_ADS = 'Guardar megalaterales';
const TEXT_PREVIEW = 'Vista previa';
const TEXT_LEFT_PREVIEW = 'Megalateral izquierdo';
const TEXT_RIGHT_PREVIEW = 'Megalateral derecho';
const TEXT_UPDATED = 'Nota actualizada';
const TEXT_PUBLISHED = 'Nota publicada';
const TEXT_DELETED = 'Nota borrada';
const TEXT_ADS_SAVED = 'Megalaterales guardados';
const TEXT_AUTH_ERROR = 'Token inválido o API caída';
const TEXT_SAVE_ERROR = 'No se pudo guardar';
const TEXT_ADS_ERROR = 'No se pudieron guardar los avisos';
const TEXT_DELETE_ERROR = 'No se pudo borrar';
const PLACEHOLDER_IMAGE = 'https://storage.googleapis.com/tu-bucket/foto.jpg';
const PLACEHOLDER_AD_LEFT = 'https://storage.googleapis.com/tinynews/ad-left.png';
const PLACEHOLDER_AD_RIGHT = 'https://storage.googleapis.com/tinynews/ad-right.png';
const FIELD_LEFT_IMAGE = 'leftImageUrl';
const FIELD_RIGHT_IMAGE = 'rightImageUrl';
const FIELD_TITLE = 'title';
const FIELD_DECK = 'deck';
const FIELD_IMAGE = 'imageUrl';
const FIELD_BODY = 'body';
const FIELD_AUTHOR = 'author';
const FIELD_STATUS = 'status';
const FIELD_HOME_SLOT = 'homeSlot';
const FIELD_SHOW_DECK = 'showDeckOnHome';
const SLOT_AUTO = '';
const SLOT_MAIN = 'main';
const SLOT_SIDE_TOP = 'sideTop';
const SLOT_SIDE_BOTTOM = 'sideBottom';
const TEXT_HOME_SLOT = 'Posición en portada';
const TEXT_SHOW_DECK = 'Mostrar bajada en portada';
const TEXT_SLOT_AUTO = 'Automático';
const TEXT_SLOT_MAIN = 'Principal';
const TEXT_SLOT_SIDE_TOP = 'Costado superior';
const TEXT_SLOT_SIDE_BOTTOM = 'Costado inferior';

const EMPTY_FORM = {
  author: DEFAULT_AUTHOR,
  body: '',
  deck: '',
  imageUrl: '',
  homeSlot: SLOT_AUTO,
  section: SECTION_NEWS,
  showDeckOnHome: false,
  status: STATUS_PUBLISHED,
  title: '',
};

const EMPTY_ADS = {
  leftImageUrl: '',
  rightImageUrl: '',
};

const EMPTY_EVENT = {
  arrivedText: '',
  countdownText: '',
  eventDate: '',
};

const Admin = () => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [authInput, setAuthInput] = useState('');
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [ads, setAds] = useState(EMPTY_ADS);
  const [adsMessage, setAdsMessage] = useState('');
  const [event, setEvent] = useState(EMPTY_EVENT);
  const [eventMessage, setEventMessage] = useState('');

  const loadNotes = async (currentToken) => {
    try {
      const data = await fetchNotes({ admin: true, token: currentToken });
      setNotes(data);
    } catch (err) {
      console.log(err);
      setError(TEXT_AUTH_ERROR);
    }
  };

  const loadAds = async () => {
    try {
      const data = await fetchAds();
      setAds({ ...EMPTY_ADS, ...data });
    } catch (err) {
      console.log(err);
    }
  };

  const loadEvent = async () => {
    try {
      const data = await fetchEvent();
      setEvent({ ...EMPTY_EVENT, ...data });
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (!token) return;
    loadNotes(token);
    loadAds();
    loadEvent();
  }, [token]);

  const onChange = (event) => {
    const { checked, name, type, value } = event.target;
    const nextValue = type === INPUT_CHECKBOX ? checked : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
  };

  const onAdsChange = (changeEvent) => {
    const { name, value } = changeEvent.target;
    setAds((prev) => ({ ...prev, [name]: value }));
  };

  const onEventChange = (changeEvent) => {
    const { name, value } = changeEvent.target;
    setEvent((prev) => ({ ...prev, [name]: value }));
  };

  const onLogin = (event) => {
    event.preventDefault();
    localStorage.setItem(TOKEN_KEY, authInput);
    setToken(authInput);
    setAuthInput('');
    setError('');
  };

  const onLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setNotes([]);
  };

  const onEdit = (note) => {
    setEditingId(note.id);
    setForm({
      author: note.author || '',
      body: note.body || '',
      deck: note.deck || '',
      homeSlot: note.homeSlot || SLOT_AUTO,
      imageUrl: note.imageUrl || '',
      section: note.section || SECTION_NEWS,
      showDeckOnHome: Boolean(note.showDeckOnHome),
      status: note.status || STATUS_PUBLISHED,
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
      const successText = editingId ? TEXT_UPDATED : TEXT_PUBLISHED;
      setMessage(successText);
      onReset();
      await loadNotes(token);
    } catch (err) {
      console.log(err);
      setError(err.message || TEXT_SAVE_ERROR);
    }
  };

  const onSaveAds = async (event) => {
    event.preventDefault();
    setAdsMessage('');
    setError('');
    try {
      const data = await saveAds({ token, ads });
      setAds({ ...EMPTY_ADS, ...data });
      setAdsMessage(TEXT_ADS_SAVED);
    } catch (err) {
      console.log(err);
      setError(err.message || TEXT_ADS_ERROR);
    }
  };

  const onSaveEvent = async (submitEvent) => {
    submitEvent.preventDefault();
    setEventMessage('');
    setError('');
    try {
      const data = await saveEvent({ token, event });
      setEvent({ ...EMPTY_EVENT, ...data });
      setEventMessage(TEXT_EVENT_SAVED);
    } catch (err) {
      console.log(err);
      setError(err.message || TEXT_EVENT_ERROR);
    }
  };

  const onDelete = async (id) => {
    setMessage('');
    setError('');
    try {
      await removeNote({ token, id });
      if (editingId === id) onReset();
      await loadNotes(token);
      setMessage(TEXT_DELETED);
    } catch (err) {
      console.log(err);
      setError(TEXT_DELETE_ERROR);
    }
  };

  const getSlotLabel = (slot) => {
    if (slot === SLOT_MAIN) return TEXT_SLOT_MAIN;
    if (slot === SLOT_SIDE_TOP) return TEXT_SLOT_SIDE_TOP;
    if (slot === SLOT_SIDE_BOTTOM) return TEXT_SLOT_SIDE_BOTTOM;
    return TEXT_SLOT_AUTO;
  };

  const noteItems = notes.map((note) => {
    const slotLabel = getSlotLabel(note.homeSlot);
    return (
    <li key={note.id} className={CLASS_ITEM}>
      <div>
        <p className={CLASS_ITEM_TITLE}>{note.title}</p>
        <p className={CLASS_ITEM_META}>{note.status} · {slotLabel}</p>
      </div>
      <div className={CLASS_ITEM_ACTIONS}>
        <button type={INPUT_BUTTON} className={CLASS_BTN_SECONDARY} onClick={() => onEdit(note)}>
          {TEXT_EDIT}
        </button>
        <button type={INPUT_BUTTON} className={CLASS_BTN_DANGER} onClick={() => onDelete(note.id)}>
          {TEXT_DELETE}
        </button>
      </div>
    </li>
    );
  });

  const getLogin = () => (
    <form className={CLASS_LOGIN} onSubmit={onLogin}>
      <h1 className={CLASS_TITLE}>{TEXT_ADMIN_TITLE}</h1>
      <label className={CLASS_FIELD}>
        {TEXT_TOKEN}
        <input
          className={CLASS_INPUT}
          type={INPUT_PASSWORD}
          value={authInput}
          onChange={(event) => setAuthInput(event.target.value)}
        />
      </label>
      <button type={INPUT_SUBMIT} className={CLASS_BTN}>
        {TEXT_ENTER}
      </button>
    </form>
  );

  const getLeftAdPreview = () => {
    if (!ads.leftImageUrl) return null;
    return <img className={CLASS_PREVIEW_AD} src={ads.leftImageUrl} alt={TEXT_LEFT_PREVIEW} />;
  };

  const getRightAdPreview = () => {
    if (!ads.rightImageUrl) return null;
    return <img className={CLASS_PREVIEW_AD} src={ads.rightImageUrl} alt={TEXT_RIGHT_PREVIEW} />;
  };

  const getAdsMessage = () => {
    if (!adsMessage) return null;
    return <p className={CLASS_STATUS_OK}>{adsMessage}</p>;
  };

  const getEventMessage = () => {
    if (!eventMessage) return null;
    return <p className={CLASS_STATUS_OK}>{eventMessage}</p>;
  };

  const getEventForm = () => (
    <form className={CLASS_EVENT} onSubmit={onSaveEvent}>
      <h2 className={CLASS_TITLE}>{TEXT_EVENT}</h2>
      <label className={CLASS_FIELD}>
        {TEXT_COUNTDOWN}
        <input
          className={CLASS_INPUT}
          name={FIELD_COUNTDOWN}
          value={event.countdownText}
          onChange={onEventChange}
          placeholder={PLACEHOLDER_COUNTDOWN}
        />
      </label>
      <label className={CLASS_FIELD}>
        {TEXT_EVENT_DATE}
        <input
          className={CLASS_INPUT}
          type={INPUT_DATE}
          name={FIELD_EVENT_DATE}
          value={event.eventDate}
          onChange={onEventChange}
        />
      </label>
      <label className={CLASS_FIELD}>
        {TEXT_ARRIVED}
        <input
          className={CLASS_INPUT}
          name={FIELD_ARRIVED}
          value={event.arrivedText}
          onChange={onEventChange}
          placeholder={PLACEHOLDER_ARRIVED}
        />
      </label>
      <button type={INPUT_SUBMIT} className={CLASS_BTN}>
        {TEXT_SAVE_EVENT}
      </button>
      {getEventMessage()}
    </form>
  );

  const getAdsForm = () => (
    <form className={CLASS_ADS} onSubmit={onSaveAds}>
      <h2 className={CLASS_TITLE}>{TEXT_ADS}</h2>
      <label className={CLASS_FIELD}>
        {TEXT_LEFT_IMAGE}
        <input
          className={CLASS_INPUT}
          name={FIELD_LEFT_IMAGE}
          value={ads.leftImageUrl}
          onChange={onAdsChange}
          placeholder={PLACEHOLDER_AD_LEFT}
        />
      </label>
      {getLeftAdPreview()}
      <label className={CLASS_FIELD}>
        {TEXT_RIGHT_IMAGE}
        <input
          className={CLASS_INPUT}
          name={FIELD_RIGHT_IMAGE}
          value={ads.rightImageUrl}
          onChange={onAdsChange}
          placeholder={PLACEHOLDER_AD_RIGHT}
        />
      </label>
      {getRightAdPreview()}
      <button type={INPUT_SUBMIT} className={CLASS_BTN}>
        {TEXT_SAVE_ADS}
      </button>
      {getAdsMessage()}
    </form>
  );

  const getFormPreview = () => {
    if (!form.imageUrl) return null;
    return <img className={CLASS_PREVIEW} src={form.imageUrl} alt={TEXT_PREVIEW} />;
  };

  const getCancelButton = () => {
    if (!editingId) return null;
    return (
      <button type={INPUT_BUTTON} className={CLASS_BTN_SECONDARY} onClick={onReset}>
        {TEXT_CANCEL}
      </button>
    );
  };

  const getMessage = () => {
    if (!message) return null;
    return <p className={CLASS_STATUS_OK}>{message}</p>;
  };

  const getError = () => {
    if (!error) return null;
    return <p className={CLASS_STATUS}>{error}</p>;
  };

  const getEditor = () => {
    const formTitle = editingId ? TEXT_EDIT_NOTE : TEXT_NEW_NOTE;
    const submitLabel = editingId ? TEXT_SAVE : TEXT_PUBLISH;
    return (
      <div className={CLASS_ADMIN_LAYOUT}>
        <form className={CLASS_FORM} onSubmit={onSubmit}>
          <div className={CLASS_FORM_HEAD}>
            <h1 className={CLASS_TITLE}>{formTitle}</h1>
            <button type={INPUT_BUTTON} className={CLASS_BTN_SECONDARY} onClick={onLogout}>
              {TEXT_LOGOUT}
            </button>
          </div>
          <label className={CLASS_FIELD}>
            {TEXT_TITLE}
            <input className={CLASS_INPUT} name={FIELD_TITLE} value={form.title} onChange={onChange} required />
          </label>
          <label className={CLASS_FIELD}>
            {TEXT_DECK}
            <input className={CLASS_INPUT} name={FIELD_DECK} value={form.deck} onChange={onChange} />
          </label>
          <label className={CLASS_FIELD}>
            {TEXT_IMAGE_URL}
            <input
              className={CLASS_INPUT}
              name={FIELD_IMAGE}
              value={form.imageUrl}
              onChange={onChange}
              placeholder={PLACEHOLDER_IMAGE}
            />
          </label>
          {getFormPreview()}
          <label className={CLASS_FIELD}>
            {TEXT_BODY}
            <textarea
              className={CLASS_TEXTAREA}
              name={FIELD_BODY}
              value={form.body}
              onChange={onChange}
              rows={BODY_ROWS}
            />
          </label>
          <label className={CLASS_FIELD}>
            {TEXT_AUTHOR}
            <input className={CLASS_INPUT} name={FIELD_AUTHOR} value={form.author} onChange={onChange} />
          </label>
          <label className={CLASS_FIELD}>
            {TEXT_STATUS}
            <select className={CLASS_INPUT} name={FIELD_STATUS} value={form.status} onChange={onChange}>
              <option value={STATUS_PUBLISHED}>{STATUS_PUBLISHED}</option>
              <option value={STATUS_DRAFT}>{STATUS_DRAFT}</option>
            </select>
          </label>
          <label className={CLASS_FIELD}>
            {TEXT_HOME_SLOT}
            <select className={CLASS_INPUT} name={FIELD_HOME_SLOT} value={form.homeSlot} onChange={onChange}>
              <option value={SLOT_AUTO}>{TEXT_SLOT_AUTO}</option>
              <option value={SLOT_MAIN}>{TEXT_SLOT_MAIN}</option>
              <option value={SLOT_SIDE_TOP}>{TEXT_SLOT_SIDE_TOP}</option>
              <option value={SLOT_SIDE_BOTTOM}>{TEXT_SLOT_SIDE_BOTTOM}</option>
            </select>
          </label>
          <label className={CLASS_FIELD_CHECK}>
            <input
              type={INPUT_CHECKBOX}
              name={FIELD_SHOW_DECK}
              checked={form.showDeckOnHome}
              onChange={onChange}
            />
            {TEXT_SHOW_DECK}
          </label>
          <div className={CLASS_FORM_ACTIONS}>
            <button type={INPUT_SUBMIT} className={CLASS_BTN}>
              {submitLabel}
            </button>
            {getCancelButton()}
          </div>
          {getMessage()}
          {getError()}
        </form>
        <aside className={CLASS_LIST}>
          <h2 className={CLASS_LIST_TITLE}>{TEXT_NOTES}</h2>
          <ul className={CLASS_ITEMS}>{noteItems}</ul>
          {getEventForm()}
          {getAdsForm()}
        </aside>
      </div>
    );
  };

  const getView = () => {
    if (token) return getEditor();
    return getLogin();
  };

  return (
    <main className={CLASS_LAYOUT}>
      <Seo
        title="Admin TINYNEWS"
        description={SITE_DESCRIPTION}
        url={`${getBaseUrl()}/admin`}
        noindex
      />
      <div className={CLASS_BODY}>{getView()}</div>
    </main>
  );
};

export default Admin;
