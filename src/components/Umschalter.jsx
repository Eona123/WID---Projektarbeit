import { Typography, ToggleButton, ToggleButtonGroup } from '@mui/material';

// ---------------- Umschalter (MUI ToggleButtonGroup) ---------------- //

// optionen: Liste von Strings oder von { value, label }
export function Umschalter({ label, wert, optionen, onChange, sx }) {
    return (
        <div>
            {label && <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>}
            <ToggleButtonGroup value={wert} exclusive size="small" sx={sx}
                               onChange={(_, neu) => neu && onChange(neu)}>
                {optionen.map((o) => {
                    const { value, label: text } = typeof o === "string" ? { value: o, label: o } : o;
                    return <ToggleButton key={value} value={value} sx={{ textTransform: 'none' }}>{text}</ToggleButton>;
                })}
            </ToggleButtonGroup>
        </div>
    );
}
