// =============================================================================
// Verbindung zum Backend (FastAPI auf localhost:8000)
// =============================================================================

import { useEffect, useState } from "react";

const API_URL = "http://localhost:8000/api";

// Fragt einen Endpunkt ab, z. B. useApi("/focus/effect", { compare: "regen" }).
// Gibt { daten, fehler } zurück; daten ist null, solange die Antwort noch nicht da ist.
// Ändern sich die Parameter, wird neu geladen und die alte Anfrage abgebrochen.
/**
 * Lädt eine Backend-Antwort und aktualisiert sie bei geänderter Anfrage.
 * @param {string} pfad Endpunkt nach /api, zum Beispiel /explorer/tagesdaten.
 * @param {object} parameter Anfrageparameter für die URL.
 * @returns {{daten?: *, fehler?: string}} Daten oder Fehlermeldung; beim Laden ist daten null.
 */
export function useApi(pfad, parameter = {}) {
  const url = `${API_URL}${pfad}?${new URLSearchParams(parameter)}`;
  const [antwort, setAntwort] = useState({ url: null });

  useEffect(() => {
    const abbruch = new AbortController();
    fetch(url, { signal: abbruch.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`${pfad}: HTTP ${res.status}`);
        return res.json();
      })
      .then((daten) => setAntwort({ url, daten }))
      .catch((err) => {
        if (err.name !== "AbortError") setAntwort({ url, fehler: `Backend nicht erreichbar (${err.message})` });
      });
    return () => abbruch.abort();
  }, [url, pfad]);

  // Antwort nur zurückgeben, wenn sie zu den aktuellen Parametern gehört
  return antwort.url === url ? antwort : { daten: null };
}
