import { Readable } from "node:stream";

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).end("Method not allowed");
  }

  try {
    const url = "https://github.com/zenofirminx-pixel/Pal-apk/releases/download/v1.0/app-debug.apk";
    const response = await fetch(url, { method: req.method, redirect: "follow" });

    if (!response.ok || (req.method === "GET" && !response.body)) {
      return res.status(502).send("Impossible de récupérer le fichier APK.");
    }

    const size = response.headers.get("content-length");
    res.setHeader("Content-Type", "application/vnd.android.package-archive");
    res.setHeader("Content-Disposition", 'attachment; filename="Pal-Android-v1.0.apk"');
    res.setHeader("Cache-Control", "no-store");
    if (size) res.setHeader("Content-Length", size);

    if (req.method === "HEAD") return res.status(200).end();
    Readable.fromWeb(response.body).pipe(res);
  } catch (error) {
    console.error("Pal download error:", error);
    if (!res.headersSent) res.status(500).send("Erreur pendant le téléchargement de Pal.");
    else res.end();
  }
}
