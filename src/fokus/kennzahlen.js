import { prozent } from "./konstanten.js";

// ---------------- Kennzahlenkarten ---------------- //

// Werte für die drei Karten direkt aus werte.json (alle Standorte, Regen)
export function kennzahlen(werte) {
  const v1 = werte.v1_zone_tagestyp;
  const wert = (tag) => v1.find((r) => r.tag === tag && r.zone === "alle")?.effekt;
  const effekte = (...z) => v1.filter((r) => z.includes(r.zone)).map((r) => r.effekt);
  // Spanne wie "−16 bis −25 %": von schwächstem zu stärkstem Effekt
  const spanne = (liste, absteigend) => {
    const [a, b] = absteigend ? [Math.max(...liste), Math.min(...liste)] : [Math.min(...liste), Math.max(...liste)];
    return `${prozent(a, 0).replace(" %", "")} bis ${prozent(b, 0)}`;
  };

  return [
    {
      titel: "Zonen",
      wert: spanne(effekte("west", "ost"), true),
      text: `Trottoirs bei Regen; die Strassenmitte nur ${spanne(effekte("mitte"), false)}.`,
    },
    {
      titel: "Arbeits- gegenüber freiem Tag",
      wert: `${prozent(wert("Sonntag/Feiertag"), 0)} statt ${prozent(wert("Werktag Schulzeit"), 0)}`,
      text: "Sonn- und Feiertage verlieren bei Regen mehr als Werktage (alle Zonen).",
    },
    {
      titel: "Schulzeit gegenüber Schulferien",
      wert: "kein Unterschied",
      text: `${prozent(wert("Werktag Schulzeit"))} in der Schulzeit, ${prozent(wert("Werktag Schulferien"))} in den Schulferien (alle Zonen).`,
    },
  ];
}
