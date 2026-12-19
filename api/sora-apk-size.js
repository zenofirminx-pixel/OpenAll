module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const url = 'https://github.com/zenofirminx-pixel/OpenAll/releases/download/v1.0.0/app-debug.apk';
    const response = await fetch(url, { method: 'HEAD', redirect: 'follow' });

    if (!response.ok) {
      return res.status(502).json({ error: 'Taille APK Sora Chat indisponible.' });
    }

    const size = Number(response.headers.get('content-length') || 0);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).json({ bytes: size });
  } catch (error) {
    console.error('Sora Chat APK size error:', error);
    return res.status(500).json({ error: 'Impossible de lire la taille de Sora Chat.' });
  }
};
