// ---------------- Imports ---------------- //

import { useEffect, useState } from "react";
import { Card, CardContent, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { TAG_ORDER, STANDORT_OPTIONEN, kennzahlen, v1Spec, v2Spec, v3Spec } from "./diagramme.js";
import { VegaChart } from "./VegaChart.jsx";
import { Standortkarte } from "./Standortkarte.jsx";
import "./App.css";

// Werte als .json-Datei (liegt in public/)
const WERTE_URL = "/werte.json";

// ---------------- Umschalter (MUI ToggleButtonGroup) ---------------- //

function Umschalter({ wert, optionen, onChange }) {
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

export function Map () {
    const [werte, setWerte] = useState(null);
    const [fehler, setFehler] = useState(null);
    const [standort, setStandort] = useState("alle");
    const [tagestyp, setTagestyp] = useState("Samstag");

    // Werte einmal beim Start laden
    useEffect(() => {
        fetch(WERTE_URL)
            .then((res) => {
                if (!res.ok) throw new Error(`${WERTE_URL}: HTTP ${res.status}`);
                return res.json();
            })
            .then(setWerte)
            .catch((err) => setFehler(err.message));
    }, []);

    if (fehler) return <Typography color="error">Werte konnten nicht geladen werden ({fehler}).</Typography>;
    if (!werte) return <Typography>Lade Daten …</Typography>;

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
                {kennzahlen(werte).map((k) => <Kennzahlenkarte key={k.titel} {...k} />)}
            </section>

            {/* Regeneffekt nach Zone und Tagestyp, Standort über Umschalter oder Karte wählen */}
            <section>
                <Umschalter wert={standort} optionen={STANDORT_OPTIONEN} onChange={setStandort} />
                <VegaChart spec={v1Spec(werte, standort)} />
            </section>

            {/* Standortkarte und Strassenquerschnitt */}
            <section>
                <Standortkarte werte={werte} standort={standort} onSelect={setStandort} />
                <VegaChart spec={v2Spec(werte)} />
            </section>

            {/* Tagesgang pro Zone */}
            <section>
                <Umschalter wert={tagestyp} optionen={TAG_ORDER} onChange={setTagestyp} />
                <VegaChart spec={v3Spec(werte, tagestyp)} />
            </section>
        </div>
    )
}
