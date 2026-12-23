import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import Badge from "@mui/material/Badge";
import { PickerDay } from "@mui/x-date-pickers/PickerDay";

// Komponente für die Darstellung eines Tages mit Punkt//
/**
 * Markiert einen Kalendertag mit Messungen mit einem Punkt oder dem Easter Egg.
 * @param {object} props MUI-Tagesdaten sowie Messtage und Easter-Egg-Status.
 */
function TagMitPunkt(props) {
    // MUI liefert Tag und Darstellung; die übrigen Props gehen an PickerDay weiter.
    const {
        day,
        outsideCurrentMonth,
        messdaten,
        easterEggAktiv,
        ...andereProps
    } = props;

    // Gibt es mindestens eine Messung an diesem Tag?
    // Kalenderdatum und Backend-Tage werden als Zeichenketten im selben Format verglichen.
    const hatMessung = messdaten.includes(day.format("YYYY-MM-DD"));

    return (
        <Badge
            // Vor dem Datumswechsel: Punkt.
            // Danach: Symbol.
            variant={easterEggAktiv ? "standard" : "dot"}
            badgeContent={easterEggAktiv ? "🌚" : null}
            color={easterEggAktiv ? "default" : "primary"}
            invisible={!hatMessung || outsideCurrentMonth}
            overlap="circular"
            anchorOrigin={{
                vertical: "top",
                horizontal: "right",
            }}
        >
            <PickerDay
                {...andereProps}
                day={day}
                outsideCurrentMonth={outsideCurrentMonth}
            />
        </Badge>
    );
}


/**
 * Zeigt die Messtage und meldet eine neue Datumsauswahl an den Explorer.
 * @param {object} props Datum, Datumsgrenzen, Messtage und zugehörige Setter.
 */
export function ExplorerKalender({ datum, setDatum, startDatum, aeltestesDatum, tage, easterEggAktiv, setEasterEggAktiv }) {
    // Der Explorer besitzt das ausgewählte Datum; der Kalender zeigt und verändert es.
    return (
        <div className="explorer-kalenderrahmen">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateCalendar
                        value={datum}
                        maxDate={startDatum}
                        minDate={aeltestesDatum}
                        // Für jeden Kalendertag unsere eigene Darstellung verwenden.
                        slots={{
                            day: TagMitPunkt,
                        }}
                        // Diese Werte erhält TagMitPunkt zusätzlich zu den MUI-Props.
                        slotProps={{
                            day: {
                                messdaten: tage,
                                easterEggAktiv: easterEggAktiv,
                            },
                        }}
                        onChange={(neuesDatum) => {
                            // Nur ein tatsächlich neuer Tag aktiviert das Easter Egg und aktualisiert die Auswahl.
                            if (neuesDatum && !neuesDatum.isSame(datum, "day")) {
                                setEasterEggAktiv(true);
                                setDatum(neuesDatum);
                            }
                        }}
                    />
                </LocalizationProvider>
        </div>
    );
}