const apps = require('./config');
const { fetchReleases } = require('./github');
const { toApkList } = require('./normalize');

// Retourne null si l'application est inconnue.
async function listApks(app) {
  if (!Object.hasOwn(apps, app)) return null;
  return toApkList(await fetchReleases(apps[app].repo));
}
module.exports = { listApks };
