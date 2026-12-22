import dayjs from "dayjs";
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import Badge from "@mui/material/Badge";
import { PickerDay } from "@mui/x-date-pickers/PickerDay";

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


export function ExplorerKalender({ datum, setDatum, startDatum, aeltestesDatum, sortierteMessdaten, easterEggAktiv, setEasterEggAktiv }) {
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
                                messdaten: sortierteMessdaten,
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