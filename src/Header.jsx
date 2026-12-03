// ---------------- Imports ---------------- //

import { Typography } from '@mui/material';
import "../App.css";

// ---------------- Function ---------------- //

export function Header () {

    return (
        <header className="header"> 
            <img src="./src/assets/Logo.png" alt="Logo" />
            <div>
                <Typography variant='h1' sx={{textDecoration: 'underline', color:"black", fontSize: 40}}>
                    WID-Projekt
                </Typography>
                <Typography variant='h2' sx={{color:"grey", fontSize: 15}}>
                    Passantenanalyse: Regen, Zonen, Tageszeit
                </Typography>
            </div>
        </header>
    )
}