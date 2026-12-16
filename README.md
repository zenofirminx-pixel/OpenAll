# OpenAll — site officiel

Frontend React + Vite + JSX du site vitrine OpenAll, avec PWA, authentification Firebase, espace Assistant et téléchargement de Pal Messenger.

## Installation

```bash
npm install
cp .env.example .env
npm run dev
```

## Configuration

Renseigner dans `.env` :
- `VITE_API_BASE_URL` : URL du backend OpenAll déployé.
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` : configuration de l'application Web Firebase du projet `sora-21d86`.
- `VITE_CONTACT_EMAIL` : adresse publique de contact, facultative.

Ne jamais placer de compte de service Firebase Admin, clé privée ou secret serveur dans les variables `VITE_*`.

## Routes backend utilisées

Conformément au backend fourni :
- `POST /api/conversations` : création d'une conversation.
- `POST /api/chat` : réponse SSE de l'assistant.
- `GET /api/history` : historique.
- `POST /api/deleteAll` : suppression de toutes les conversations.
- `GET /api/memory` : lecture de la mémoire.
- `DELETE /api/memory` : suppression d'une mémoire.
- `GET /api/auth/me` et `POST /api/auth/logout` : vérification et fin de session côté API.
- `GET /api/health` : route disponible, non nécessaire au rendu du site.

## Téléchargement de Pal Messenger

Le frontend inclut `api/download.js`, une fonction Vercel qui relaie le fichier APK de la release GitHub fournie. Le bouton de la section Pal Messenger pointe vers `/api/download`. Le nom de fichier téléchargé est `Pal-Android-v1.0.apk`.

L'authentification côté navigateur utilise Firebase Authentication et envoie un Firebase ID token en `Authorization: Bearer <token>`.

## PWA et identité visuelle

Le logo officiel fourni est utilisé comme favicon, icône Apple Touch, icônes PWA 192×192 et 512×512, ainsi que dans l’interface. Le manifeste définit un affichage standalone avec un fond et un thème noirs. Le service worker met en cache l’enveloppe de base du site.

## Notes d'intégration

- Le backend fourni ne contient pas de route publique pour les demandes de contact, les actualités ou les services. Le formulaire de contact ouvre donc le client e-mail si `VITE_CONTACT_EMAIL` est défini.
- La route `/api/feedback` du backend est privée et réservée aux retours authentifiés de l'assistant ; elle n'est pas présentée comme un formulaire public de contact.
- Le format exact des événements SSE dépend du service d'assistant. Le client lit les champs `text`, `content` ou `delta`. Vérifier le premier flux réel et ajuster ce mapping si le service émet un autre nom de champ.
- La liste `/api/history` ne fournit pas nécessairement le contenu des messages. L'interface affiche les conversations retournées par l'API, mais l'ouverture d'une ancienne conversation ne reconstitue pas les messages en l'absence d'une route de détail.
- La configuration Firebase Web doit être créée/récupérée dans Firebase Console. Le ZIP backend ne contient pas cette configuration client.


## Identité visuelle et Pal Messenger

Le site utilise un thème sombre : fond noir, textes blancs et bleu `#087BFF` pour les actions. Le logo OpenAll (fleur blanche sur fond noir) est conservé sans recoloration pour la marque et la PWA.

La section Pal Messenger utilise l'icône fournie dans `public/images/pal-messenger-icon.png`. La taille réelle de l'APK est récupérée à la demande via une requête `HEAD` sur `/api/download` et affichée sous le nom de l'application lorsqu'elle est fournie par l'hébergement de la release.
