# OpenAll — Official Website

The official OpenAll website is built with React, Vite, and JSX. It includes the company website, sign-in and registration pages, the OpenAll Assistant workspace, conversation history, memory management, and Pal Messenger downloads.

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

## Vercel / `.env` variables

- `VITE_API_BASE_URL`: public URL of the deployed OpenAll backend.
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`: client-side Firebase Authentication configuration for project `sora-21d86`. These public values are used by the browser SDK to sign in, create accounts, and obtain an ID token. The OpenAll server verifies this token with its own Admin credentials, which must never be exposed in the frontend.
- `VITE_CONTACT_EMAIL`: optional contact address.

Never put a private key, Firebase Admin service account, OpenRouter key, or backend secret in a `VITE_*` variable.

## Backend-connected features

Users sign in at `/connexion` or create an account at `/inscription` with Firebase Authentication. Once signed in, the frontend retrieves a Firebase ID token and sends it to the backend in `Authorization: Bearer <token>`.

The `/assistant` workspace uses these existing OpenAll backend routes:

- `POST /api/conversations`: creates a conversation and returns `convId`.
- `POST /api/chat`: sends a message and receives the response as Server-Sent Events (SSE).
- `GET /api/history`: loads conversations and saved messages.
- `POST /api/deleteAll`: deletes conversation history.
- `GET /api/memory`: reads the user's memories.
- `POST /api/memory`: adds an explicit memory.
- `DELETE /api/memory`: deletes a memory by its identifier.
- `POST /api/feedback`: submits response feedback when the backend email service is configured.
- `GET /api/auth/me` and `POST /api/auth/logout`: session verification and API-side logout endpoints. Actual Firebase sign-out is performed in the browser.

The SSE stream emits status and content events. The frontend handles `status`, `content`, `text`, and `delta`.

## Assistant message rendering

Assistant responses support Markdown, GitHub-flavored Markdown, fenced code blocks, clickable links, tables, lists, block quotes, and mathematical notation. Inline and display equations are rendered locally with KaTeX; rendering does not require a remote math service.

## Localized interface

The interface includes local translation dictionaries for French, English, Spanish, and Portuguese. The selected language is stored in browser local storage and restored on the next visit. The language selector is available in the main navigation and in the Assistant workspace.

## Pal Messenger downloads

`api/download.js` retains the existing CommonJS handler: GET only, the same GitHub Release URL, and the same `Pal-Android-v1.0.apk` filename. The download button points to `/api/download`. APK size is fetched separately by `api/apk-size.js` using a HEAD request; the download handler itself remains unchanged.

## PWA and visual identity

The official white four-petal logo on a black background is used without recoloring as the OpenAll icon, favicon, and PWA icon. The app retains its black theme, white text, and `#087BFF` action blue.

## Current backend limitations

The inspected backend exposes text conversations and memory, but no attachment-upload route for `/api/chat`. The frontend therefore does not claim to send images or documents to the assistant until that capability is added server-side. The Contact form prepares an email using the user's mail client; it does not pretend to submit the form to a non-existent API route.
