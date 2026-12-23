// ---------------- Imports ---------------- //

import { Typography } from '@mui/material';
import logo from "../assets/Logo.png";
import "../App.css";

// ---------------- Function ---------------- //

/** Zeigt Logo und Projekttitel im Kopfbereich. */
export function Header () {

    return (
        <header className="header"> 
            <img src={logo} alt="Logo" />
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