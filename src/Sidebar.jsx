// ---------------- Imports ---------------- //

import { Typography } from '@mui/material';
import "../App.css";

// ---------------- Function ---------------- //

export const Sidebar = ({testVariable, setTestVariable}) => (
    <div className='sidebar' >
        <Typography className="sidebar-title" sx={{ fontFamily: 'Monospace', fontSize: 22, fontWeight: 'bold' }}>
            Navigation
        </Typography>

        <div className="sidebar-content">
            <Typography>Fokusfrage</Typography>
            <Typography>Explorer</Typography>
        </div>
    </div>
);