async function fetchReleases(repo) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'OpenAll' };
  // Jeton facultatif : relève la limite de requêtes GitHub.
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`, { headers });
  if (!response.ok) throw new Error(`GitHub ${response.status}`);
  return response.json();
}
module.exports = { fetchReleases };
