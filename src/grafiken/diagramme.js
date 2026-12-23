// =============================================================================
// Inhalte der Fokusfrage: Konstanten, Kennzahlen und Diagramme V1-V3
// =============================================================================

// ---------------- Konstanten ---------------- //

export const TAG_ORDER = ["Werktag Schulzeit", "Werktag Schulferien", "Samstag", "Sonntag/Feiertag"];
export const ZONE_ORDER = ["Westtrottoir", "Strassenmitte", "Osttrottoir"];
export const ZONE_NAME = { west: "Westtrottoir", mitte: "Strassenmitte", ost: "Osttrottoir" };
export const STANDORT_ORDER = ["Nord", "Mitte", "Süd"];
export const STANDORT_OPTIONEN = ["alle", ...STANDORT_ORDER];

// Farben der Zonen: Trottoirs grau, Strassenmitte blau
export const ZONE_FARBEN = { domain: ZONE_ORDER, range: ["#8f8f86", "#2a6fd6", "#cfcfc8"] };

// Messstandorte (Mittelpunkt aus hystreet_locations.json, Open Data Stadt Zürich)
export const STANDORTE = [
  { name: "Nord", lat: 47.37515, lng: 8.53899 },
  { name: "Mitte", lat: 47.37197, lng: 8.53854 },
  { name: "Süd", lat: 47.36851, lng: 8.53972 },
];

// ---------------- Kennzahlenkarten ---------------- //

// Zahl mit einer Nachkommastelle; fehlender Wert (keine Vergleichsgruppe) als "–"
const zahl = (x) => (x == null ? "–" : x.toFixed(1));

// Spannweite "a bis b" aus einer Liste von Werten (fehlende Werte werden übersprungen)
/**
 * Formatiert den kleinsten und grössten vorhandenen Wert einer Liste.
 * @param {Array<number|null>} liste Werte mit möglichen Lücken.
 * @returns {string} Spannweite oder Gedankenstrich, falls kein Wert vorhanden ist.
 */
function spanne(liste) {
  const w = liste.filter((x) => x != null);
  if (!w.length) return "–";
  return `${zahl(Math.min(...w))} bis ${zahl(Math.max(...w))}`;
}

// Werte für die drei Karten, berechnet aus den Daten (alle Standorte)
// zeilen = Antwort von /api/focus/effect (Regen, alle Standorte, nach Tagestyp)
/**
 * Bereitet die drei Kennzahlenkarten aus den Effekten nach Tagestyp auf.
 * @param {Array<object>} zeilen Antwort des Endpunkts focus/effect.
 * @returns {Array<object>} Titel, Wert und Erklärung je Kennzahlenkarte.
 */
export function kennzahlen(zeilen) {
  const effekt = (tag, zone = "alle") => zeilen.find((r) => r.tag === tag && r.zone === zone)?.effekt ?? null;

  const trottoirs = zeilen.filter((r) => r.zone === "west" || r.zone === "ost").map((r) => r.effekt);
  const mitte = zeilen.filter((r) => r.zone === "mitte").map((r) => r.effekt);

  const schulzeit = effekt("Werktag Schulzeit");
  const ferien = effekt("Werktag Schulferien");
  const differenz = schulzeit != null && ferien != null ? Math.abs(schulzeit - ferien) : null;

  return [
    {
      titel: "Zonen",
      wert: `Trottoirs ${spanne(trottoirs)} %`,
      text: `Strassenmitte ${spanne(mitte)} % (je nach Tagestyp).`,
    },
    {
      titel: "Arbeits- gegenüber freiem Tag",
      wert: `${zahl(effekt("Sonntag/Feiertag"))} % statt ${zahl(schulzeit)} %`,
      text: "Sonn- und Feiertage gegenüber Werktagen in der Schulzeit, alle Zonen.",
    },
    {
      titel: "Schulzeit gegenüber Schulferien",
      wert: `${zahl(differenz)} Prozentpunkte Unterschied`,
      text: `${zahl(schulzeit)} % in der Schulzeit, ${zahl(ferien)} % in den Schulferien.`,
    },
  ];
}

// ---------------- Diagramme (Vega-Lite) ---------------- //
// Gleicher Aufbau wie ein Altair-Chart: Daten + Mark + Encoding (x, y, color, tooltip).

