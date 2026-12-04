import express from 'express';
import nodemailer from 'nodemailer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { BUSINESS, SERVICES, PLACES } from './public/config.js';
import { slotTimes, bookableDays, isPast } from './public/slots.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
if (fs.existsSync(path.join(__dirname, '.env'))) process.loadEnvFile(path.join(__dirname, '.env'));

const PORT = Number(process.env.PORT) || 3003;
const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'appointments.json');

// ---------- Skladište ----------
let appointments = (() => {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { return []; }
})();
function save() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify(appointments, null, 2));
  fs.renameSync(DATA_FILE + '.tmp', DATA_FILE);
}

// ---------- Mejl ----------
const smtpReady = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;
const transporter = smtpReady
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 465,
      secure: (Number(process.env.SMTP_PORT) || 465) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const DAYS = ['nedelja', 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota'];
function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${DAYS[new Date(y, m - 1, d).getDay()]}, ${d}.${m}.${y}.`;
}
const endTime = (t) => { const [h, m] = t.split(':').map(Number); return `${String(h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };

async function notify(a) {
  const svc = SERVICES.find((s) => s.id === a.service);
  const subject = `Novi termin: ${prettyDate(a.date)} ${a.time} · ${svc.name} · ${a.place}`;
  const rows = [
    ['Klijent', `${a.firstName} ${a.lastName}`],
    ['Telefon', a.phone],
    ['Usluga', svc.name],
    ['Datum', prettyDate(a.date)],
    ['Vreme', `${a.time} – ${endTime(a.time)}`],
    ['Adresa', `${a.address}, ${a.place}`],
    ['Opis problema', a.problem || '—'],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px">
    <h2 style="margin:0 0 12px;color:#0b3a66">Novi zakazani termin — ${esc(BUSINESS.name)}</h2>
    <table style="border-collapse:collapse;width:100%">${rows
      .map(([k, v]) => `<tr><td style="padding:7px 10px;border:1px solid #ddd;background:#f2f6fa;font-weight:bold;white-space:nowrap">${esc(k)}</td><td style="padding:7px 10px;border:1px solid #ddd">${esc(v)}</td></tr>`)
      .join('')}</table>
    <p style="font-size:13px">Pozovi klijenta i potvrdi termin: <a href="tel:${esc(a.phone)}">${esc(a.phone)}</a></p></div>`;
  if (!transporter || !process.env.NOTIFY_EMAIL) {
    console.log('\n[MEJL NIJE PODEŠEN] Obaveštenje bi bilo poslato:\n' + subject + '\n' + text + '\n');
    return;
  }
  await transporter.sendMail({ from: `"${BUSINESS.name} zakazivanje" <${process.env.SMTP_USER}>`, to: process.env.NOTIFY_EMAIL, subject, text, html });
}

// ---------- Pomoćne ----------
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 5;
}
function requireAdmin(req, res, next) {
  const given = Buffer.from(String(req.get('x-admin-password') || '').trim());
  const real = Buffer.from(ADMIN_PASSWORD);
  if (!ADMIN_PASSWORD || given.length !== real.length || !crypto.timingSafeEqual(given, real)) {
    return res.status(401).json({ error: 'Pogrešna lozinka.' });
  }
  next();
}
const validDate = (iso) => bookableDays().includes(iso);

// ---------- API ----------
const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Zauzeti termini za dan (bez ličnih podataka)
app.get('/api/slots', (req, res) => {
  const date = String(req.query.date || '');
  if (!validDate(date)) return res.status(400).json({ error: 'Za ovaj dan nema termina.' });
  res.json({ taken: appointments.filter((a) => a.date === date).map((a) => a.time) });
});

app.post('/api/appointments', async (req, res) => {
  const b = req.body || {};
  const firstName = String(b.firstName || '').trim().slice(0, 50);
  const lastName = String(b.lastName || '').trim().slice(0, 50);
  const phone = String(b.phone || '').replace(/[\s/().-]/g, '').slice(0, 20);
  const address = String(b.address || '').trim().slice(0, 120);
  const problem = String(b.problem || '').trim().slice(0, 500);
  const svc = SERVICES.find((s) => s.id === b.service);

  if (!svc || !svc.bookable) return res.status(400).json({ error: 'Izaberite uslugu. Za hitne intervencije pozovite telefonom.' });
  if (!validDate(String(b.date))) return res.status(400).json({ error: 'Za izabrani dan nema termina.' });
  if (!slotTimes().includes(b.time) || isPast(b.date, b.time)) return res.status(400).json({ error: 'Izabrani termin nije dostupan.' });
  if (!PLACES.includes(b.place)) return res.status(400).json({ error: 'Izaberite mesto.' });
  if (address.length < 4) return res.status(400).json({ error: 'Unesite adresu (ulica i broj).' });
  if (firstName.length < 2) return res.status(400).json({ error: 'Unesite ime.' });
  if (lastName.length < 2) return res.status(400).json({ error: 'Unesite prezime.' });
  if (!/^\+381[1-9]\d{7,9}$/.test(phone)) return res.status(400).json({ error: 'Broj telefona mora počinjati sa +381 (npr. +381 64 123 4567).' });
  if (b.consent !== true) return res.status(400).json({ error: 'Potrebna je saglasnost za obradu podataka.' });
  if (rateLimited(req.ip)) return res.status(429).json({ error: 'Previše pokušaja. Pokušajte ponovo za par minuta.' });
  if (appointments.some((a) => a.date === b.date && a.time === b.time)) {
    return res.status(409).json({ error: 'Ovaj termin je upravo zauzet. Izaberite drugi.' });
  }

  const a = {
    id: crypto.randomUUID(),
    service: svc.id, date: b.date, time: b.time,
    place: b.place, address, problem,
    firstName, lastName, phone,
    status: 'novo',
    createdAt: new Date().toISOString(),
  };
  appointments.push(a);
  save();
  try { await notify(a); } catch (err) { console.error('Greška pri slanju mejla:', err.message); }
  res.status(201).json({ ok: true, id: a.id });
});

// ---------- Admin ----------
app.get('/api/admin/appointments', requireAdmin, (req, res) => {
  const { date } = req.query;
  res.json(
    appointments
      .filter((a) => !date || a.date === date)
      .sort((x, y) => x.date.localeCompare(y.date) || x.time.localeCompare(y.time))
  );
});

app.patch('/api/admin/appointments/:id', requireAdmin, (req, res) => {
  const a = appointments.find((x) => x.id === req.params.id);
  if (!a) return res.status(404).json({ error: 'Termin ne postoji.' });
  if (!['novo', 'potvrđeno', 'završeno'].includes(req.body?.status)) return res.status(400).json({ error: 'Neispravan status.' });
  a.status = req.body.status;
  save();
  res.json(a);
});

app.delete('/api/admin/appointments/:id', requireAdmin, (req, res) => {
  const before = appointments.length;
  appointments = appointments.filter((a) => a.id !== req.params.id);
  if (appointments.length === before) return res.status(404).json({ error: 'Termin ne postoji.' });
  save();
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`${BUSINESS.name} radi na http://localhost:${PORT}`);
  console.log(`Admin: http://localhost:${PORT}/admin.html`);
  if (!smtpReady) console.log('Upozorenje: SMTP nije podešen u .env — termini se samo ispisuju ovde u konzoli.');
  if (!ADMIN_PASSWORD) console.log('Upozorenje: ADMIN_PASSWORD nije podešen — admin stranica je zaključana.');
});
