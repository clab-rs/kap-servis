// Sva podešavanja sajta na jednom mestu — koristi ih i sajt i server.

export const BUSINESS = {
  name: 'KAP servis',
  city: 'Kikinda',
  tagline: 'Vodoinstalaterske usluge i mašinski iskopi — Kikinda i okolina',
  phones: ['+381 64 659 6927', '+381 64 262 8681'],
  email: 'kapservis1@gmail.com',
  address: 'Stevana Sinđelića 20, Kikinda',
  emergency: 'Hitne intervencije 00–24h',
};

// Zakazivanje: radni dani (1 = ponedeljak … 6 = subota), od–do, trajanje termina
export const SCHEDULE = {
  days: [1, 2, 3, 4, 5, 6],
  start: '08:00',
  end: '16:00', // poslednji termin počinje u 15:00
  slotMinutes: 60,
  maxDaysAhead: 30,
  closed: ['2026-12-25', '2027-01-01', '2027-01-02', '2027-01-07'],
};

// Mesta na koja izlazimo (Kikinda i okolina)
export const PLACES = [
  'Kikinda', 'Bašaid', 'Banatska Topola', 'Banatsko Veliko Selo', 'Iđoš', 'Mokrin',
  'Nakovo', 'Novi Kozarci', 'Rusko Selo', 'Sajan', 'Drugo (upisati u napomenu)',
];

// Fotografije (Unsplash — besplatne, dozvoljena komercijalna upotreba).
// Kad klijent pošalje svoje slike radova, stavi ih u public/img/ i upiši npr. 'img/bager.jpg'.
export const photo = (id, w = 1200) =>
  id.startsWith('photo-') ? `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop` : id;

export const SLIDES = [
  { img: 'photo-1749532125405-70950966b0e5', tag: 'Hitne intervencije 00–24h',
    title: 'Curi, zapušeno, puklo? Dolazimo odmah.', text: 'Brz izlazak na teren u Kikindi i okolini — danju i noću, vikendom i praznikom.' },
  { img: 'photo-1612437469214-88669ab1b3b2', tag: 'Odgušenje kanalizacije',
    title: 'Mašinsko odgušenje visokim pritiskom', text: 'WOMA sistem čisti cevi bez razbijanja i prljavštine.' },
  { img: 'photo-1787840997351-c9b7f407566d', tag: 'Mašinski iskopi',
    title: 'Dva mini bagera za svaki prolaz', text: 'Bager od 1 t za uske prolaze i rad u objektu, 1,8 t za dublje iskope i drenaže.' },
  { img: 'photo-1584622650111-993a426fbf0a', tag: 'Adaptacija kupatila',
    title: 'Novo kupatilo bez muke', text: 'Sanitarije, bojleri i kompletna instalacija — čisto, pedantno i sa tačnom cenom unapred.' },
];

export const BANNERS = {
  booking: 'photo-1676210133055-eab6ef033ce3',
  services: 'photo-1607472586893-edb57bdc0e39',
};

// Usluge. bookable: true → može da se zakaže termin; false → samo poziv (hitno)
export const SERVICES = [
  { id: 'hitno', name: 'Hitna intervencija', short: 'Pucanje cevi, poplava, zapušenje — 00–24h',
    desc: 'Za hitne kvarove ne zakazujte termin — pozovite nas odmah, izlazimo na teren u najkraćem roku.',
    img: 'photo-1676210134188-4c05dd172f89', bookable: false },
  { id: 'odgusenje', name: 'Odgušenje kanalizacije', short: 'WOMA mašina, visoki pritisak',
    desc: 'Mašinsko odgušenje kanalizacije i odvoda visokim pritiskom — bez razbijanja, čisto i trajno.',
    img: 'photo-1654440122140-f1fc995ddb34', bookable: true },
  { id: 'sanitarije', name: 'Sanitarije i bojleri', short: 'Zamena i ugradnja svih uređaja',
    desc: 'Ugradnja i zamena WC šolja, lavaboa, kada, tuš kabina, slavina i bojlera svih vrsta.',
    img: 'photo-1629079447777-1e605162dc8d', bookable: true },
  { id: 'kupatilo', name: 'Adaptacija kupatila', short: 'Kompletna instalacija i sanitarije',
    desc: 'Kompletna adaptacija kupatila — od razvoda vode i kanalizacije do montaže sanitarija.',
    img: 'photo-1763485956310-55f3c0e822d5', bookable: true },
  { id: 'curenje', name: 'Detekcija curenja vode', short: 'Pronalazimo kvar bez rušenja',
    desc: 'Lociramo mesto curenja u zidu ili podu i popravljamo uz što manje razbijanja.',
    img: 'photo-1676210133055-eab6ef033ce3', bookable: true },
  { id: 'mreza', name: 'Vodovodna i kanalizaciona mreža', short: 'Kompletna ugradnja',
    desc: 'Izrada kompletne vodovodne i kanalizacione mreže za kuće, stanove i poslovne prostore.',
    img: 'photo-1607472586893-edb57bdc0e39', bookable: true },
  { id: 'iskop', name: 'Mašinski iskopi', short: 'Mini bageri 1 t i 1,8 t',
    desc: 'Iskopi za temelje, drenaže i cevi. Mali bager prolazi kroz uske prolaze i radi u objektu.',
    img: 'photo-1759950345011-ee5a96640e00', bookable: true },
  { id: 'busenje', name: 'Horizontalno bušenje', short: 'Instalacije bez raskopavanja',
    desc: 'Provlačenje vodovodnih i drugih instalacija ispod staza i puteva bez raskopavanja.',
    img: 'photo-1759950344779-86b5aeb1349e', bookable: true },
  { id: 'hidranti', name: 'Hidrantska mreža', short: 'Projektovanje i izrada',
    desc: 'Unutrašnja i spoljna hidrantska mreža po važećim standardima — iskop, cevi i montaža.',
    img: 'photo-1763901258483-9638de8b8b00', bookable: true },
  { id: 'procena', name: 'Procena / izlazak na teren', short: 'Dolazimo, pogledamo i kažemo tačnu cenu',
    desc: 'Niste sigurni šta vam treba? Dolazimo, procenimo posao i saopštimo cenu pre početka rada.',
    img: 'photo-1558618666-fcd25c85cd64', bookable: true },
];

export const WHY = [
  { title: 'Bez skrivenih troškova', text: 'Pre početka rada procenimo posao i kažemo tačnu cenu. Nema iznenađenja na kraju.' },
  { title: 'Čist i pedantan rad', text: 'Posle intervencije prostor ostavljamo čistim. Bez nepotrebnog rušenja.' },
  { title: 'Brz dolazak', text: 'Kvarovi ne čekaju — tim je uvek spreman da izađe na teren u najkraćem roku.' },
];
