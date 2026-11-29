import {
  TAG_ORDER, ZONE_ORDER, ZONE_NAME, STANDORT_ORDER, ZONE_FARBEN, WETTER_FARBEN, EFFEKT_DOMAIN, SCHEMA,
  num, effektText, aktivOpacity, TT_TAG, TT_ZONE, TT_STANDORT, TT_EFFEKT, TT_ALLE,
} from "./konstanten.js";

// ---------------- V1 Regeneffekt nach Zone x Tagestyp ---------------- //
export function v1Spec(werte, { standort = "alle", vergleich = "regen", zone = null } = {}) {
  const bedeckt = vergleich === "bedeckt";
  const alleOrte = standort === "alle";

  // Quelle je nach Auswahl; bedeckt gibt es nur über alle Standorte
  const quelle = bedeckt ? werte.v1_bedeckt
    : alleOrte ? werte.v1_zone_tagestyp
    : werte.v1_standort_tagestyp.filter((r) => r.L === standort);

  // Robustheitsspanne (min_hours 1 bzw. 2) liegt nur für Regen über alle Standorte vor
  const mitSpanne = !bedeckt && alleOrte;
  const min2 = Object.fromEntries(
    mitSpanne ? werte.v1_zone_tagestyp_min_hours_2.map((r) => [`${r.tag}|${r.zone}`, r.effekt]) : []
  );

  const rows = quelle.map((r) => {
    const effekt_min2 = mitSpanne ? min2[`${r.tag}|${r.zone}`] : r.effekt;
    const lo = Math.min(r.effekt, effekt_min2);
    const zone_name = ZONE_NAME[r.zone];
    return {
      ...r, effekt_min2, zone_name, lo,
      hi: Math.max(r.effekt, effekt_min2),
      label_y: Math.min(lo, 0),
      aktiv: !zone || zone === zone_name,
    };
  });
  const zonen = { values: rows.filter((r) => r.zone !== "alle") };
  const alle = { values: rows.filter((r) => r.zone === "alle") };

  const x = { field: "tag", type: "nominal", sort: TAG_ORDER, title: null,
              axis: { labelAngle: 0, labelFontWeight: "bold" } };
  const xOffset = { field: "zone_name", type: "nominal", sort: ZONE_ORDER };
  const yScale = { domain: [-35, 12] }; // fest, damit die Umschalter vergleichbar bleiben
  const y = (field, title) => ({ field, type: "quantitative", scale: yScale, title });

  const wetter = bedeckt ? "bedeckt" : "Regen";
  const ttStunden = num("n", bedeckt ? "bedeckte Stunden" : "Regenstunden", ",");
  const titel = bedeckt ? "Bedeckter Himmel ohne Regen verändert die Frequenz kaum"
    : alleOrte ? "Regen kostet die Trottoirs 16–25 % der Passanten, die Strassenmitte weniger"
    : `Regeneffekt nach Zone und Tagestyp – Bahnhofstrasse ${standort}`;

  const layer = [
    // Balken; Klick auf Balken oder Legende meldet die Zone über das Signal "zone_klick" an React.
    {
      data: zonen,
      params: [{ name: "zone_klick", select: { type: "point", fields: ["zone_name"], on: "click" }, bind: "legend" }],
      mark: { type: "bar", cursor: "pointer" },
      encoding: {
        x, xOffset,
        y: y("effekt", `Veränderung bei ${wetter} gegenüber Sonne (%)`),
        color: { field: "zone_name", type: "nominal", scale: ZONE_FARBEN, sort: ZONE_ORDER,
                 legend: { title: null, orient: "top", symbolType: "square" } },
        opacity: aktivOpacity(),
        tooltip: [TT_TAG, TT_ZONE, TT_EFFEKT,
                  ...(mitSpanne ? [num("effekt_min2", "bei min_hours 2 (%)", "+.1f")] : []), ttStunden],
      },
    },
    // Robustheitsspanne: min_hours 1 bzw. 2
    ...(mitSpanne ? [{
      data: zonen,
      mark: { type: "rule", color: "black", strokeWidth: 1.5 },
      encoding: { x, xOffset, y: y("lo"), y2: { field: "hi" }, opacity: aktivOpacity() },
    }] : []),
    // Werte unter den Balken
    {
      data: zonen,
      mark: { type: "text", baseline: "top", dy: 4, fontSize: 11, cursor: "pointer" },
      encoding: { x, xOffset, y: y("label_y"), text: effektText(), opacity: aktivOpacity(0.35) },
    },
    // Referenz "alle Zonen" pro Tagestyp
    {
      data: alle,
      mark: { type: "tick", color: "#777777", thickness: 2, size: 120 },
      encoding: { x, y: y("effekt"), tooltip: [TT_TAG, TT_ALLE, ttStunden] },
    },
  ];

  return {
    $schema: SCHEMA,
    width: 640,
    height: 320,
    title: {
      text: titel,
      subtitle: [
        `Veränderung bei ${wetter} gegenüber Sonne in %, nach Zone und Tagestyp, 10–19 Uhr, `
          + (alleOrte ? "alle drei Standorte" : `Standort ${standort}`),
        "Tagestypen von Arbeit (links) nach frei (rechts) · "
          + (mitSpanne ? "Strich = Spanne bei min_hours 1 bzw. 2 · " : "")
          + "graue Linie = alle Zonen · Klick auf Balken oder Legende filtert die Zone",
      ],
      anchor: "start",
    },
    layer,
  };
}

