import dayjs from "dayjs";
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

// Definition der Start- und Enddaten für die Kalenderkomponente
const startDatum = dayjs(sortierteMessdaten[0].timestamp);
const aeltestesDatum = dayjs(sortierteMessdaten.at(-1).timestamp);

// Komponente für die Darstellung eines Tages mit Punkt//
function TagMitPunkt(props) {
    const {
        day,
        outsideCurrentMonth,
        messdaten,
        easterEggAktiv,
        ...andereProps
    } = props;

    // Gibt es mindestens eine Messung an diesem Tag?
    const hatMessung = messdaten.some((messung) =>
        dayjs(messung.timestamp).isSame(day, "day")
    );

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


export function ExplorerKalender({ datum, setDatum, sortierteMessdaten, easterEggAktiv, setEasterEggAktiv }) {
    return (
        <div className="explorer-kalenderrahmen">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateCalendar
                        defaultValue={startDatum}
                        maxDate={startDatum}
                        minDate={aeltestesDatum}
                        slots={{
                            day: TagMitPunkt,
                        }}
                        slotProps={{
                            day: {
                                messdaten: messdaten,
                                easterEggAktiv: easterEggAktiv,
                            },
                        }}
                        onChange={(neuesDatum) => {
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