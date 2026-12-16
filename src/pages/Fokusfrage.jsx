// ---------------- Imports ---------------- //

import { useState } from "react";
import { Card, CardContent, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { TAG_ORDER, STANDORT_OPTIONEN, kennzahlen, v1Spec, v2Spec, v3Spec } from "../grafiken/diagramme.js";
import { VegaChart } from "../grafiken/VegaChart.jsx";
import { Standortkarte } from "../grafiken/Standortkarte.jsx";
import { useApi } from "../api.js";
import "../App.css";

// ---------------- Umschalter (MUI ToggleButtonGroup) ---------------- //

// Wird auch im Explorer (grafiken/TagesgangVergleich.jsx) verwendet
export function Umschalter({ wert, optionen, onChange }) {
    return (
        <ToggleButtonGroup value={wert} exclusive size="small" onChange={(e, neu) => neu && onChange(neu)}>
            {optionen.map((o) => (
                <ToggleButton key={o} value={o}>{o}</ToggleButton>
            ))}
        </ToggleButtonGroup>
    );
}

// ---------------- Kennzahlenkarte (MUI Card) ---------------- //

function Kennzahlenkarte({ titel, wert, text }) {
    return (
        <Card variant="outlined" className="kennzahlenkarte">
            <CardContent>
                <Typography variant="overline">{titel}</Typography>
                <Typography variant="h5">{wert}</Typography>
                <Typography variant="body2">{text}</Typography>
            </CardContent>
        </Card>
    );
}

// ---------------- Function ---------------- //

export function Fokusfrage () {
    const [standort, setStandort] = useState("alle");
    const [tagestyp, setTagestyp] = useState("Samstag");
    const [vergleich, setVergleich] = useState("Regen");
    const [zone, setZone] = useState(null); // null = alle Zonen

    // Klick im Querschnitt: Zone wählen, ein zweiter Klick auf dieselbe Zone hebt die Auswahl auf
    const zoneKlick = (datum) => setZone((alt) => (alt === datum.zone ? null : datum.zone));

    // Daten vom Backend: jede Grafik lädt nur, was sie gerade zeigt
    const gesamt = useApi("/focus/effect");                                    // Kennzahlen
    const balken = useApi("/focus/effect", { compare: vergleich, location: standort });
    const standorte = useApi("/focus/effect", { by: "standort" });            // Karte + Querschnitt
    const tagesgang = useApi("/focus/zone-profile", { daytype: tagestyp });

    const fehler = [gesamt, balken, standorte, tagesgang].find((a) => a.fehler)?.fehler;
    if (fehler) return <Typography color="error">Werte konnten nicht geladen werden: {fehler}</Typography>;
    if (!gesamt.daten || !standorte.daten) return <Typography>Lade Daten …</Typography>;

    const laedt = <Typography>Lade Daten …</Typography>;

    return (
        <div className="main charts">
            <section>
                <Typography variant="overline">Fokusfrage</Typography>
                <Typography variant="h5" component="h2">
                    Wie beeinflusst das Wetter (Regen/Sonne) die Fussgängerfrequenz in den
                    unterschiedlichen Zonen, und spielen Arbeits- bzw. Schultage eine Rolle?
                </Typography>
            </section>

            {/* Kennzahlenkarten */}
            <section className="kennzahlen-reihe">
                {kennzahlen(gesamt.daten).map((k) => <Kennzahlenkarte key={k.titel} {...k} />)}
            </section>

            {/* Regeneffekt nach Zone und Tagestyp, Standort über Umschalter oder Karte wählen */}
            <section>
                <Umschalter wert={standort} optionen={STANDORT_OPTIONEN} onChange={setStandort} />
                <Umschalter wert={vergleich} optionen={["Regen", "bedeckt"]} onChange={setVergleich} />
                {balken.daten ? <VegaChart spec={v1Spec(balken.daten, standort, vergleich, zone)} /> : laedt}
            </section>

            {/* Standortkarte und Strassenquerschnitt */}
            <section>
                <Standortkarte effekte={standorte.daten} standort={standort} onSelect={setStandort} />
                <VegaChart spec={v2Spec(standorte.daten, zone)} onClick={zoneKlick} />
            </section>

            {/* Tagesgang pro Zone */}
            <section>
                <Umschalter wert={tagestyp} optionen={TAG_ORDER} onChange={setTagestyp} />
                {tagesgang.daten ? <VegaChart spec={v3Spec(tagesgang.daten, tagestyp, zone)} /> : laedt}
            </section>
        </div>
    )
}
