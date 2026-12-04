import { BUSINESS, SCHEDULE } from './config.js';

export const DAYS = ['nedelja', 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota'];
export const DAYS_SHORT = ['ned', 'pon', 'uto', 'sre', 'čet', 'pet', 'sub'];
export const MONTHS = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec'];

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const tel = (p) => 'tel:' + p.replace(/\s/g, '');
export const localPhone = (p) => p.replace('+381 ', '0');

export function dateParts(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d, dow: new Date(y, m - 1, d).getDay() };
}
export function prettyDate(iso) {
  const { y, m, d, dow } = dateParts(iso);
  return `${DAYS[dow]}, ${d}.${m}.${y}.`;
}
export const endTime = (t) => {
  const [h, m] = t.split(':').map(Number);
  const e = h * 60 + m + SCHEDULE.slotMinutes;
  return `${String(Math.floor(e / 60)).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}`;
};
export const hoursText = () => {
  const n = ['', 'pon', 'uto', 'sre', 'čet', 'pet', 'sub', 'ned'];
  const d = SCHEDULE.days;
  return `${n[d[0]]} – ${n[d.at(-1)]} · ${SCHEDULE.start} – ${SCHEDULE.end}`;
};

export const ICON = {
  phone: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  cal: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  drop: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2.5c-.4 0-.7.2-.9.5C9 6.3 5.5 11 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 11 15 6.3 12.9 3c-.2-.3-.5-.5-.9-.5z"/></svg>',
};

// ---------- Meni ----------
const page = location.pathname.split('/').pop() || 'index.html';
const header = document.querySelector('#nav');
if (header) {
  const links = [['index.html', 'Početna'], ['usluge.html', 'Usluge'], ['zakazivanje.html', 'Zakazivanje']];
  header.className = 'nav' + (header.dataset.over ? ' over' : '');
  header.innerHTML = `<div class="wrap">
    <a class="brand" href="index.html" aria-label="${esc(BUSINESS.name)} — početna">
      <span class="brand-mark"><img src="img/brand/mark.png" alt="" width="34" height="34" /></span>
      <span><span class="brand-name">KAP <b>servis</b></span><span class="brand-sub">${esc(BUSINESS.city)} · 00–24h</span></span>
    </a>
    <nav>
      ${links.map(([h, t]) => `<a class="link ${page === h ? 'active' : ''}" href="${h}">${t}</a>`).join('')}
      <a class="btn btn-call btn-sm" href="${tel(BUSINESS.phones[0])}">${ICON.phone}<span>${localPhone(BUSINESS.phones[0])}</span></a>
    </nav></div>`;
}

// ---------- Donja traka na telefonu ----------
if (page !== 'index.html' && page !== 'admin.html') {
  const bar = document.createElement('div');
  bar.className = 'mobile-bar' + (page === 'zakazivanje.html' ? ' single' : '');
  bar.innerHTML = `<a class="btn btn-call" href="${tel(BUSINESS.phones[0])}">${ICON.phone} Pozovi odmah</a>` +
    (page === 'zakazivanje.html' ? '' : `<a class="btn btn-primary" href="zakazivanje.html">${ICON.cal} Zakaži termin</a>`);
  document.body.appendChild(bar);
}

// ---------- Footer ----------
const foot = document.querySelector('#footer');
if (foot) {
  foot.className = 'footer';
  foot.innerHTML = `<div class="wrap">
    <div><strong>${esc(BUSINESS.name)} ${esc(BUSINESS.city)}</strong>${esc(BUSINESS.tagline)}<br>${esc(BUSINESS.address)}</div>
    <div><strong>Telefon (00–24h)</strong>${BUSINESS.phones.map((p) => `<a href="${tel(p)}">${esc(localPhone(p))}</a>`).join(' · ')}<br><a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a></div>
    <div><strong>Zakazivanje termina</strong>${hoursText()}<br>Termin traje 1 sat</div>
  </div>`;
}
