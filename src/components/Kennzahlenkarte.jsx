import { Card, CardContent, Typography } from '@mui/material';

// ---------------- Kennzahlenkarte ---------------- //

export function Kennzahlenkarte({ titel, wert, text }) {
    return (
        <Card variant="outlined" className="kennzahlenkarte">
            <CardContent>
                <Typography variant="overline" color="text.secondary">{titel}</Typography>
                <Typography variant="h5" component="p" sx={{ fontWeight: 700, my: 0.5 }}>{wert}</Typography>
                <Typography variant="body2" color="text.secondary">{text}</Typography>
            </CardContent>
        </Card>
    );
}
