const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
export async function apiRequest(path, token, options = {}) {
  if (!API_BASE) throw new Error("L'URL du backend OpenAll n'est pas configurée dans VITE_API_BASE_URL.");
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Erreur serveur (${response.status}).`);
  return data;
}
export async function streamAssistant({ token, convId, message, onText, onStatus }) {
  if (!API_BASE) throw new Error("L'URL du backend OpenAll n'est pas configurée.");
  const response = await fetch(`${API_BASE}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, Accept: "text/event-stream" }, body: JSON.stringify({ convId, message }) });
  if (!response.ok) { const data = await response.json().catch(() => ({})); throw new Error(data.error || `Erreur serveur (${response.status}).`); }
  if (!response.body) throw new Error("Le flux de réponse n'est pas disponible.");
  const reader = response.body.getReader(); const decoder = new TextDecoder(); let buffer = "";
  while (true) { const { value, done } = await reader.read(); if (done) break; buffer += decoder.decode(value, { stream: true }); const chunks = buffer.split("\n\n"); buffer = chunks.pop() || ""; for (const chunk of chunks) { const line = chunk.split("\n").find(item => item.startsWith("data: ")); if (!line) continue; const event = JSON.parse(line.slice(6)); if (event.error) throw new Error(event.error); if (event.status) onStatus?.(event.status); if (event.done) return; const value = event.text ?? event.content ?? event.delta ?? ""; if (typeof value === "string" && value) onText(value); } }
}
