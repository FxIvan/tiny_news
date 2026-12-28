import React, { useEffect, useState } from 'react';
import { fetchEvent } from '../api.js';

const CLASS_BANNER = 'event-banner';
const CLASS_TEXT = 'event-banner-text';
const MS_DAY = 86400000;
const TEXT_DAY = 'DIA';
const TEXT_DAYS = 'DIAS';
const TEXT_IN = 'EN';

const EMPTY_EVENT = {
  arrivedText: '',
  countdownText: '',
  eventDate: '',
};

const parseLocalDate = (value) => {
  const parts = String(value || '').split('-');
  if (parts.length !== 3) return null;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const getDayDiff = (eventDate) => {
  const target = parseLocalDate(eventDate);
  if (!target) return null;
  return Math.round((target.getTime() - startOfToday().getTime()) / MS_DAY);
};

const getCountdownLabel = (countdownText, days) => {
  const unit = days === 1 ? TEXT_DAY : TEXT_DAYS;
  const suffix = `${TEXT_IN} ${days} ${unit} !`;
  if (!countdownText) return suffix;
  return `${countdownText} ${suffix}`;
};

const EventBanner = () => {
  const [event, setEvent] = useState(EMPTY_EVENT);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchEvent();
        setEvent({ ...EMPTY_EVENT, ...data });
      } catch (err) {
        console.log(err);
      }
    };
    load();
  }, []);

  const getLabel = () => {
    const days = getDayDiff(event.eventDate);
    if (days === null || days < 0) return '';
    if (days === 0) return event.arrivedText;
    return getCountdownLabel(event.countdownText, days);
  };

  const getBanner = () => {
    const label = getLabel();
    if (!label) return null;
    return (
      <div className={CLASS_BANNER}>
        <p className={CLASS_TEXT}>{label}</p>
      </div>
    );
  };

  return getBanner();
};

export default EventBanner;
