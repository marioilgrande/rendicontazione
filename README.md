# Rendicontazione negozi

Pannello mensile: carica gli Excel dei compensi Plenitude, Sorgenia e Alperia, crea per ogni negozio un file Excel con un foglio per ogni brand e lo invia via mail. Riepilogo anche su WhatsApp.

## Ogni mese

1. Doppio click su `AVVIA SERVER.command`: accende l'invio e apre il portale.
2. "Scegli file": anche tutti e tre gli Excel insieme.
3. Il portale si apre sui negozi dell'AM indicato in `MIO_AM` (`index.html`). Per vedere gli altri cambia il filtro AM.
4. Mancano email? Scheda "Rubrica Email Negozi".
5. "Invia mail a tutti i negozi": prima "Manda una prova a me", poi "Invia ora".

## Regole di calcolo

- Contano solo le pratiche con STATO = OK; importi negativi = 0. Il compenso è quello della colonna COMPENSO, non viene ricalcolato.
- Fogli letti: `DB COMMODITY` e `DB FIBRA` (Plenitude), `Database` (Sorgenia), `Export` (Alperia), riconosciuti dalle intestazioni e non dal nome.
- Le pratiche KO sono in fondo al foglio del brand, a zero, con la colonna "Motivo KO" (funzione `motivo` in `TRACCIATI`). Se il file non lo riporta compare "Non indicato" e il portale segnala il contratto.
- Chi ha solo pratiche KO riceve comunque il file, con i motivi e il totale a zero. Chi non ha pratiche OK né KO non riceve nulla e viene elencato.
- Le "seconde utenze" e gli stessi negozi scritti in modo diverso (stesse parole e stesso AM) diventano un negozio solo. Gli altri casi: "Unisci a" nella rubrica o `ACCORPA` in `index.html`. Se cambia la ragione sociale, `ALIAS_EMAIL` collega il nuovo nome alla email già salvata.

Le colonne dell'Excel si decidono in `COLONNE` e `TRACCIATI` (`index.html`). Nell'export Sorgenia la data di inizio fornitura è dieci colonne dopo la sua intestazione, in Alperia le ultime colonne sono spostate di una.

## Archivio online e telefono

- "☁ Accedi" (stessa email e password di Bilancio di Casa): rubrica, unioni e invii si sincronizzano tra PC e telefono.
- Dal PC, con i tre file caricati, "☁ Salva il mese online" salva pratiche, riepilogo e file originali. Rifarlo sostituisce il mese.
- Dal telefono (anche come app dalla schermata Home): il mese salvato si apre da solo, scheda "Storico" con l'andamento dei negozi, "Anteprima" della mail con l'Excel. L'invio delle mail resta dal PC.
- Dati su Supabase (progetto condiviso `scmqyyyzfftvlqgotkpz`): tabelle `rend_mesi`, `rend_pratiche`, `rend_kv`, bucket privato `rend-file`; accesso solo a chi è in `rend_membri`.

## Struttura

- `index.html`: tutto il pannello (pubblicato su Vercel a ogni push su `main`). `manifest.webmanifest`, `sw.js` e le icone servono per installarla come app.
- `server/`: programma locale che spedisce via SMTP. Le credenziali stanno in `server/.env`, mai nel repository (modello: `.env.example`).

Ascolta solo su questo computer e accetta richieste solo dal portale. La versione precedente per Acea è nel tag `acea-finale`.
