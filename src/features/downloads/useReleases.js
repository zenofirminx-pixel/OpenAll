import { useEffect, useState } from "react";
import { getReleases } from "./api";

export function useReleases(app) {
  const [state, setState] = useState({ status: "loading", apks: [] });
  useEffect(() => {
    const controller = new AbortController();
    getReleases(app, controller.signal)
      .then((apks) => setState({ status: "ready", apks }))
      .catch(() => { if (!controller.signal.aborted) setState({ status: "error", apks: [] }); });
    return () => controller.abort();
  }, [app]);
  return state;
}
