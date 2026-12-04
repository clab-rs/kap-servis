import { SERVICES, PLACES, BUSINESS, BANNERS, photo } from './config.js';
import { slotTimes, bookableDays, isPast } from './slots.js';
import { esc, prettyDate, dateParts, DAYS_SHORT, MONTHS, hoursText, endTime, tel, localPhone, ICON } from './common.js';

const $ = (s) => document.querySelector(s);
$('#bannerImg').src = photo(BANNERS.booking, 2000);
$('#hours').textContent = hoursText();

const state = { svc: null, date: null, time: null, taken: new Set() };
const TIMES = slotTimes();
const BOOKABLE = SERVICES.filter((s) => s.bookable);
// Dani koji imaju bar jedan budući termin
const DAYS = bookableDays().filter((d) => TIMES.some((t) => !isPast(d, t)));

$('#urgentNote').innerHTML = `<span><strong>Hitan kvar?</strong> Za curenje, poplavu ili zapušenje ne čekajte termin.</span>
  <a class="btn btn-call btn-sm" href="${tel(BUSINESS.phones[0])}">${ICON.phone} Pozovi ${esc(localPhone(BUSINESS.phones[0]))}</a>`;
$('#place').innerHTML = PLACES.map((p) => `<option>${esc(p)}</option>`).join('');

