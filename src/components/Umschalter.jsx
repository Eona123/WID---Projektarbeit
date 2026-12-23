import { ToggleButton, ToggleButtonGroup } from '@mui/material';

/**
 * Zeigt Auswahlknöpfe und meldet eine gewählte Option zurück.
 * @param {object} props Aktueller Wert, Optionen und onChange-Funktion.
 */
export function Umschalter({ wert, optionen, onChange }) {
    return (
        <ToggleButtonGroup value={wert} exclusive size="small" onChange={(e, neu) => neu && onChange(neu)}>
            {optionen.map((o) => (
                <ToggleButton key={o} value={o}>{o}</ToggleButton>
            ))}
        </ToggleButtonGroup>
    );
}
