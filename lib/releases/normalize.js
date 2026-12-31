// Une entrée par APK publié, de la plus récente à la plus ancienne.
function toApkList(releases) {
  return releases
    .filter((release) => !release.draft)
    .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))
    .flatMap((release) => release.assets
      .filter((asset) => asset.name.toLowerCase().endsWith('.apk'))
      .map((asset) => ({
        id: asset.id,
        version: release.tag_name,
        name: asset.name,
        bytes: asset.size,
        date: release.published_at,
        prerelease: release.prerelease,
        url: asset.browser_download_url
      })));
}
module.exports = { toApkList };