// V1 Regeneffekt nach Zone und Tagestyp (gruppierte Balken)
// zeilen = Antwort von /api/focus/effect für Standort und Vergleich
// vergleich = "Regen" oder "bedeckt", zone = null (alle Zonen) oder "west"/"mitte"/"ost"
/**
 * Erstellt die Vega-Lite-Spezifikation des Regeneffekts nach Tagestyp und Zone.
 * @param {Array<object>} zeilen Effektwerte aus dem Backend.
 * @param {string} standort Gewählter Standort.
 * @param {string} vergleich Vergleichswetter.
 * @param {string|null} zone Gewählte Zone oder null für alle.
 * @returns {object} Vega-Lite-Spezifikation.
 */
export function v1Spec(zeilen, standort, vergleich, zone) {
  const daten = zeilen
    .filter((r) => r.zone !== "alle" && (!zone || r.zone === zone))
    .map((r) => ({ ...r, zone_name: ZONE_NAME[r.zone] }));

  return {
    title: {
      text: `Veränderung bei ${vergleich} gegenüber Sonne (%) – Standort: ${standort}`,
      subtitle: "Strassenmitte: nur rund 15 % der Passanten, Werte unsicherer. n im Tooltip.",
    },
    width: 600,
    height: 300,
    data: { values: daten },
    mark: "bar",
    encoding: {
      x: { field: "tag", type: "nominal", sort: TAG_ORDER, title: "Tagestyp", axis: { labelAngle: 0 } },
      xOffset: { field: "zone_name", type: "nominal", sort: ZONE_ORDER },
      y: { field: "effekt", type: "quantitative", title: "Veränderung (%)" },
      color: { field: "zone_name", type: "nominal", title: "Zone", scale: ZONE_FARBEN },
      tooltip: [
        { field: "tag", type: "nominal", title: "Tagestyp" },
        { field: "zone_name", type: "nominal", title: "Zone" },
        { field: "effekt", type: "quantitative", title: "Veränderung (%)" },
        { field: "n", type: "quantitative", title: `Stunden ${vergleich}` },
      ],
    },
  };
}

// V2 Strassenquerschnitt: Standort x Zone, Farbe = Regeneffekt
// Ein Klick auf eine Zone wählt sie aus (siehe onClick in pages/Fokusfrage.jsx); die gewählte Zone bekommt einen Rahmen
// zeilen = Antwort von /api/focus/effect?by=standort
/**
 * Erstellt die Spezifikation des anklickbaren Strassenquerschnitts.
 * @param {Array<object>} zeilen Effektwerte je Standort und Zone.
 * @param {string|null} zone Gewählte Zone oder null für alle.
 * @returns {object} Vega-Lite-Spezifikation.
 */
export function v2Spec(zeilen, zone) {
  const daten = zeilen
    .filter((r) => r.zone !== "alle")
    .map((r) => ({ ...r, zone_name: ZONE_NAME[r.zone] }));

  return {
    title: { text: "Regeneffekt nach Standort und Zone (%)", subtitle: "Klick auf eine Zone filtert die anderen Diagramme" },
    width: 450,
    height: 200,
    data: { values: daten },
    mark: { type: "rect", cursor: "pointer", strokeWidth: 3 },
    encoding: {
      x: { field: "zone_name", type: "nominal", sort: ZONE_ORDER, title: "Zone", axis: { labelAngle: 0 } },
      y: { field: "L", type: "nominal", sort: STANDORT_ORDER, title: "Standort" },
      color: { field: "effekt", type: "quantitative", title: "Veränderung (%)",
               scale: { scheme: "reds", reverse: true } },
      stroke: { condition: { test: `datum.zone === '${zone}'`, value: "black" }, value: null },
      tooltip: [
        { field: "L", type: "nominal", title: "Standort" },
        { field: "zone_name", type: "nominal", title: "Zone" },
        { field: "effekt", type: "quantitative", title: "Veränderung (%)" },
      ],
    },
  };
}

// V3 Tagesgang pro Zone: eine Linie für Sonne, eine für Regen
// zeilen = Antwort von /api/focus/zone-profile für den Tagestyp
// zone = null (alle Zonen) oder "west"/"mitte"/"ost"
/**
 * Erstellt die Tagesgänge für Sonne und Regen pro Zone.
 * @param {Array<object>} zeilen Stundenmittel aus dem Backend.
 * @param {string} tagestyp Gewählter Tagestyp für den Titel.
 * @param {string|null} zone Gewählte Zone oder null für alle.
 * @returns {object} Vega-Lite-Spezifikation.
 */
