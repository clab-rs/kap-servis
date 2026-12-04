// Računanje termina — isti kod koriste i sajt i server.
import { SCHEDULE } from './config.js';

const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fmt = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export function slotTimes() {
  const out = [];
  for (let m = toMin(SCHEDULE.start); m + SCHEDULE.slotMinutes <= toMin(SCHEDULE.end); m += SCHEDULE.slotMinutes) out.push(fmt(m));
  return out;
}

export function localISO(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function nowMinutes(d = new Date()) {
  return d.getHours() * 60 + d.getMinutes();
}

export function isWorkingDay(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getMonth() !== m - 1) return false;
  const dow = date.getDay() === 0 ? 7 : date.getDay();
  return SCHEDULE.days.includes(dow) && !SCHEDULE.closed.includes(iso);
}

// Radni dani od danas do maxDaysAhead
export function bookableDays(now = new Date()) {
  const days = [];
  for (let i = 0; i <= SCHEDULE.maxDaysAhead; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const iso = localISO(d);
    if (isWorkingDay(iso)) days.push(iso);
  }
  return days;
}

// Da li je termin već prošao (za današnji dan)
export function isPast(iso, time, now = new Date()) {
  const today = localISO(now);
  if (iso < today) return true;
  return iso === today && toMin(time) <= nowMinutes(now);
}
