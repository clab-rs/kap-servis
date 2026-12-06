# KAP servis Kikinda — NOVI SAJT (ceo redizajn) sa zakazivanjem

Redizajn sajta vodoinstalaterskog servisa (postojeći sajt: kapserviskikinda.com).

Stranice:
- `index.html` — prezentacija preko celog ekrana (4 slajda), dugme **Pozovi** i **Zakaži termin**
- `usluge.html` — sve usluge sa slikama; hitne intervencije idu na poziv, ostale na zakazivanje
- `zakazivanje.html` — Chronos widget (radnja `cUjKbcy6GDiSEUUUT5NW`, boja `1A68A8`): termini, usluge i zakazani klijenti se vode u Chronos aplikaciji (chronos-app.vmcreate.rs)
- `admin.html` — (staro, za server.js; sa Chronos-om se ne koristi) termini po danu, statusi *novo → potvrđeno → završeno*, otkazivanje (radi i na telefonu)

Na telefonu je na dnu uvek traka **„Pozovi odmah“ / „Zakaži termin“**.

Druga verzija (samo zakazivanje na njihovom postojećem sajtu) je u folderu [`../postojeci-sajt`](../postojeci-sajt).

## Pokretanje
```
npm install
npm start
```
Otvori http://localhost:3003 (admin: /admin.html, lozinka u `.env` → `ADMIN_PASSWORD`).

## Šta se gde menja — `public/config.js`
- **Ime, telefoni, mejl, adresa:** `BUSINESS`
- **Dani i vreme zakazivanja, trajanje termina (60 min), praznici:** `SCHEDULE` (sada pon–sub 08–16)
- **Mesta na koja se izlazi:** `PLACES`
- **Usluge** (naziv, opis, slika, da li se zakazuje ili samo poziv): `SERVICES`
- **Slajdovi na početnoj:** `SLIDES`, **baneri:** `BANNERS`, **„Zašto mi“:** `WHY`

Boje sajta su iz logoa klijenta: #1A68A8 (glavna), #17477A (tamna), #57AAD7 (svetla).

Logo klijenta (preuzet sa njegovog sajta) je u `public/img/brand/`: `mark.png` (znak, u meniju), `favicon-32.png` i `icon-192.png` (tab i telefon), `logo.png` (original).

Fotografije su sa Unsplash-a (besplatne, dozvoljena komercijalna upotreba). Kad klijent pošalje slike svojih radova i mašina,
stavi ih u `public/img/` i u config upiši npr. `img: 'img/bager.jpg'`.

## Mejl obaveštenja
U `.env` popuni `NOTIFY_EMAIL` i SMTP podatke (Gmail App password). Dok nije podešeno, termini se ispisuju u konzoli servera.

## Predlog za dalje (iz kataloga u glavnom README-u)
- slika kvara uz zahtev za termin,
- SMS potvrda klijentu,
- blokiranje dana iz admina (majstori na velikom poslu),
- link za Google recenzije posle završenog posla,
- galerija pre/posle radova.