export function v3Spec(zeilen, tagestyp, zone) {
  const daten = [];
  for (const r of zeilen.filter((r) => !zone || r.zone === zone)) {
    daten.push({ h: r.h, zone_name: ZONE_NAME[r.zone], wetter: "Sonne", passanten: r.sonne });
    daten.push({ h: r.h, zone_name: ZONE_NAME[r.zone], wetter: "Regen", passanten: r.regen });
  }

  return {
    title: `Tagesgang pro Zone – ${tagestyp}`,
    data: { values: daten },
    mark: "line",
    encoding: {
      column: { field: "zone_name", type: "nominal", sort: ZONE_ORDER, title: null },
      x: { field: "h", type: "quantitative", title: "Stunde" },
      y: { field: "passanten", type: "quantitative", title: "Passanten pro Stunde" },
      // Regen ist überall die Akzentfarbe
      color: { field: "wetter", type: "nominal", title: "Wetter",
               scale: { domain: ["Sonne", "Regen"], range: ["#8f8f86", "#2a6fd6"] } },
      tooltip: [
        { field: "h", type: "quantitative", title: "Stunde" },
        { field: "wetter", type: "nominal", title: "Wetter" },
        { field: "passanten", type: "quantitative", title: "Passanten pro Stunde" },
      ],
    },
    width: 200,
    height: 200,
  };
}

// ---------------- Explorer: Tagesgang-Vergleich ---------------- //

// Feste Farben, damit Zonen und Wetter überall gleich aussehen (Regen = Akzentfarbe)
const EXPLORER_FARBEN = {
  Zone: ZONE_FARBEN,
  Wetter: { domain: ["Sonne", "bedeckt", "Regen", "andere (Nebel, Wind)"],
            range: ["#8f8f86", "#cfcfc8", "#2a6fd6", "#e0a030"] },
};

// Eine Linie pro Serie; Klick auf die Legende blendet Serien ein/aus (Shift-Klick für mehrere)
/**
 * Erstellt eine Spezifikation für den derzeit nicht eingebundenen Tagesgang-Vergleich.
 * @param {Array<object>} daten Stundenmittel pro Serie.
 * @param {string} gruppierung Gruppierung der Serien.
 * @returns {object} Vega-Lite-Spezifikation.
 */
export function tagesgangVergleichSpec(daten, gruppierung) {
  const werte = gruppierung === "Zone" ? daten.map((d) => ({ ...d, serie: ZONE_NAME[d.serie] })) : daten;

  return {
    title: {
      text: `Mittlerer Tagesgang nach ${gruppierung}`,
      subtitle: gruppierung === "Zone"
        ? "Nur Bahnhofstrasse Nord, Mitte, Süd (Lintheschergasse hat keine Zonen). Legende anklicken zum Ein-/Ausblenden."
        : "Alle vier Standorte. Legende anklicken zum Ein-/Ausblenden.",
    },
    width: 600,
    height: 300,
    data: { values: werte },
    params: [{ name: "auswahl", select: { type: "point", fields: ["serie"] }, bind: "legend" }],
    mark: { type: "line", point: true },
    encoding: {
      x: { field: "h", type: "quantitative", title: "Stunde (Lokalzeit)", scale: { domain: [0, 23] } },
      y: { field: "passanten", type: "quantitative", title: "Passanten pro Stunde (Mittelwert)" },
      color: {
        field: "serie", type: "nominal", title: gruppierung,
        sort: { Zone: ZONE_ORDER, Tagestyp: TAG_ORDER }[gruppierung],
        ...(EXPLORER_FARBEN[gruppierung] && { scale: EXPLORER_FARBEN[gruppierung] }),
      },
      opacity: { condition: { param: "auswahl", value: 1 }, value: 0.1 },
      tooltip: [
        { field: "serie", type: "nominal", title: gruppierung },
        { field: "h", type: "quantitative", title: "Stunde" },
        { field: "passanten", type: "quantitative", title: "Passanten pro Stunde" },
        { field: "n", type: "quantitative", title: "Anzahl Stunden" },
      ],
    },
  };
}
