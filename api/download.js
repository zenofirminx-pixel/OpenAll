const { pipeline } = require('node:stream/promises');
const { Readable } = require('node:stream');
const { withApks } = require('../lib/releases/handler');

// OpenAll relaie le fichier : le navigateur ne quitte jamais la plateforme.
module.exports = withApks(async (req, res, apks) => {
  const apk = req.query.id
    ? apks.find((item) => String(item.id) === req.query.id)
    : apks.find((item) => !item.prerelease);
  if (!apk) return res.status(404).json({ error: 'Version introuvable.' });

  try {
    const file = await fetch(apk.url);
    if (!file.ok || !file.body) return res.status(502).json({ error: 'APK indisponible.' });

    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', `attachment; filename="${apk.name.replace(/[^\w.-]/g, '_')}"`);
    res.setHeader('Content-Length', apk.bytes);
    res.setHeader('Cache-Control', 'no-store');
    await pipeline(Readable.fromWeb(file.body), res);
  } catch (error) {
    console.error('Download error:', error.message);
    if (res.headersSent) return res.destroy();
    return res.status(502).json({ error: 'Téléchargement impossible.' });
  }
});
