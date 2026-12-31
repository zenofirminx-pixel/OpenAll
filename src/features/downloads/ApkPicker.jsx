import { useState } from "react";
import { Download } from "lucide-react";
import { formatDate, formatSize } from "./format";
import { useReleases } from "./useReleases";
import "./downloads.css";

export default function ApkPicker({ app, t, language }) {
  const { status, apks } = useReleases(app);
  const [selectedId, setSelectedId] = useState("");
  const selected = apks.find((apk) => String(apk.id) === selectedId) || apks[0];

  if (status === "loading") return <p className="apk-status">{t("Chargement des versions…")}</p>;
  if (status === "error") return <p className="apk-status">{t("Versions indisponibles.")}</p>;
  if (!selected) return <p className="apk-status">{t("Aucune version disponible.")}</p>;

  return (
    <div className="apk-picker">
      <select aria-label={t("Choisir une version")} value={selected.id} onChange={(event) => setSelectedId(event.target.value)}>
        {apks.map((apk) => (
          <option key={apk.id} value={apk.id}>
            {apk.version} · {formatSize(apk.bytes)} · {formatDate(apk.date, language)}{apk.prerelease ? " · beta" : ""}
          </option>
        ))}
      </select>
      <a className="button" href={`/api/download?app=${app}&id=${selected.id}`}>
        <Download size={17} /> {t("Télécharger l'APK")}
      </a>
    </div>
  );
}
