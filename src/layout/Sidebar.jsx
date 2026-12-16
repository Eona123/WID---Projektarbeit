// ---------------- Imports ---------------- //

import { Button, Typography } from '@mui/material';
import "../App.css";

// ---------------- Function ---------------- //

export const Sidebar = ({ansicht, setAnsicht}) => (
    <div className='sidebar' >
        <Typography className="sidebar-title" sx={{ fontFamily: 'Monospace', fontSize: 22, fontWeight: 'bold' }}>
            Navigation
        </Typography>

        <div className="sidebar-button">
            <Button onClick={() => setAnsicht("fokus")}>Fokusfrage</Button>
            <Button onClick={() => setAnsicht("explorer")}>Explorer</Button>
        </div>
    </div>
);