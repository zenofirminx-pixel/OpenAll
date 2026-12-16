# OpenAll — site officiel

Site officiel OpenAll construit avec React, Vite et JSX. Le projet contient la vitrine de l'entreprise, les pages de connexion/inscription, l'espace de discussion avec l'Assistant OpenAll, l'historique, la mémoire et le téléchargement de Pal Messenger.

## Installation locale

```bash
npm install
cp .env.example .env
npm run dev
```

## Variables Vercel / .env

- `VITE_API_BASE_URL` : URL publique du backend OpenAll déployé.
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` : configuration CLIENTE de Firebase Authentication du projet `sora-21d86`. Ces valeurs publiques servent uniquement au SDK navigateur pour connecter/créer le compte et obtenir un ID token. Le serveur OpenAll vérifie ce token avec ses propres identifiants Admin, qui ne doivent jamais être exposés dans le frontend.
- `VITE_CONTACT_EMAIL` : adresse de contact facultative.

Ne jamais placer de clé privée, de compte de service Firebase Admin, de clé OpenRouter ou de secret backend dans une variable `VITE_*`.

## Fonctionnalités réellement connectées au backend

L'utilisateur se connecte depuis `/connexion` ou crée son compte depuis `/inscription` avec Firebase Authentication. Une fois connecté, le frontend récupère un Firebase ID token et l'envoie au backend dans `Authorization: Bearer <token>`.

L'espace `/assistant` utilise les routes présentes dans le backend OpenAll :

- `POST /api/conversations` : crée une conversation et renvoie `convId`.
- `POST /api/chat` : envoie le message et reçoit la réponse en Server-Sent Events (SSE).
- `GET /api/history` : charge les conversations et leurs messages enregistrés.
- `POST /api/deleteAll` : supprime l'historique de conversations.
- `GET /api/memory` : lit les mémoires de l'utilisateur.
- `POST /api/memory` : ajoute une mémoire explicite.
- `DELETE /api/memory` : supprime une mémoire par son identifiant.
- `POST /api/feedback` : transmet une évaluation de réponse, si le service e-mail du backend est configuré.
- `GET /api/auth/me` et `POST /api/auth/logout` : vérification de session et endpoint de déconnexion côté API. La déconnexion Firebase effective est faite dans le navigateur.

Le flux SSE du backend émet les événements de statut et de contenu ; le frontend prend en charge `status`, `content`, `text` et `delta`.

## Téléchargement de Pal Messenger

Le fichier `api/download.js` reprend le handler CommonJS fourni : GET uniquement, même URL GitHub Release et même nom de fichier `Pal-Android-v1.0.apk`. Le bouton pointe vers `/api/download`. La taille est obtenue séparément par `api/apk-size.js`, qui interroge la release avec HEAD ; le handler de téléchargement reste inchangé.

## PWA et identité visuelle

Le logo officiel blanc à quatre pétales sur fond noir est utilisé sans recoloration comme icône OpenAll, favicon et icône PWA. L'application conserve le thème noir, le texte blanc et le bleu `#087BFF` pour les actions.

## Limites connues du backend actuel

Le backend inspecté expose la conversation texte et la mémoire, mais pas de route d'envoi de pièces jointes pour `/api/chat`. Le frontend ne prétend donc pas envoyer des images ou documents à l'assistant tant que cette capacité n'est pas ajoutée côté serveur. Le formulaire Contact prépare un e-mail via le client mail de l'utilisateur ; il ne prétend pas envoyer un formulaire à une route API inexistante.
