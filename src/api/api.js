// ---------------- Daten laden ---------------- //

// Werte als .json-Datei
export const WERTE_URL = "/werte.json";
export const STANDORTE_URL = "/hystreet_locations.json";

// JSON laden
export const ladeJson = (url) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    return res.json();
  });