// ---------------- V2 Strassenquerschnitt Standort x Zone ---------------- //
export function v2Spec(werte, { standort = "alle", zone = null } = {}) {
  const rows = werte.v2_standort_zone.map((r) => {
    const zone_name = ZONE_NAME[r.zone];
    const standortAktiv = standort === "alle" || standort === r.L;
    const zoneAktiv = r.zone === "alle" || !zone || zone === zone_name;
    return { ...r, zone_name, aktiv: standortAktiv && zoneAktiv };
  });

  const y = { field: "L", type: "nominal", sort: STANDORT_ORDER, title: null,
              axis: { labelFontWeight: "bold" } };
  const x = { field: "zone_name", type: "nominal", sort: ZONE_ORDER, title: null,
              axis: { orient: "top", labelAngle: 0, labelFontWeight: "bold" } };
  const opacity = aktivOpacity();

  return {
    $schema: SCHEMA,
    title: {
      text: "Welches Trottoir bei Regen verliert, hängt vom Standort ab",
      subtitle: [
        "Veränderung bei Regen gegenüber Sonne in %, alle Tagestypen, 10–19 Uhr",
        "Blick von oben, Norden oben (Hauptbahnhof oben, Bürkliplatz unten) · je dunkler, desto grösser der Verlust",
        "Klick auf eine Zone filtert die anderen Diagramme",
      ],
      anchor: "start",
    },
    resolve: { scale: { y: "shared" } },
    hconcat: [
      {
        width: 450,
        height: 210,
        data: { values: rows.filter((r) => r.zone !== "alle") },
        layer: [
          {
            mark: { type: "rect", cornerRadius: 3, stroke: "white", strokeWidth: 4, cursor: "pointer" },
            encoding: {
              x, y, opacity,
              color: { field: "effekt", type: "quantitative", title: "Effekt (%)",
                       scale: { scheme: "reds", domain: EFFEKT_DOMAIN, reverse: true } },
              tooltip: [TT_STANDORT, TT_ZONE, TT_EFFEKT, num("n", "Regenstunden", ",")],
            },
          },
          {
            mark: { type: "text", fontSize: 14, fontWeight: "bold", cursor: "pointer" },
            encoding: { x, y, opacity, text: effektText() },
          },
        ],
      },
      {
        width: 80,
        height: 210,
        title: { text: "alle Zonen", fontSize: 11 },
        data: { values: rows.filter((r) => r.zone === "alle") },
        mark: { type: "text", fontSize: 13 },
        encoding: {
          y: { ...y, axis: null },
          x: { value: 40 },
          text: effektText(),
          opacity,
          tooltip: [TT_STANDORT, TT_ALLE],
        },
      },
    ],
  };
}

// ---------------- V3 Tagesgang pro Zone, Sonne gegenüber Regen ---------------- //
export function v3Spec(werte, tagestyp = "Samstag", zone = null) {
  const rows = werte.v3_tagesgang
    .filter((r) => r.tag === tagestyp && (!zone || ZONE_NAME[r.zone] === zone))
    .map((r) => ({ ...r, zone_name: ZONE_NAME[r.zone], prozent: (r.regen / r.sonne - 1) * 100 }));

  const x = { field: "h", type: "quantitative", title: "Stunde (Lokalzeit)",
              scale: { domain: [7, 21] }, axis: { values: [8, 12, 16, 20], format: "d" } };
  const y = (field, title) => ({ field, type: "quantitative", scale: { domain: [0, 2600] }, title });

  return {
    $schema: SCHEMA,
    title: {
      text: `${tagestyp}: Tagesgang ${zone ? `im ${zone}` : "pro Zone"} bei Sonne und Regen`,
      subtitle: [
        `Mittlere Passanten pro Stunde und Standort (Mittel über Nord, Mitte, Süd), ${tagestyp} · Sonne und Regen je im selben Monat verglichen`,
        "Blaue Fläche = Verlust bei Regen · graues Band = 10–19 Uhr (Zeitfenster der Fokusfrage)",
      ],
      anchor: "start",
    },
    data: { values: rows },
    facet: {
      column: {
        field: "zone_name", type: "nominal", sort: ZONE_ORDER, title: null,
        header: { labelFontWeight: "bold", labelAnchor: "start", labelFontSize: 12 },
      },
    },
    spec: {
      width: 210,
      height: 220,
      layer: [
        // Zeitfenster der Fokusfrage 10-19 Uhr (eine Zeile pro Feld)
        {
          transform: [{ filter: "datum.h == 10" }],
          mark: { type: "rect", color: "#888888", opacity: 0.08 },
          encoding: { x, x2: { datum: 19 } },
        },
        // Fläche zwischen Sonne und Regen = Verlust
        {
          mark: { type: "area", color: "#2a6fd6", opacity: 0.15 },
          encoding: { x, y: y("regen", "Passanten pro Stunde"), y2: { field: "sonne" } },
        },
        // Linien Sonne und Regen
        {
          transform: [
            { fold: ["sonne", "regen"], as: ["wetter_key", "passanten"] },
            { calculate: "datum.wetter_key == 'sonne' ? 'Sonne' : 'Regen'", as: "wetter" },
          ],
          mark: { type: "line", strokeWidth: 2.5 },
          encoding: {
            x,
            y: y("passanten"),
            color: { field: "wetter", type: "nominal", scale: WETTER_FARBEN,
                     legend: { title: null, orient: "top" } },
          },
        },
        // Punkte mit Tooltip
        {
          mark: { type: "circle", color: "#2a6fd6", size: 30, opacity: 1 },
          encoding: {
            x,
            y: y("regen"),
            tooltip: [
              TT_ZONE,
              num("h", "Stunde"),
              num("sonne", "Sonne (Passanten/h)", ","),
              num("regen", "Regen (Passanten/h)", ","),
              num("prozent", "Veränderung (%)", "+.0f"),
              num("n", "Regenstunden"),
            ],
          },
        },
      ],
    },
  };
}
