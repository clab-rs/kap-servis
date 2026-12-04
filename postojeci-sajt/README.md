# KAP servis Kikinda — POSTOJEĆI SAJT + online zakazivanje (widget)

Verzija za klijenta koji **zadržava svoj sadašnji sajt** (kapserviskikinda.com, Wix), a mi mu dodajemo samo zakazivanje.
Druga verzija (ceo novi sajt) je u folderu [`../novi-sajt`](../novi-sajt).

## Šta ovde ima
- `public/widget.js`: plutajuće dugme **„Zakažite termin“** koje se ugrađuje na njihov sajt. Klik otvara formu u prozoru (na telefonu odozdo preko celog ekrana).
- `public/zakazivanje.html`: forma (usluga → dan i vreme, termin **1 sat** → adresa, opis problema, ime, prezime, telefon +381),
  uvek **u stilu njihovog sajta**: plava #0021D0, pozadina #F9FBFA, naslovi Nobile, tekst Helvetica, dugmad zaobljena 30 px.
- `public/admin.html`: termini, statusi *novo → potvrđeno → završeno*, otkazivanje.
- `public/index.html`: **demo za klijenta**, prikazuje njihov pravi, živi sajt sa našim dugmetom preko njega (ništa nije kopirano).
- `server.js`: termini, mejl obaveštenja, admin (isto kao kod novog sajta).

## Ugradnja na njihov sajt
Na njihov sajt (Wix → Settings → Custom Code → Body end) dodaje se samo:
```html
<script src="https://NAS-DOMEN/widget.js" defer
        data-color="#0021D0" data-bg="#F9FBFA"
        data-font="Nobile" data-ui-font="Helvetica Neue, Helvetica, Arial, sans-serif"
        data-radius="30" data-position="left"
        data-label="Zakažite termin" data-title="Zakažite dolazak majstora"></script>
```
`data-position="left"` stoji zato što njihov sajt već ima okruglo dugme dole desno.

**Pravilo:** widget i forma uvek moraju da preuzmu izgled klijentovog sajta. Pre ugradnje kod novog klijenta izmeri njegove boje, fontove
i zaobljenje dugmadi i upiši ih u `data-*` atribute.

## Pokretanje
```
npm install
npm start
```
Otvori http://localhost:3004 (demo), forma: /zakazivanje.html, admin: /admin.html (lozinka u `.env` → `ADMIN_PASSWORD`).

## Podešavanja
- Usluge, radno vreme (pon–sub 08–16, termini od 60 min), mesta: `public/config.js`
- Mejl: u `.env` popuni `NOTIFY_EMAIL` i SMTP podatke (Gmail App password). Dok nije podešeno, termini se ispisuju u konzoli servera.
