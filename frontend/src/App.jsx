import { BrowserRouter, Routes, Route } from "react-router-dom";
import LeadingPage from "./Views/LeadingPage";
import ProteinsPage from "./Views/ProteinsPage";
import ProteinDetails from "./Views/ProteinDetails";
import UploadPage from "./Views/UploadPage";
import TaxonomyPage from "./Views/TaxonomyPage";
import './App.css'
import NavBar from "./components/navbar";

function App() {
    return (
        <div className="app-shell">
            <BrowserRouter>
                <div className="site-header">
                    <NavBar />
                </div>

                <Routes>
                    <Route path="/" element={<LeadingPage />} />
                    <Route path="/proteins" element={<ProteinsPage />} />
                    <Route path="/protein-details" element={<ProteinDetails />} />
                    <Route path="/upload" element={<UploadPage />} />
                    <Route path="/taxonomy" element={<TaxonomyPage />} />
                </Routes>
            </BrowserRouter>
        </div>
    );
}

export default App;