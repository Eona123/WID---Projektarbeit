// ---------------- Imports ---------------- //

import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Chip, Stack, Typography } from '@mui/material';
import { WERTE_URL, STANDORTE_URL, ladeJson } from "../api/api.js";
import { TAG_ORDER, ZONE_ORDER, STANDORT_OPTIONEN, VERGLEICH_OPTIONEN } from "../fokus/konstanten.js";
import { v1Spec, v2Spec, v3Spec } from "../fokus/diagramme.js";
import { kennzahlen } from "../fokus/kennzahlen.js";
import { VegaChart } from "../components/VegaChart.jsx";
import { Umschalter } from "../components/Umschalter.jsx";
import { Kennzahlenkarte } from "../components/Kennzahlenkarte.jsx";
import { Standortkarte } from "../components/Standortkarte.jsx";
import "../App.css";

// ---------------- Function ---------------- //

export function Map () {
    const [werte, setWerte] = useState(null);
    const [fehler, setFehler] = useState(null);
    const [geo, setGeo] = useState(null);
    const [geoFehler, setGeoFehler] = useState(null);

    // zentrale Auswahl, gilt für alle Diagramme und die Karte
    const [tagestyp, setTagestyp] = useState("Samstag");
    const [standort, setStandort] = useState("alle");
    const [vergleich, setVergleich] = useState("regen");
    const [zone, setZone] = useState(null);

    useEffect(() => {
        ladeJson(WERTE_URL).then(setWerte).catch((err) => setFehler(err.message));
        ladeJson(STANDORTE_URL).then(setGeo).catch((err) => setGeoFehler(err.message));
    }, []);

    const bedecktNurAlle = vergleich === "bedeckt" && standort !== "alle";

    const spec1 = useMemo(
        () => (werte && !bedecktNurAlle ? v1Spec(werte, { standort, vergleich, zone }) : null),
        [werte, standort, vergleich, zone, bedecktNurAlle]
    );
    const spec2 = useMemo(() => (werte ? v2Spec(werte, { standort, zone }) : null), [werte, standort, zone]);
    const spec3 = useMemo(() => (werte ? v3Spec(werte, tagestyp, zone) : null), [werte, tagestyp, zone]);
    const karten = useMemo(() => (werte ? kennzahlen(werte) : []), [werte]);

    // Klick auf dieselben Standort hebt die Auswahl wieder auf
    const zoneUmschalten = (name) => {
        if (ZONE_ORDER.includes(name)) setZone((alt) => (alt === name ? null : name));
    };
    const standortUmschalten = (L) => setStandort((alt) => (alt === L ? "alle" : L));

    if (fehler || !werte) {
        return (
            <div className="main charts">
                <Typography color={fehler ? "error" : undefined}>
                    {fehler ? `Werte konnten nicht geladen werden (${fehler}).` : "Lade Daten …"}
                </Typography>
            </div>
        );
    }

    const filterAktiv = standort !== "alle" || zone !== null;

    return (
        <div className="main charts">
            {/* Fokusfrage */}
            <section className="fokusfrage">
                <Typography variant="overline" color="text.secondary">Fokusfrage</Typography>
                <Typography variant="h5" component="h2" sx={{ fontWeight: 700, maxWidth: 900 }}>
                    Wie beeinflusst das Wetter (Regen/Sonne) die Fussgängerfrequenz in den
                    unterschiedlichen Zonen, und spielen Arbeits- bzw. Schultage eine Rolle?
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Bahnhofstrasse Nord, Mitte, Süd · 09.2021–07.2025 · 10–19 Uhr Lokalzeit · bereinigt
                </Typography>
            </section>

            {/* Kennzahlenkarten */}
            <section className="kennzahlen-reihe">
                {karten.map((k) => <Kennzahlenkarte key={k.titel} {...k} />)}
            </section>

            {/* Aktive Filter */}
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }} className="filter-chips">
                <Typography variant="body2" color="text.secondary">Filter:</Typography>
                {!filterAktiv && <Chip size="small" label="keine – Klick auf Karte, Querschnitt oder Balken filtert" variant="outlined" />}
                {standort !== "alle" && <Chip size="small" label={`Standort: ${standort}`} onDelete={() => setStandort("alle")} />}
                {zone && <Chip size="small" label={`Zone: ${zone}`} onDelete={() => setZone(null)} />}
                {filterAktiv && (
                    <Button size="small" onClick={() => { setStandort("alle"); setZone(null); }}>Alle zurücksetzen</Button>
                )}
            </Stack>

            <div className="fokus-raster">
                {/* Zone x Tagestyp mit Umschaltern */}
                <section className="chart-section">
                    <Stack direction="row" spacing={3} sx={{ mb: 2, flexWrap: "wrap" }} useFlexGap>
                        <Umschalter label="Standort" wert={standort} optionen={STANDORT_OPTIONEN} onChange={setStandort} />
                        <Umschalter label="Vergleich mit Sonne" wert={vergleich} optionen={VERGLEICH_OPTIONEN} onChange={setVergleich} />
                    </Stack>

                    {bedecktNurAlle ? (
                        <Alert severity="info" sx={{ width: 640 }}
                               action={<Button size="small" onClick={() => setStandort("alle")}>Alle Standorte</Button>}>
                            Den Vergleich «bedeckt gegenüber Sonne» gibt es nur über alle drei Standorte.
                        </Alert>
                    ) : (
                        <VegaChart spec={spec1} signal="zone_klick"
                                   onSignal={(wert) => wert?.zone_name && zoneUmschalten(wert.zone_name[0])} />
                    )}

                    <Alert severity="warning" variant="outlined" sx={{ mt: 2, maxWidth: 680 }}>
                        <strong>Strassenmitte unsicher:</strong> Dort geht nur rund 15 % der Passanten durch.
                        Je nach Mindestanzahl Stunden pro Vergleichsgruppe schwanken ihre Werte am Sonntag
                        und in den Schulferien um 5–9 Prozentpunkte. Die Anzahl Stunden n steht im Tooltip.
                    </Alert>
                </section>

                {/* Standortkarte und Strassenquerschnitt */}
                <section className="chart-section">
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Standorte an der Bahnhofstrasse</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
                        Farbe = Regeneffekt ({zone ?? "alle Zonen"}) · Klick wählt den Standort für Diagramm und Querschnitt
                    </Typography>
                    {geo ? (
                        <Standortkarte geo={geo} werte={werte} standort={standort} zone={zone} onSelect={standortUmschalten} />
                    ) : geoFehler ? (
                        <Alert severity="error">Standortkarte konnte nicht geladen werden ({geoFehler}).</Alert>
                    ) : (
                        <Typography>Lade Karte …</Typography>
                    )}
                    <div style={{ marginTop: 24 }}>
                        <VegaChart spec={spec2} onClick={(d) => zoneUmschalten(d.zone_name)} />
                    </div>
                </section>
            </div>

            {/* Tagesgang pro Zone */}
            <section className="chart-section">
                <Umschalter wert={tagestyp} optionen={TAG_ORDER} onChange={setTagestyp} sx={{ mb: 2 }} />
                <VegaChart spec={spec3} />
            </section>

            {/* Methode */}
            <section className="methode">
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Methode</Typography>
                <Typography variant="body2" color="text.secondary">
                    Verglichen wird nur innerhalb von Vergleichsgruppen (gleicher Standort, Tagestyp, gleiche
                    Stunde und gleicher Kalendermonat), gewichtet mit der Anzahl Regenstunden. So wird kein
                    verregneter Januarabend mit einem sonnigen Julinachmittag verglichen. «Sonne» = clear-* und
                    partly-cloudy-*, «Regen» = rain und snow, «bedeckt» = cloudy. Westtrottoir = Zone 1 bei Nord
                    und Süd bzw. Zone 3 bei Mitte, Strassenmitte = Zone 2. Tagestypen aus den Feiertagen des
                    Kantons Zürich und den Schulferien der Volksschule Stadt Zürich. Entfernt wurden Ausfälle,
                    die dokumentierten Messlücken bei Nord und Ausreisser-Tage (Tagestotal über 1,8- bzw. unter
                    0,3-mal dem Median von Standort × Tagestyp × Monat). Die Lintheschergasse hat keine Zonen und
                    ist nicht Teil der Fokusfrage.
                </Typography>
            </section>
        </div>
    )
}
