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

// Werte für die drei Karten direkt aus werte.json (alle Standorte, alle Zonen)
export function kennzahlen(werte) {
  
  const effekt = (tag) => werte.v1_zone_tagestyp.find((r) => r.tag === tag && r.zone === "alle").effekt.toFixed(1);

  return [
    {
      titel: "Zonen",
      wert: "-16 bis -25 %",
      text: "Die Trottoirs verlieren bei Regen deutlich mehr als die Strassenmitte.",
    },
    {
      titel: "Arbeits- gegenüber freiem Tag",
      wert: `${effekt("Sonntag/Feiertag")} % statt ${effekt("Werktag Schulzeit")} %`,
      text: "Sonn- und Feiertage verlieren bei Regen mehr als Werktage.",
    },
    {
      titel: "Schulzeit gegenüber Schulferien",
      wert: "kein Unterschied",
      text: `${effekt("Werktag Schulzeit")} % in der Schulzeit, ${effekt("Werktag Schulferien")} % in den Schulferien.`,
    },
  ];
}

// ---------------- Diagramme (Vega-Lite) ---------------- //
// Gleicher Aufbau wie ein Altair-Chart: Daten + Mark + Encoding (x, y, color, tooltip).

// V1 Regeneffekt nach Zone und Tagestyp (gruppierte Balken)
export function v1Spec(werte, standort) {
  const quelle = standort === "alle"
    ? werte.v1_zone_tagestyp
    : werte.v1_standort_tagestyp.filter((r) => r.L === standort);

  const daten = quelle
    .filter((r) => r.zone !== "alle")
    .map((r) => ({ ...r, zone_name: ZONE_NAME[r.zone] }));

  return {
    title: `Veränderung bei Regen gegenüber Sonne (%) – Standort: ${standort}`,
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
        { field: "n", type: "quantitative", title: "Regenstunden" },
      ],
    },
  };
}

// V2 Strassenquerschnitt: Standort x Zone, Farbe = Regeneffekt
export function v2Spec(werte) {
  const daten = werte.v2_standort_zone
    .filter((r) => r.zone !== "alle")
    .map((r) => ({ ...r, zone_name: ZONE_NAME[r.zone] }));

  return {
    title: "Regeneffekt nach Standort und Zone (%)",
    width: 450,
    height: 200,
    data: { values: daten },
    mark: "rect",
    encoding: {
      x: { field: "zone_name", type: "nominal", sort: ZONE_ORDER, title: "Zone", axis: { labelAngle: 0 } },
      y: { field: "L", type: "nominal", sort: STANDORT_ORDER, title: "Standort" },
      color: { field: "effekt", type: "quantitative", title: "Veränderung (%)",
               scale: { scheme: "reds", reverse: true } },
      tooltip: [
        { field: "L", type: "nominal", title: "Standort" },
        { field: "zone_name", type: "nominal", title: "Zone" },
        { field: "effekt", type: "quantitative", title: "Veränderung (%)" },
      ],
    },
  };
}

// V3 Tagesgang pro Zone: eine Linie für Sonne, eine für Regen
export function v3Spec(werte, tagestyp) {
  const daten = [];
  for (const r of werte.v3_tagesgang.filter((r) => r.tag === tagestyp)) {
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
      color: { field: "wetter", type: "nominal", title: "Wetter" },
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
