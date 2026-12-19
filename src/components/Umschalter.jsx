import { ToggleButton, ToggleButtonGroup } from '@mui/material';

export function Umschalter({ wert, optionen, onChange }) {
    return (
        <ToggleButtonGroup value={wert} exclusive size="small" onChange={(e, neu) => neu && onChange(neu)}>
            {optionen.map((o) => (
                <ToggleButton key={o} value={o}>{o}</ToggleButton>
            ))}
        </ToggleButtonGroup>
    );
}
