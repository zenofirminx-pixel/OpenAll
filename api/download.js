const { Readable } = require('node:stream');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end('Method not allowed');
  }

  try {
    const url = 'https://github.com/zenofirminx-pixel/Pal-apk/releases/download/v1.2026.0/app-debug.apk';

    const response = await fetch(url, {
      redirect: 'follow'
    });

    if (!response.ok || !response.body) {
      return res.status(502).send('Impossible de récupérer le fichier APK.');
    }

    const size = response.headers.get('content-length');

    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="Pal-Android-v1.0.apk"');
    res.setHeader('Cache-Control', 'no-store');

    if (size) {
      res.setHeader('Content-Length', size);
    }

    Readable.fromWeb(response.body).pipe(res);

  } catch (error) {
    console.error('Pal download error:', error);

    if (!res.headersSent) {
      res.status(500).send('Erreur pendant le téléchargement de Pal.');
    } else {
      res.end();
    }
  }
};
