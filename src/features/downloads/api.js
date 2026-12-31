export async function getReleases(app, signal) {
  const response = await fetch(`/api/releases?app=${app}`, { signal });
  if (!response.ok) throw new Error("releases");
  return (await response.json()).apks;
}
