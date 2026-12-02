// ---------------- Imports ---------------- //

import "./App.css";
import { Header } from "./layout/Header";
import { Sidebar } from "./layout/Sidebar";
import { Map } from "./pages/Map";
import { Explorer } from "./pages/Explorer";
import { useState } from "react";

// ---------------- Function ---------------- //

function App() {
    const [testVariable, setTestVariable] = useState({});

    return(
        <div className="app">
            <Header></Header>
            <Sidebar
                testVariable={testVariable}
                setTestVariable={setTestVariable}/>
            <Map></Map>
        </div>
    );
}

export default App;