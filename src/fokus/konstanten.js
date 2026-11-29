import { scheme } from "vega";

// ---------------- Konstanten und Hilfsfunktionen ---------------- //

/* Diagramme V1-V3 der Fokusfrage als Vega-Lite-Spezifikationen */
export const TAG_ORDER = ["Werktag Schulzeit", "Werktag Schulferien", "Samstag", "Sonntag/Feiertag"];
export const ZONE_ORDER = ["Westtrottoir", "Strassenmitte", "Osttrottoir"];
export const ZONE_NAME = { west: "Westtrottoir", mitte: "Strassenmitte", ost: "Osttrottoir", alle: "alle Zonen" };
export const ZONE_KEY = { Westtrottoir: "west", Strassenmitte: "mitte", Osttrottoir: "ost" };
export const STANDORT_ORDER = ["Nord", "Mitte", "Süd"];
export const STANDORT_OPTIONEN = ["alle", ...STANDORT_ORDER];
export const VERGLEICH_OPTIONEN = [{ value: "regen", label: "Regen" }, { value: "bedeckt", label: "bedeckt" }];

// Farben: Trottoirs grau, Strassenmitte/Regen als Akzent
export const ZONE_FARBEN = { domain: ZONE_ORDER, range: ["#8f8f86", "#2a6fd6", "#cfcfc8"] };
export const WETTER_FARBEN = { domain: ["Sonne", "Regen"], range: ["#b4b4ab", "#2a6fd6"] };

// Farbskala Regeneffekt, gleich in Querschnitt und Karte
export const EFFEKT_DOMAIN = [-30, 0];
export const ROT = scheme("reds");
export const effektFarbe = (effekt) => ROT(Math.min(Math.max(-effekt / 30, 0), 1));

// Schweizer Zahlenformat
export const CH_FORMAT = {
  formatLocale: { decimal: ".", thousands: "'", grouping: [3], currency: ["CHF ", ""] },
};
export const SCHEMA = "https://vega.github.io/schema/vega-lite/v6.json";

// Prozentwert
export const prozent = (wert, stellen = 1) =>
  `${wert > 0 ? "+" : wert < 0 ? "−" : ""}${Math.abs(wert).toFixed(stellen)} %`;

// Vega-Lite: Tooltip-Felder und Hervorhebung über das Feld "aktiv"
export const nom = (field, title) => ({ field, type: "nominal", title });
export const num = (field, title, format) => ({ field, type: "quantitative", title, format });
export const effektText = (field = "effekt") => ({ field, type: "quantitative", format: "+.1f" });
export const aktivOpacity = (sonst = 0.25) => ({ condition: { test: "datum.aktiv", value: 1 }, value: sonst });

export const TT_TAG = nom("tag", "Tagestyp");
export const TT_ZONE = nom("zone_name", "Zone");
export const TT_STANDORT = nom("L", "Standort");
export const TT_EFFEKT = num("effekt", "Effekt (%)", "+.1f");
export const TT_ALLE = num("effekt", "alle Zonen (%)", "+.1f");
