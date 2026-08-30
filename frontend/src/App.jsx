import { useState } from 'react'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LeadingPage from "./Views/LeadingPage";
import ProteinsPage from "./Views/ProteinsPage";
import OrganismsPage from "./Views/OrganismsPage";
import UploadPage from "./Views/UploadPage";
import './App.css'
import NavBar from "./components/navbar";

function App() {
    return (

        <div>
            <div>
                <h3> Protein Warehouse </h3>
            </div>
            <BrowserRouter>
                <NavBar/>
                <Routes>
                    <Route path="/" element={<LeadingPage />} />
                    <Route path="/proteins" element={<ProteinsPage />} />
                    <Route path="/organisms" element={<OrganismsPage />} />
                    <Route path="/upload" element={<UploadPage />} />
                </Routes>
            </BrowserRouter>
        </div>
    );
}

export default App;