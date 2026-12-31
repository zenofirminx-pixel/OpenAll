const { listApks } = require('./index');

// Contrôles communs : méthode, application, erreurs GitHub.
function withApks(respond) {
  return async function handler(req, res) {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    try {
      const apks = await listApks(req.query.app || 'pal');
      if (!apks) return res.status(404).json({ error: 'Application inconnue.' });
      return respond(req, res, apks);
    } catch (error) {
      console.error('Releases error:', error.message);
      return res.status(502).json({ error: 'Versions indisponibles.' });
    }
  };
}
module.exports = { withApks };
