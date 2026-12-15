# Academy Aziendale

Applicazione full-stack per la gestione dei percorsi formativi interni.

## Struttura

- `frontend/`: client Angular standalone scritto in TypeScript, organizzato per moduli funzionali:
  - `src/app/core/`: modelli (`models/`), servizi HTTP (`services/`), guardie di rotta (`guards/`) e interceptor (`interceptors/`)
  - `src/app/shared/`: componenti condivisi (`components/header/`)
  - `src/app/features/`: pagine e dashboard divise per dominio (`auth/login/`, `auth/register/`, `auth/verify-email/`, `employee/dashboard/`, `academy/dashboard/`) con file `.ts` e `.html` separati
- `backend/`: API REST Express/TypeScript con persistenza MongoDB, suddivisa per responsabilità:
  - `src/config/`: configurazione ambiente e costanti (`env.ts`)
  - `src/models/`: schemi Mongoose (`User.ts`, `Course.ts`, `Assignment.ts`)
  - `src/middleware/`: autenticazione e controllo ruoli (`auth.middleware.ts`)
  - `src/routes/`: endpoint REST divisi per risorsa (`auth.routes.ts`, `courses.routes.ts`, `employees.routes.ts`, `assignments.routes.ts`, `reports.routes.ts`)
  - `src/services/`: invio email (`mail.service.ts`)
  - `src/utils/`: crittografia (`crypto.ts`) e serializzazione/errori (`serializers.ts`)
  - `src/seed/`: popolamento iniziale del database (`seed.ts`)
  - `src/docs/`: specifica OpenAPI/Swagger (`openapi.ts`)

## Avvio (quando desiderato)

1. Copiare `backend/.env.example` in `backend/.env` e impostare `MONGODB_URI` (locale oppure MongoDB Atlas). Per l'invio reale delle email di conferma configurare anche le variabili `SMTP_*` (vedi sezione *Registrazione e conferma email*).
2. Avviare MongoDB, quindi in due terminali separati:

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend
npm install
npm start
```

Il frontend è configurato per usare `http://localhost:3000/api`.

## Utenti demo

| Ruolo | Email | Password |
| --- | --- | --- |
| Referente Academy | academy@azienda.it | Academy123! |
| Dipendente | luca.rossi@azienda.it | Dipendente123! |
| Dipendente | giulia.bianchi@azienda.it | Dipendente123! |

Al primo collegamento a un database vuoto, il server crea automaticamente gli utenti, i corsi e le assegnazioni demo. I dati restano persistenti nei successivi riavvii.

## Sicurezza e ruoli

Le API riservate richiedono il token JWT restituito dal login nell'header:

```
Authorization: Bearer <token>
```

- Il dipendente può consultare e completare esclusivamente le proprie assegnazioni.
- Il referente Academy gestisce catalogo, utenti dipendenti, assegnazioni e statistiche.
- La registrazione pubblica crea solo utenti con ruolo `EMPLOYEE`; gli utenti Academy sono creati tramite seed o da procedure amministrative.
- Le password sono salvate come hash (scrypt con salt). Gli account creati prima di questa modifica, con password in chiaro, continuano ad accedere normalmente.

## Registrazione e conferma email

1. Dalla pagina di login il link **Registrati** apre `/registrazione` (nome, email, reparto facoltativo, password di almeno 8 caratteri).
2. `POST /api/auth/register` crea l'utente con `emailVerified: false` e invia un'email con un link a `APP_URL/conferma-email?token=...`. Non viene restituito nessun token di accesso.
3. Aprendo il link, il frontend chiama `POST /api/auth/verify-email`: il token è monouso, scade dopo 24 ore e nel database è salvato solo il suo hash SHA-256.
4. Finché l'email non è confermata il login risponde `403` con `code: "EMAIL_NOT_VERIFIED"` e la pagina propone di reinviare il link (`POST /api/auth/resend-verification`, al massimo una email al minuto per indirizzo).

Utenti demo, utenti creati dall'Academy e account già presenti nel database risultano già confermati.

### Configurazione email (backend/.env)

| Variabile | Descrizione |
| --- | --- |
| `APP_URL` | URL del frontend usato nel link (default `http://localhost:4200`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Server SMTP |
| `MAIL_FROM` | Mittente, ad es. `"Academy Aziendale <no-reply@azienda.it>"` |

Se `SMTP_HOST` è vuoto non viene spedito nulla: il link di conferma è stampato nella console del backend, comodo per lo sviluppo. Dopo l'aggiornamento eseguire `npm install` in `backend/` (nuova dipendenza `nodemailer`).

## Documentazione e test delle API (Swagger)

Con il backend avviato apri `http://localhost:3000/api-docs`. Per provare le rotte protette: esegui `POST /auth/login`, copia il `token` della risposta, premi **Authorize** e incollalo (senza scrivere "Bearer"). La specifica è in `backend/src/docs/openapi.ts`.

