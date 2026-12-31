const { withApks } = require('../lib/releases/handler');

module.exports = withApks((req, res, apks) => {
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  return res.status(200).json({ apks: apks.map(({ url, ...apk }) => apk) });
});