function unlock() {
  $('#step2').classList.toggle('locked', !state.svc);
  $('#step3').classList.toggle('locked', !(state.svc && state.date && state.time));
  renderSummary();
}
function next(sel) {
  const el = $(sel);
  if (el.getBoundingClientRect().top > innerHeight * 0.55) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 1. Usluga
function renderServices() {
  $('#svcOptions').innerHTML = BOOKABLE.map((s) => `
    <button type="button" class="opt ${state.svc === s.id ? 'on' : ''}" data-svc="${s.id}">
      <img src="${photo(s.img, 160)}" alt="" loading="lazy" />
      <span><strong>${esc(s.name)}</strong><small>${esc(s.short)}</small></span>
    </button>`).join('');
}
$('#svcOptions').addEventListener('click', (e) => {
  const b = e.target.closest('[data-svc]');
  if (!b) return;
  state.svc = b.dataset.svc;
  renderServices();
  unlock();
  next('#step2');
});

// 2. Dan i vreme
function renderDays() {
  $('#days').innerHTML = DAYS.map((d) => {
    const p = dateParts(d);
    return `<button type="button" class="day ${state.date === d ? 'on' : ''}" data-date="${d}" aria-label="${esc(prettyDate(d))}">
      <span class="dw">${DAYS_SHORT[p.dow]}</span><span class="dn">${p.d}</span><span class="dm">${MONTHS[p.m - 1]}</span></button>`;
  }).join('');
}
$('#days').addEventListener('click', (e) => {
  const b = e.target.closest('[data-date]');
  if (!b) return;
  state.date = b.dataset.date;
  state.time = null;
  renderDays();
  unlock();
  loadTimes();
});

function renderTimes() {
  if (!state.date) { $('#times').innerHTML = ''; return; }
  let free = 0;
  $('#times').innerHTML = TIMES.map((t) => {
    const off = state.taken.has(t) || isPast(state.date, t);
    if (!off) free++;
    return `<button type="button" class="time ${state.time === t ? 'on' : ''}" data-time="${t}" ${off ? 'disabled' : ''} aria-label="${t} do ${endTime(t)}${off ? ', zauzeto' : ''}">
      ${t}<small>${off ? 'zauzeto' : 'do ' + endTime(t)}</small></button>`;
  }).join('');
  $('#timesNote').textContent = free
    ? `${prettyDate(state.date)} · slobodno ${free} od ${TIMES.length} termina`
    : 'Za ovaj dan nema slobodnih termina — izaberite drugi dan ili nas pozovite.';
}
$('#times').addEventListener('click', (e) => {
  const b = e.target.closest('[data-time]');
  if (!b || b.disabled) return;
  state.time = b.dataset.time;
  renderTimes();
  unlock();
  next('#step3');
});

async function loadTimes() {
  if (!state.date) return renderTimes();
  $('#times').style.opacity = 0.5;
  try {
    const r = await fetch(`/api/slots?date=${state.date}`);
    const data = await r.json();
    state.taken = new Set(r.ok ? data.taken : []);
    if (state.time && state.taken.has(state.time)) state.time = null;
  } catch {
    $('#timesNote').textContent = 'Greška pri učitavanju termina. Osvežite stranicu.';
  }
  $('#times').style.opacity = 1;
  renderTimes();
  unlock();
}

// ---------- Rezime ----------
function setDD(id, val, empty = 'nije izabrano') {
  const el = $(id);
  el.textContent = val || empty;
  el.classList.toggle('empty', !val);
}
function renderSummary() {
  const s = SERVICES.find((x) => x.id === state.svc);
  setDD('#sSvc', s?.name);
  setDD('#sWhen', state.date && state.time && `${prettyDate(state.date)}, ${state.time}–${endTime(state.time)}`);
  const addr = $('#form').address.value.trim();
  setDD('#sAddr', addr && `${addr}, ${$('#place').value}`, 'nije uneto');
}
$('#form').address.addEventListener('input', renderSummary);
$('#place').addEventListener('change', renderSummary);

// ---------- 3. Slanje ----------
const form = $('#form');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = $('#formError');
  const f = form;
  const address = f.address.value.trim();
  const firstName = f.firstName.value.trim();
  const lastName = f.lastName.value.trim();
  const local = f.phone.value.replace(/\D/g, '').replace(/^(00)?381/, '').replace(/^0+/, '');

  if (address.length < 4) return (err.textContent = 'Unesite adresu (ulica i broj).');
  if (firstName.length < 2) return (err.textContent = 'Unesite ime.');
  if (lastName.length < 2) return (err.textContent = 'Unesite prezime.');
  if (!/^\d{8,10}$/.test(local)) return (err.textContent = 'Unesite ispravan broj posle +381 (npr. 64 123 4567).');
  if (!f.consent.checked) return (err.textContent = 'Potrebna je saglasnost za obradu podataka.');
  err.textContent = '';

  const btn = $('#submitBtn');
  btn.disabled = true;
  btn.textContent = 'Zakazujem…';
  try {
    const r = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service: state.svc, date: state.date, time: state.time,
        place: f.place.value, address, problem: f.problem.value,
        firstName, lastName, phone: '+381' + local, consent: true,
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      err.textContent = data.error || 'Došlo je do greške. Pokušajte ponovo.';
      if (r.status === 409) { state.time = null; loadTimes(); next('#step2'); }
      return;
    }
    const s = SERVICES.find((x) => x.id === state.svc);
    $('#successCard').innerHTML = `
      <p><strong>${esc(s.name)}</strong></p>
      <p><strong>${esc(prettyDate(state.date))}, ${state.time}–${endTime(state.time)}</strong></p>
      <p>${esc(address)}, ${esc(f.place.value)}</p>
      <p>${esc(firstName)} ${esc(lastName)} · +381${esc(local)}</p>
      <p class="muted" style="margin-top:10px">Promena ili otkazivanje: <a href="${tel(BUSINESS.phones[0])}">${esc(localPhone(BUSINESS.phones[0]))}</a></p>`;
    $('#bookingView').hidden = true;
    $('#successView').hidden = false;
    scrollTo({ top: 0 });
  } catch {
    err.textContent = 'Nema veze sa serverom. Pokušajte ponovo.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Zakaži termin';
  }
});

// Ugradni režim: dugme „Zatvori“ javlja widgetu na tuđem sajtu da zatvori prozor
$('#closeEmbed').addEventListener('click', () => parent.postMessage('codelab:close', '*'));

// ---------- Start (podrška za ?service=…) ----------
const q = new URLSearchParams(location.search);
if (BOOKABLE.some((s) => s.id === q.get('service'))) state.svc = q.get('service');
state.date = DAYS[0] || null;

renderServices();
renderDays();
unlock();
loadTimes();
setInterval(() => { if (!$('#bookingView').hidden) loadTimes(); }, 30000);
