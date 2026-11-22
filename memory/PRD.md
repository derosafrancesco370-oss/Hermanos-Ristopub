# PRD – Hermanos Ristopub & Grill · Menù digitale

## Original problem statement
REALIZZA UN MENÙ DIGITALE PROFESSIONALE, MODERNO E COMPLETAMENTE FUNZIONANTE PER HERMANOS RISTOPUB & GRILL – GIUGLIANO IN CAMPANIA. Menù interattivo stile Leggimenu con grafica dark luxury Hermanos (nero, oro, linee verdi), splash iniziale, barra inferiore fissa a 5 voci (MENÙ, CATEGORIE, PRENOTA centrale oro, RECENSIONI, INFO), categorie scorrevoli, schede piatti con foto/descrizione/ingredienti/prezzo/allergeni/etichette, ricerca, prenotazione tavolo via WhatsApp (+39 351 816 0611, mai confermata automaticamente), recensioni (senza inventarle, link Google in seguito), info e social (Instagram, Facebook, TikTok, WhatsApp), indirizzo/orari/mappa forniti in seguito, pannello admin protetto da password per gestire piatti, prezzi, foto, categorie, ordine, best seller/novità, allergeni; QR code verso il link pubblico; mobile first, lazy loading. Menù completo fornito dall'utente (non inventare piatti/prezzi). Logo fornito.

User choices: nessun login clienti; segnaposto vuoti per foto mancanti; dolci senza prezzo finché non inserito.

## Architecture
- FastAPI + MongoDB (categories, dishes, reviews, settings, files). Seed iniziale da seed_data.py (10 categorie, 141 voci).
- Admin: password unica in backend/.env (ADMIN_PASSWORD) → JWT 12h, blocco 15 min dopo 5 tentativi errati.
- Foto: Emergent Object Storage, ridimensionate in WEBP 1400px, servite da /api/files con cache.
- React: / (menù pubblico, viste home/menu/recensioni/info + drawer categorie/prenota/dettaglio), /admin (tab Piatti, Categorie, Recensioni, Impostazioni, QR Code).

## Implemented (2026-11-22)
- Splash, barra fissa con safe area, pills con scroll-spy, sheet categorie, schede e dettaglio piatti, ricerca, prenotazione WhatsApp, recensioni, info/social/mappa, admin completo, QR PNG/stampa.
- Testato: backend 15/15, frontend tutti i flussi (iteration_1). Corretti: nav cliccabile con drawer aperto, errore prenotazione visibile, prezzo in formato italiano nel form, prezzi negativi bloccati, sfumatura barra categorie.

## Update (2026-11-22)
- Logo in medaglione circolare con alone dorato (splash + info), foto copertina = facciata reale del locale, più linee verdi (splash, sezioni, recensioni, info), 3 recensioni reali a 5 stelle (Aniello Barretta, Maria Esposito, Pasquale Zeno) inserite nel DB.

- Sezioni "Componi Tu" e "Componi le tue Patatine" interattive: base a scelta singola (Panino/Cozzetto; Fritta/Forno/Dolce), aggiunte selezionabili, riepilogo fisso con lista e totale. Configurabile in admin (switch "Componi tu" + basi).
- Orari, link Google Maps e link recensioni Google inseriti nelle impostazioni.

## Backlog
- P0: inserire indirizzo, orari, link recensioni Google, foto piatti/locale (da admin).
- P1: pulizia file immagine non più usati; categoria VINI quando disponibile.
- P2: versione menù in inglese; filtro per allergeni.
