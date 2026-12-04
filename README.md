# KAP servis Kikinda — dve ponude

Klijent: KAP servis Kikinda (vodoinstalaterske usluge, mašinski iskopi, hitne intervencije 00–24h).
Postojeći sajt klijenta: kapserviskikinda.com (Wix).

| Folder | Ponuda | Šta klijent dobija |
|---|---|---|
| [`postojeci-sajt/`](postojeci-sajt) | **Samo zakazivanje**, jeftinije | Zadržava svoj sajt. Dodajemo dugme „Zakažite termin“ u stilu njegovog sajta, formu za zakazivanje (termin 1 h, adresa intervencije), mejl obaveštenja i admin. |
| [`novi-sajt/`](novi-sajt) | **Ceo novi sajt**, skuplje | Novi sajt u bojama njegovog logoa: prezentacija, usluge, hitni poziv 00–24h, zakazivanje, admin, mobilna verzija. |

Svaka verzija je samostalna: ima svoj `package.json`, `server.js`, `.env.example` i README, i pokreće se posebno
(`postojeci-sajt` na portu 3004, `novi-sajt` na portu 3003).
