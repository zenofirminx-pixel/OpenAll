const { Readable } = require('node:stream');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end('Method not allowed');
  }

  try {
    const url = 'https://github.com/zenofirminx-pixel/OpenAll/releases/download/v1.0.0/app-debug.apk';
    const response = await fetch(url, { redirect: 'follow' });

    if (!response.ok || !response.body) {
      return res.status(502).send('Impossible de récupérer le fichier APK de Sora Chat.');
    }

    const size = response.headers.get('content-length');
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="Sora-Chat-v1.0.0.apk"');
    res.setHeader('Cache-Control', 'no-store');

    if (size) res.setHeader('Content-Length', size);

    Readable.fromWeb(response.body).pipe(res);
  } catch (error) {
    console.error('Sora Chat download error:', error);
    if (!res.headersSent) {
      res.status(500).send('Erreur pendant le téléchargement de Sora Chat.');
    } else {
      res.end();
    }
  }
};
